// src/api/dashboardApi.js
import api from "./axiosInstance";

/** ========== Admin + Recruiter shared ========== */

// Admin – create company
export async function createCompany(payload) {
  // { name, website, location, about }
  const res = await api.post("/employer/company", payload);
  return res.data;
}

// Admin – post job BY company name (no companyId)  [your cURL #1]
export async function postJobByCompanyName(payload) {
  // payload: { company: "Google", title, description, location, salaryMin, salaryMax, applyDeadline }
  const res = await api.post("/employer/jobs", payload);
  return res.data;
}

// Recruiter – post job using companyId             [your cURL #2]
export async function postJobByCompanyId(companyId, payload) {
  const res = await api.post(`/employer/jobs?companyId=${companyId}`, payload);
  return res.data;
}

// Recruiter – list jobs you own (controller already in your backend)
export async function getEmployerJobs() {
  const res = await api.get("/employer/jobs");
  return res.data;
}

/** If you added the recruiter applications controller, use this:
 * GET /employer/applications?jobId=&status=&page=&size=
 */
export async function getEmployerApplications({ jobId, status, page = 0, size = 10 } = {}) {
  const params = { page, size };
  if (jobId != null) params.jobId = jobId;
  if (status) params.status = status;
  const res = await api.get("/employer/applications", { params });
  return res.data; // { items, meta }
}

/** ========== Candidate ========== */

// Candidate – upload resume (multipart)            [your cURL #3]
export async function uploadResume(file) {
  const form = new FormData();
  form.append("file", file);
  const res = await api.post("/candidate/resume", form, {
    headers: { "Content-Type": "multipart/form-data" },
  });
  return res.data;
}

// Candidate – applied jobs list
export async function getCandidateApplied() {
  const res = await api.get("/candidate/applied");
  return res.data;
}

// Candidate – apply by JSON                         [your cURL #4]
export async function applyToJobJson(jobId, message) {
  const res = await api.post(`/candidate/apply/${jobId}`, { message });
  return res.data;
}

// Candidate – apply with multipart                  [your cURL #5]
export async function applyToJobMultipart(jobId, { file, message }) {
  const form = new FormData();
  if (file) form.append("file", file);
  if (message) form.append("message", message);
  const res = await api.post(`/candidate/apply/${jobId}`, form, {
    headers: { "Content-Type": "multipart/form-data" },
  });
  return res.data;
}