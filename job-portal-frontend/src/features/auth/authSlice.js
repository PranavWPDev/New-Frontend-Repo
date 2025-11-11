// src/features/auth/authSlice.js

import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";

import api from "../../api/axiosInstance";

import { refreshAuthToken as refreshApi } from "../../api/authApi";

/**

 * Helper unwrap (tolerant for wrapper shapes returned by axiosInstance)

 */

const unwrap = (res) => {

  if (!res) return null;

  if (typeof res !== "object") return res;

  if ("data" in res && "raw" in res) return res.data;

  if ("data" in res) {

    const d = res.data;

    if (d && typeof d === "object" && "status" in d && "data" in d) return d.data;

    return d;

  }

  return res;

};

/**

 * fetchProfile

 * - Centralized role discovery (ADMIN -> RECRUITER -> CANDIDATE)

 * - Useful after login and at app boot when token exists

 */

export const fetchProfile = createAsyncThunk(

  "auth/fetchProfile",

  async (_, { rejectWithValue }) => {

    try {

      // 1) Admin ping

      try {

        const r = await api.get("/admin/ping").catch(() => null);

        const body = unwrap(r);

        if (r && body) {

          return {

            fullName: body.user ?? body.email ?? "Admin",

            email: body.user ?? body.email ?? null,

            role: "ADMIN",

            profile: body,

          };

        }

      } catch (e) {

        // ignore

      }

      // 2) Recruiter check (employer jobs)

      try {

        const r2 = await api.get("/employer/jobs").catch(() => null);

        const body2 = unwrap(r2);

        // if we get an array or object that looks like jobs, treat as recruiter

        if (r2 && (Array.isArray(body2) || (body2 && typeof body2.length === "number"))) {

          return {

            fullName: "Recruiter",

            email: null,

            role: "RECRUITER",

            profile: null,

          };

        }

      } catch (e) {}

      // 3) Candidate profile

      try {

        const r3 = await api.get("/candidate/profile").catch(() => null);

        const body3 = unwrap(r3);

        if (r3 && body3) {

          return {

            fullName: body3.fullName ?? body3.name ?? body3.email ?? "Candidate",

            email: body3.email ?? null,

            role: "CANDIDATE",

            profile: body3,

          };

        }

      } catch (e) {}

      // nothing matched

      throw new Error("No profile discovered (token may be invalid or expired).");

    } catch (err) {

      return rejectWithValue(err?.message || "Profile discovery failed");

    }

  }

);

/**

 * loginUser

 * - stores token(s) in localStorage

 * - dispatches fetchProfile automatically (so UI immediately has correct role)

 */

export const loginUser = createAsyncThunk(

  "auth/loginUser",

  async ({ email, password }, { dispatch, rejectWithValue }) => {

    try {

      const r = await api.post("/auth/login", { email, password });

      // unwrap possible wrappers

      const res = unwrap(r) || (r && r.data) || {};

      // backend may return { token, refreshToken } directly or wrapped

      const token = res.token || res.accessToken || res?.data?.token || null;

      const refreshToken = res.refreshToken || null;

      if (token) localStorage.setItem("token", token);

      if (refreshToken) localStorage.setItem("refreshToken", refreshToken);

      // Immediately fetch profile (and return tokens to reducer)

      // fetchProfile will update auth.user when finished

      dispatch(fetchProfile());

      return { token, refreshToken };

    } catch (e) {

      const errMsg =

        e.response?.data?.message || e.response?.data?.error || e.message || "Login failed";

      return rejectWithValue(errMsg);

    }

  }

);

export const registerUser = createAsyncThunk(

  "auth/registerUser",

  async (payload, { rejectWithValue }) => {

    try {

      const r = await api.post("/auth/register", payload);

      const data = unwrap(r) || (r && r.data) || {};

      return data;

    } catch (e) {

      const errMsg =

        e.response?.data?.message || e.response?.data?.error || e.message || "Registration failed";

      return rejectWithValue(errMsg);

    }

  }

);

export const refreshToken = createAsyncThunk(

  "auth/refreshToken",

  async (_, { rejectWithValue }) => {

    try {

      const refreshToken = localStorage.getItem("refreshToken");

      if (!refreshToken) throw new Error("No refresh token found");

      const r = await refreshApi(refreshToken);

      const data = unwrap(r) || (r && r.data) || {};

      const newToken = data.token;

      if (newToken) {

        localStorage.setItem("token", newToken);

        return { token: newToken };

      }

      throw new Error("Refresh failed");

    } catch (e) {

      const errMsg =

        e.response?.data?.message || e.response?.data?.error || e.message || "Token refresh failed";

      return rejectWithValue(errMsg);

    }

  }

);

const initialState = {

  token: localStorage.getItem("token") || null,

  refreshToken: localStorage.getItem("refreshToken") || null,

  user: null,

  loading: false,

  error: null,

  message: null,

};

const slice = createSlice({

  name: "auth",

  initialState,

  reducers: {

    logout(state) {

      state.token = null;

      state.refreshToken = null;

      state.user = null;

      localStorage.removeItem("token");

      localStorage.removeItem("refreshToken");

      try {

        window.location.href = "/login";

      } catch (err) {}

    },

    setUser(state, action) {

      state.user = action.payload;

    },

    clearMessage(state) {

      state.message = null;

    },

  },

  extraReducers: (b) => {

    // register

    b.addCase(registerUser.pending, (s) => {

      s.loading = true;

      s.error = null;

    })

      .addCase(registerUser.fulfilled, (s) => {

        s.loading = false;

        s.message = "Registration successful";

      })

      .addCase(registerUser.rejected, (s, a) => {

        s.loading = false;

        s.error = a.payload || "Registration failed";

      });

    // login

    b.addCase(loginUser.pending, (s) => {

      s.loading = true;

      s.error = null;

    })

      .addCase(loginUser.fulfilled, (s, a) => {

        s.loading = false;

        s.token = a.payload?.token || s.token;

        s.refreshToken = a.payload?.refreshToken || s.refreshToken;

        s.message = "Login successful";

      })

      .addCase(loginUser.rejected, (s, a) => {

        s.loading = false;

        s.error = a.payload || "Login failed";

      });

    // fetchProfile

    b.addCase(fetchProfile.pending, (s) => {

      s.loading = true;

      s.error = null;

    })

      .addCase(fetchProfile.fulfilled, (s, a) => {

        s.loading = false;

        s.user = a.payload || null;

      })

      .addCase(fetchProfile.rejected, (s, a) => {

        s.loading = false;

        s.error = a.payload || "Could not fetch profile";

        s.user = null;

      });

    // refresh

    b.addCase(refreshToken.fulfilled, (s, a) => {

      s.token = a.payload?.token || s.token;

    }).addCase(refreshToken.rejected, (s, a) => {

      s.error = a.payload || "Token refresh failed";

      s.token = null;

      s.refreshToken = null;

      localStorage.removeItem("token");

      localStorage.removeItem("refreshToken");

    });

  },

});

export const { logout, setUser, clearMessage } = slice.actions;

export default slice.reducer;
 