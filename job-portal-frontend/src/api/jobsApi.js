// src/api/jobsApi.js
import api from "./axiosInstance";

/**
 * Fetch paginated jobs (public)
 * GET /jobs?q=&page=&size=
 * Returns: { items, meta } OR array (normalize on UI)
 */
export async function fetchJobs({ q = "", page = 0, size = 12 } = {}) {
  const params = { page, size };
  if (q) params.q = q;
  const res = await api.get("/jobs", { params });
  // Many backends return { data, meta }, others return array directly.
  // We just return res.data and let the slice normalize it.
  return res.data;
}

/**
 * Fetch recent jobs (public)
 * GET /jobs/recent?limit=5
 * Returns: array of jobs
 */
export async function fetchRecent(limit = 5) {
  const res = await api.get("/jobs/recent", { params: { limit } });
  return res.data;
}

/**
 * Fetch single job (public)
 * GET /jobs/:id
 * Returns: job object
 */
export async function getJobById(id) {
  if (id == null) throw new Error("getJobById: id is required");
  const res = await api.get(`/jobs/${id}`);
  return res.data;
}

/**
 * Create job (employer/recruiter)
 * POST /employer/jobs?companyId=X
 * Body: jobPayload
 * Returns: created job (server shape)
 */
export async function createJob(jobPayload, companyId = null) {
  if (!jobPayload) throw new Error("createJob: jobPayload is required");
  const query = companyId != null ? `?companyId=${companyId}` : "";
  const res = await api.post(`/employer/jobs${query}`, jobPayload);
  return res.data;
}

/**
 * Fetch companies
 * Tries admin endpoint first (protected), then a public endpoint if you expose one.
 * Returns: array of companies
 */

export async function getCompanies() {
  try {
    const res = await api.get("/admin/companies");
    const data = res?.data ?? res;
    return Array.isArray(data?.data) ? data.data : Array.isArray(data) ? data : [];
  } catch (e1) {
    try {
      const r2 = await api.get("/companies");
      const data2 = r2?.data ?? r2;
      return Array.isArray(data2?.data) ? data2.data : Array.isArray(data2) ? data2 : [];
    } catch (e2) {
      // ✅ swallow errors and safely return empty list
      console.warn("Companies fetch failed", e2);
      return [];
    }
  }
}
