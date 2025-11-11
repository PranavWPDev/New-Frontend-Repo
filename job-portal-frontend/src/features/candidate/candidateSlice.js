// src/features/candidate/candidateSlice.js
import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import api from "../../api/axiosInstance";

/* ---------- Profile ---------- */
export const fetchProfile = createAsyncThunk(
  "candidate/fetchProfile",
  async (_, { rejectWithValue }) => {
    try {
      const res = await api.get("/candidate/profile");
      return res?.data ?? res;
    } catch (err) {
      return rejectWithValue(err?.response?.data?.message || err?.message || err);
    }
  }
);

export const updateProfile = createAsyncThunk(
  "candidate/updateProfile",
  async (payload, { rejectWithValue }) => {
    try {
      const res = await api.put("/candidate/profile", payload);
      return res?.data ?? res;
    } catch (err) {
      return rejectWithValue(err?.response?.data?.message || err?.message || err);
    }
  }
);

export const uploadResume = createAsyncThunk(
  "candidate/uploadResume",
  async (file, { rejectWithValue }) => {
    try {
      const form = new FormData();
      form.append("file", file);
      const res = await api.post("/candidate/resume", form, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      return res?.data ?? res;
    } catch (err) {
      return rejectWithValue(err?.response?.data?.message || err?.message || err);
    }
  }
);

/* ---------- Applications ---------- */
export const fetchApplied = createAsyncThunk(
  "candidate/fetchApplied",
  async (_, { rejectWithValue }) => {
    try {
      const res = await api.get("/candidate/applied");
      const data = res?.data ?? res;
      return Array.isArray(data?.data) ? data.data : Array.isArray(data) ? data : [];
    } catch (err) {
      return rejectWithValue(err?.response?.data?.message || err?.message || err);
    }
  }
);

export const applyToJob = createAsyncThunk(
  "candidate/applyToJob",
  async ({ jobId, message }, { rejectWithValue, dispatch }) => {
    try {
      if (!jobId) throw new Error("jobId is required");
      const res = await api.post(
        `/candidate/apply/${jobId}`,
        { message },
        { headers: { "Content-Type": "application/json" } }
      );
      const data = res?.data ?? res;

      // After a successful apply, refetch server list (so DB truth is visible)
      // and return the application to optimistically add as well.
      setTimeout(() => dispatch(fetchApplied()), 0);

      if (data && typeof data === "object") return data;
      return {
        id: Date.now(),
        jobId,
        jobTitle: "",
        status: "SUBMITTED",
        appliedAt: new Date().toISOString(),
        message,
      };
    } catch (err) {
      return rejectWithValue(err?.response?.data?.message || err?.message || err);
    }
  }
);

/* ---------- Slice ---------- */
const initialState = {
  // Profile
  profile: null,
  profileStatus: "idle",
  resumeUploading: false,

  // Apps
  applied: [],
  appliedStatus: "idle",
  applyStatus: "idle",

  error: null,
};

const candidateSlice = createSlice({
  name: "candidate",
  initialState,
  reducers: {
    clearCandidateError(state) { state.error = null; },
    clearProfile(state) { state.profile = null; state.profileStatus = "idle"; },
  },
  extraReducers: (b) => {
    b.addCase(fetchProfile.pending,   (s) => { s.profileStatus = "loading"; s.error = null; })
     .addCase(fetchProfile.fulfilled, (s, a) => { s.profileStatus = "succeeded"; s.profile = a.payload; })
     .addCase(fetchProfile.rejected,  (s, a) => { s.profileStatus = "failed"; s.error = a.payload || a.error?.message; });

    b.addCase(updateProfile.pending,   (s) => { s.profileStatus = "loading"; s.error = null; })
     .addCase(updateProfile.fulfilled, (s, a) => {
        s.profileStatus = "succeeded";
        const payload = a.payload?.profile ?? a.payload;
        s.profile = payload ?? s.profile;
      })
     .addCase(updateProfile.rejected,  (s, a) => { s.profileStatus = "failed"; s.error = a.payload || a.error?.message; });

    b.addCase(uploadResume.pending,   (s) => { s.resumeUploading = true; s.error = null; })
     .addCase(uploadResume.fulfilled, (s, a) => {
        s.resumeUploading = false;
        const resumeId = a.payload?.id;
        s.profile = { ...(s.profile || {}), ...(resumeId ? { resumeId } : {}) };
      })
     .addCase(uploadResume.rejected,  (s, a) => { s.resumeUploading = false; s.error = a.payload || a.error?.message; });

    b.addCase(fetchApplied.pending,   (s) => { s.appliedStatus = "loading"; s.error = null; })
     .addCase(fetchApplied.fulfilled, (s, a) => { s.appliedStatus = "succeeded"; s.applied = a.payload || []; })
     .addCase(fetchApplied.rejected,  (s, a) => { s.appliedStatus = "failed"; s.error = a.payload || a.error?.message; });

    b.addCase(applyToJob.pending,   (s) => { s.applyStatus = "loading"; s.error = null; })
     .addCase(applyToJob.fulfilled, (s, a) => {
        s.applyStatus = "succeeded";
        const app = a.payload;
        const exists = s.applied.some(x => String(x.id) === String(app?.id));
        s.applied = exists ? s.applied : [app, ...s.applied];
      })
     .addCase(applyToJob.rejected,  (s, a) => { s.applyStatus = "failed"; s.error = a.payload || a.error?.message; });
  },
});

export const { clearCandidateError, clearProfile } = candidateSlice.actions;

/* Selectors */

/* Selectors (safe) */
export const selectCandidateProfile = (s) => s?.candidate?.profile ?? null;
export const selectApplied          = (s) => s?.candidate?.applied ?? [];
export const selectApplyStatus      = (s) => s?.candidate?.applyStatus ?? "idle";
export const selectAppliedStatus    = (s) => s?.candidate?.appliedStatus ?? "idle";
export const selectCandidateError   = (s) => s?.candidate?.error ?? null;
export default candidateSlice.reducer;