// src/features/jobs/jobsSlice.js
import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import * as jobsApi from "../../api/jobsApi";

/**
 * Fetch paginated jobs
 * args: { q = "", page = 0, size = 10 }
 * returns: { items, meta }
 */
export const fetchJobs = createAsyncThunk(
  "jobs/fetchJobs",
  async ({ q = "", page = 0, size = 10 } = {}, { rejectWithValue }) => {
    try {
      const res = await jobsApi.fetchJobs({ q, page, size });
      // expected: { items, meta: { page, size, totalItems, totalPages } }
      return res;
    } catch (err) {
      return rejectWithValue(normalizeError(err));
    }
  }
);

/**
 * Fetch single job by id
 */
export const fetchJobById = createAsyncThunk(
  "jobs/fetchJobById",
  async (id, { rejectWithValue }) => {
    try {
      const res = await jobsApi.getJobById(id);
      return res;
    } catch (err) {
      return rejectWithValue(normalizeError(err));
    }
  }
);

/**
 * Create job (Recruiter/Employer)
 * args: { jobPayload, companyId }
 * returns: created job object (server shape)
 */
export const createJob = createAsyncThunk(
  "jobs/createJob",
  async ({ jobPayload, companyId = null }, { rejectWithValue }) => {
    try {
      const res = await jobsApi.createJob(jobPayload, companyId);
      return res;
    } catch (err) {
      return rejectWithValue(normalizeError(err));
    }
  }
);

/**
 * Fetch recent jobs (public)
 * args: limit (default 5)
 * returns: array of jobs
 */
export const fetchRecentJobs = createAsyncThunk(
  "jobs/fetchRecentJobs",
  async (limit = 5, { rejectWithValue }) => {
    try {
      // implement in jobsApi: fetchRecent(limit) -> GET /jobs/recent?limit=${limit}
      const res = await jobsApi.fetchRecent(limit);
      return res;
    } catch (err) {
      return rejectWithValue(normalizeError(err));
    }
  }
);

/** Helpers */
function normalizeError(err) {
  // Try to standardize error object for UI
  if (!err) return { message: "Unknown error" };
  if (typeof err === "string") return { message: err };
  if (err.message && err.code) return { message: err.message, code: err.code };
  if (err.message) return { message: err.message };
  // Some fetch wrappers throw { status, statusText, data }
  const message = err.statusText || err.data?.message || "Request failed";
  const code = err.status || err.data?.code;
  return { message, code };
}

const initialState = {
  items: [],
  meta: null,        // { page, size, totalItems, totalPages }
  selected: null,    // job detail
  recent: [],        // recent jobs list
  status: "idle",    // idle | loading | succeeded | failed
  error: null,       // { message, code }
  // Wishlist: keep ids as array for serializable state, mirror Set in memory
  wishlistIds: [],
};

const jobsSlice = createSlice({
  name: "jobs",
  initialState,
  reducers: {
    clearSelected(state) {
      state.selected = null;
    },
    // Wishlist local toggle (persist to localStorage if desired in component)
    toggleWishlist(state, action) {
      const id = action.payload;
      const exists = state.wishlistIds.includes(id);
      state.wishlistIds = exists
        ? state.wishlistIds.filter(x => x !== id)
        : [...state.wishlistIds, id];
    },
    setWishlist(state, action) {
      // replace with provided array of ids (e.g., from localStorage)
      const ids = Array.isArray(action.payload) ? action.payload : [];
      state.wishlistIds = ids;
    },
  },
  extraReducers: (b) => {
    /** fetchJobs */
    b.addCase(fetchJobs.pending, (s) => {
      s.status = "loading";
      s.error = null;
    });
    b.addCase(fetchJobs.fulfilled, (s, a) => {
      s.status = "succeeded";
      s.items = a.payload?.items || [];
      s.meta = a.payload?.meta || null;
    });
    b.addCase(fetchJobs.rejected, (s, a) => {
      s.status = "failed";
      s.error = a.payload || { message: a.error?.message || "Failed to load jobs" };
    });

    /** fetchJobById */
    b.addCase(fetchJobById.pending, (s) => {
      s.status = "loading";
      s.error = null;
    });
    b.addCase(fetchJobById.fulfilled, (s, a) => {
      s.status = "succeeded";
      s.selected = a.payload || null;
    });
    b.addCase(fetchJobById.rejected, (s, a) => {
      s.status = "failed";
      s.error = a.payload || { message: a.error?.message || "Failed to load job" };
    });

    /** createJob */
    b.addCase(createJob.pending, (s) => {
      s.status = "loading";
      s.error = null;
    });
    b.addCase(createJob.fulfilled, (s, a) => {
      s.status = "succeeded";
      // Optional: push into items for immediate feedback (depends on your API shape)
      const created = a.payload;
      if (created && created.id) {
        s.items = [created, ...s.items];
      }
    });
    b.addCase(createJob.rejected, (s, a) => {
      s.status = "failed";
      s.error = a.payload || { message: a.error?.message || "Failed to create job" };
    });

    /** fetchRecentJobs */
    b.addCase(fetchRecentJobs.pending, (s) => {
      // Keep main list status unchanged; recent can load independently
    });
    b.addCase(fetchRecentJobs.fulfilled, (s, a) => {
      s.recent = Array.isArray(a.payload) ? a.payload : [];
    });
    b.addCase(fetchRecentJobs.rejected, (s, a) => {
      // Don’t fail the whole slice; store a lightweight error
      s.error = s.error || (a.payload || { message: a.error?.message || "Failed to load recent jobs" });
    });
  },
});

/** Actions */
export const { clearSelected, toggleWishlist, setWishlist } = jobsSlice.actions;

/** Selectors */
export const selectJobs = (s) => s.jobs.items;
export const selectJobsMeta = (s) => s.jobs.meta;
export const selectJobsStatus = (s) => s.jobs.status;
export const selectJobsError = (s) => s.jobs.error;
export const selectJobSelected = (s) => s.jobs.selected;
export const selectRecentJobs = (s) => s.jobs.recent;
export const selectWishlistIds = (s) => s.jobs.wishlistIds;
export const isInWishlist = (id) => (s) => s.jobs.wishlistIds.includes(id);

export default jobsSlice.reducer;