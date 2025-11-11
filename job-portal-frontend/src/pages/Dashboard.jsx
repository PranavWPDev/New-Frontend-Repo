// src/pages/Dashboard.jsx
import React, { useEffect, useState } from "react";
import { useSelector, useDispatch } from "react-redux";
import api from "../api/axiosInstance";
import { setUser } from "../features/auth/authSlice";
import DashboardLayout from "../components/DashboardLayout";
import JobListRow from "../components/JobListRow";

/* small helper forms below for Create Job & Company and Admin Users */

function CreateJobForm({ defaultCompanyId = null, onCreated }) {
  const [title, setTitle] = useState("");
  const [desc, setDesc] = useState("");
  const [location, setLocation] = useState("");
  const [salaryMin, setSalaryMin] = useState("");
  const [salaryMax, setSalaryMax] = useState("");
  const [loading, setLoading] = useState(false);
  const [companyId, setCompanyId] = useState(defaultCompanyId);

  async function handleSubmit(e){
    e?.preventDefault();
    setLoading(true);
    try {
      const payload = { title, description: desc, location, salaryMin: Number(salaryMin||0), salaryMax: Number(salaryMax||0) };
      // recruiter uses employer/jobs?companyId=ID, admin may use /admin/jobs or /employer/jobs?companyId
      const res = await api.post(`/employer/jobs${companyId ? `?companyId=${companyId}` : ""}`, payload);
      onCreated?.(res?.data ?? res);
      setTitle(""); setDesc(""); setLocation(""); setSalaryMin(""); setSalaryMax("");
    } catch (err) {
      console.error("create job error", err);
      alert(err?.message || "Job creation failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="bg-white rounded-lg p-4 border">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        <input value={title} onChange={e=>setTitle(e.target.value)} placeholder="Job title" className="auth-input" required />
        <input value={location} onChange={e=>setLocation(e.target.value)} placeholder="Location" className="auth-input" />
        <input value={salaryMin} onChange={e=>setSalaryMin(e.target.value)} placeholder="Salary min" className="auth-input" />
        <input value={salaryMax} onChange={e=>setSalaryMax(e.target.value)} placeholder="Salary max" className="auth-input" />
        <textarea value={desc} onChange={e=>setDesc(e.target.value)} placeholder="Description" className="auth-input col-span-1 md:col-span-2" />
      </div>

      <div className="mt-3 flex items-center gap-2">
        <button type="submit" disabled={loading} className="btn btn-primary-sm">{loading ? "Posting..." : "Post Job"}</button>
      </div>
    </form>
  );
}

function CreateCompanyForm({ onCreated }) {
  const [name, setName] = useState("");
  const [website, setWebsite] = useState("");
  const [location, setLocation] = useState("");
  const [about, setAbout] = useState("");
  const [loading, setLoading] = useState(false);

  async function submit(e){
    e?.preventDefault();
    setLoading(true);
    try {
      const payload = { name, website, location, about };
      const r = await api.post("/employer/company", payload); // admin and recruiter endpoints accept this
      onCreated?.(r?.data ?? r);
      setName(""); setWebsite(""); setLocation(""); setAbout("");
    } catch (err) {
      console.error(err);
      alert("Create company failed");
    } finally { setLoading(false); }
  }

  return (
    <form onSubmit={submit} className="bg-white rounded-lg p-4 border">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        <input required value={name} onChange={e=>setName(e.target.value)} placeholder="Company name" className="auth-input" />
        <input value={website} onChange={e=>setWebsite(e.target.value)} placeholder="Website" className="auth-input" />
        <input value={location} onChange={e=>setLocation(e.target.value)} placeholder="Location" className="auth-input" />
        <input value={about} onChange={e=>setAbout(e.target.value)} placeholder="About (short)" className="auth-input" />
      </div>
      <div className="mt-3">
        <button type="submit" disabled={loading} className="btn btn-primary-sm">{loading ? "Saving..." : "Create Company"}</button>
      </div>
    </form>
  );
}

function AdminUsersPanel({ users, reload }) {
  async function changeRole(userId, role){
    try {
      await api.put(`/admin/users/${userId}/role`, { role });
      reload?.();
    } catch (err) {
      console.error("change role", err);
      alert("Failed to update role");
    }
  }

  return (
    <div className="bg-white rounded-lg p-4 border">
      <h4 className="font-semibold mb-3">Users</h4>
      {users.length === 0 ? <div className="text-sm text-gray-500">No users</div> : (
        <div className="space-y-2">
          {users.map(u => (
            <div key={u.id} className="flex items-center justify-between gap-3 p-2 border rounded">
              <div>
                <div className="font-medium">{u.fullName ?? u.email}</div>
                <div className="text-xs text-gray-500">{u.email}</div>
              </div>
              <div className="flex items-center gap-2">
                <select value={u.role} onChange={(e)=>changeRole(u.id, e.target.value)} className="px-3 py-2 border rounded">
                  <option value="CANDIDATE">CANDIDATE</option>
                  <option value="RECRUITER">RECRUITER</option>
                  <option value="ADMIN">ADMIN</option>
                </select>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

/* Main Dashboard component */
export default function Dashboard(){
  const dispatch = useDispatch();
  const auth = useSelector(s => s.auth || {});
  const token = auth.token || localStorage.getItem("token");
  const existingUser = auth.user || null;

  const [loading, setLoading] = useState(false);
  const [featured, setFeatured] = useState([]);
  const [applied, setApplied] = useState([]);
  const [postedJobs, setPostedJobs] = useState([]);
  const [company, setCompany] = useState(null);
  const [adminUsers, setAdminUsers] = useState([]);
  const [adminCompanies, setAdminCompanies] = useState([]);
  const [err, setErr] = useState(null);

  useEffect(()=> {
    let mounted = true;
    if (!token) return;
    (async ()=> {
      setLoading(true);
      try {
        // ensure user in store (best-effort)
        if (!existingUser) {
          try {
            const prof = await api.get("/candidate/profile").catch(()=>null);
            if (prof && mounted) {
              const payload = prof?.data ?? prof;
              dispatch(setUser({
                fullName: payload?.fullName ?? payload?.name ?? payload?.email,
                email: payload?.email,
                role: "CANDIDATE",
                profile: payload,
              }));
            }
          } catch(_) {}
        }

        // featured
        const f = await api.get("/jobs?size=8&page=0").catch(()=>null);
        let fdata = f?.data ?? f;
        if (fdata && fdata.status && fdata.data) fdata = fdata.data;
        if (mounted) setFeatured(Array.isArray(fdata) ? fdata : fdata?.items ?? []);

        // role based loads
        const role = (auth.user?.role || existingUser?.role || "").toUpperCase();

        if (role === "CANDIDATE" || (!auth.user && localStorage.getItem("token"))) {
          await fetchApplied(mounted);
        }

        if (role === "RECRUITER") {
          // fetch employer company and posted jobs
          try {
            const [jobsRes, compRes] = await Promise.allSettled([
              api.get("/employer/jobs"),
              api.get("/employer/company")
            ]);
            if (jobsRes.status === "fulfilled") {
              const data = jobsRes.value?.data ?? jobsRes.value;
              setPostedJobs(Array.isArray(data) ? data : data?.items ?? []);
            }
            if (compRes.status === "fulfilled") {
              const c = compRes.value?.data ?? compRes.value;
              setCompany(c);
            }
          } catch(e){ console.warn(e); }
        }

        if (role === "ADMIN") {
          // fetch admin users & companies & admin jobs
          try {
            const [uRes, cRes, jRes] = await Promise.allSettled([
              api.get("/admin/users"),
              api.get("/admin/companies"),
              api.get("/admin/jobs")
            ]);
            const users = uRes.status === "fulfilled" ? (uRes.value?.data ?? uRes.value) : [];
            setAdminUsers(Array.isArray(users) ? users : users?.items ?? []);
            const companies = cRes.status === "fulfilled" ? (cRes.value?.data ?? cRes.value) : [];
            setAdminCompanies(Array.isArray(companies) ? companies : companies?.items ?? []);
            const adminJobs = jRes.status === "fulfilled" ? (jRes.value?.data ?? jRes.value) : [];
            setPostedJobs(Array.isArray(adminJobs) ? adminJobs : adminJobs?.items ?? []);
          } catch(e){ console.warn(e); }
        }

      } catch(e){
        console.error(e);
        if (mounted) setErr(e?.message || "Failed to load");
      } finally {
        if (mounted) setLoading(false);
      }
    })();

    return ()=> mounted = false;
  }, [token, auth.user]);

  async function fetchApplied(mounted=true){
    try {
      const r = await api.get("/candidate/applied").catch(()=>null);
      let payload = r?.data ?? r;
      if (payload && payload.status && payload.data) payload = payload.data;
      let list = Array.isArray(payload) ? payload : payload?.items ?? payload?.data ?? [];
      // fetch job details for applications without job object
      const missing = [];
      list.forEach(ap => {
        const jid = ap.jobId ?? ap.job?.id ?? ap.job_id;
        if (!ap.job && jid) missing.push(jid);
      });
      if (missing.length) {
        const uniq = Array.from(new Set(missing));
        const fetched = await Promise.allSettled(uniq.map(id => api.get(`/jobs/${id}`).then(res => res?.data ?? res).catch(()=>null)));
        const map = {};
        fetched.forEach((f,i) => { if (f.status === "fulfilled" && f.value) { const val = f.value?.data ?? f.value; map[uniq[i]] = Array.isArray(val) ? val[0] : val; } });
        list = list.map(ap => { const jid = ap.jobId ?? ap.job?.id ?? ap.job_id; return {...ap, job: ap.job ?? ap.jobDetail ?? map[jid] ?? { id: jid, title: ap?.title ?? "Untitled role" } }; });
      }
      if (mounted) setApplied(list);
    } catch(e) { console.warn(e); }
  }

  const role = (auth.user?.role || existingUser?.role || "CANDIDATE").toUpperCase();

  // reload helpers
  async function reloadAdminData(){
    try {
      const [uRes, cRes, jRes] = await Promise.allSettled([api.get("/admin/users"), api.get("/admin/companies"), api.get("/admin/jobs")]);
      const users = uRes.status === "fulfilled" ? (uRes.value?.data ?? uRes.value) : [];
      setAdminUsers(Array.isArray(users) ? users : users?.items ?? []);
      const companies = cRes.status === "fulfilled" ? (cRes.value?.data ?? cRes.value) : [];
      setAdminCompanies(Array.isArray(companies) ? companies : companies?.items ?? []);
      const jobs = jRes.status === "fulfilled" ? (jRes.value?.data ?? jRes.value) : [];
      setPostedJobs(Array.isArray(jobs) ? jobs : jobs?.items ?? []);
    } catch(e){ console.warn(e); }
  }

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          <div className="col-span-2 bg-white rounded-lg p-6 shadow-sm border">
            <h2 className="text-xl font-semibold">Welcome{auth.user?.fullName ? `, ${auth.user.fullName}` : ""}</h2>
            <p className="text-sm text-gray-500 mt-1">Role: {role}</p>

            <div className="mt-6 grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="p-4 bg-indigo-50 rounded-lg">
                <div className="text-xs text-gray-500">Applications</div>
                <div className="text-2xl font-bold">{applied.length ?? 0}</div>
              </div>
              <div className="p-4 bg-white rounded-lg border">
                <div className="text-xs text-gray-500">Recommended</div>
                <div className="text-2xl font-bold">{featured.length ?? 0}</div>
              </div>
              <div className="p-4 bg-white rounded-lg border">
                <div className="text-xs text-gray-500">Profile strength</div>
                <div className="text-2xl font-bold">78%</div>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg p-4 shadow-sm border">
            <div className="text-sm text-gray-500">Recent activity</div>
            <div className="mt-3 text-xs text-gray-600">No alerts</div>
          </div>
        </div>

        {/* Panels depending on role */}
        {role === "CANDIDATE" && (
          <>
            <section className="space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-semibold">Your recent applications</h3>
                <a href="/candidate/applied" className="text-indigo-600 text-sm">View all →</a>
              </div>

              {applied.length === 0 ? (
                <div className="bg-white rounded-lg p-6 shadow-sm text-gray-500">You have not applied to any jobs yet.</div>
              ) : (
                <div className="space-y-3">
                  {applied.map(ap => {
                    const job = ap.job ?? { id: ap.jobId, title: ap.title ?? "Untitled" };
                    return <JobListRow key={ap.id ?? job.id} job={{ ...job, status: (ap.status || "APPLIED").toUpperCase() }} />;
                  })}
                </div>
              )}
            </section>

            <section className="space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-semibold">Recommended jobs</h3>
                <a href="/jobs" className="text-indigo-600 text-sm">See all →</a>
              </div>
              <div className="space-y-3">
                {featured.map(j => <JobListRow key={j.id ?? j.uniqueCode} job={j} />)}
              </div>
            </section>
          </>
        )}

        {role === "RECRUITER" && (
          <>
            <section className="space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-semibold">My posted jobs</h3>
                <a href="/employer/jobs" className="text-indigo-600 text-sm">Manage →</a>
              </div>

              {postedJobs.length === 0 ? (
                <div className="bg-white rounded-lg p-6 shadow-sm text-gray-500">You have not posted any jobs yet.</div>
              ) : (
                <div className="space-y-3">
                  {postedJobs.map(j => <JobListRow key={j.id ?? j.uniqueCode} job={j} />)}
                </div>
              )}
            </section>

            <section className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              <div>
                <h4 className="font-semibold mb-3">Company</h4>
                <div className="bg-white rounded-lg p-4 border">
                  <div className="font-medium">{company?.name ?? "No company linked"}</div>
                  <div className="text-sm text-gray-500">{company?.location}</div>
                  <div className="text-xs text-gray-600 mt-2">{company?.about}</div>
                </div>
              </div>

              <div>
                <h4 className="font-semibold mb-3">Create a new job</h4>
                <CreateJobForm defaultCompanyId={company?.id} onCreated={(r)=>{ setPostedJobs(prev=>[...(prev||[]), r.data ?? r]); alert("Job created"); }} />
              </div>
            </section>
          </>
        )}

       {/* Admin view */}
        {role === "ADMIN" && (
          <>
            <section className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              <div>
                <h4 className="font-semibold mb-3">Manage users</h4>
                <AdminUsersPanel users={adminUsers} refresh={reloadAdminData} />
              </div>

              <div>
                <h4 className="font-semibold mb-3">Create company</h4>
                <CreateCompanyForm onCreated={(r) => { setAdminCompanies(prev => [ ...(prev||[]), r?.data ?? r ]); alert("Company created"); }} />
              </div>
            </section>

            <section className="mt-4">
              <h4 className="font-semibold mb-3">Admin posted jobs</h4>
              <div className="space-y-3">
                {postedJobs.length === 0 ? <div className="bg-white p-4 rounded border text-gray-500">No jobs</div> : postedJobs.map(j => <JobListRow key={j.id ?? j.uniqueCode} job={j} />)}
              </div>

              <div className="mt-4">
                <h4 className="font-semibold mb-3">Post job as admin</h4>
                <CreateJobForm onCreated={() => reloadAdminData()} />
              </div>
            </section>
          </>
        )}

        {err && <div className="text-red-600">{err}</div>}
      </div>
    </DashboardLayout>
  );
}