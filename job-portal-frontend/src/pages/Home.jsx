// src/pages/Home.jsx
import React, { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import dayjs from "dayjs";
import { fetchJobs, fetchRecent, getCompanies } from "../api/jobsApi"; // ✅ updated imports
import JobCard from "../components/JobCard";

/**
 * Home page (responsive, Tailwind)
 * - Gradient hero with headline + subtext
 * - Glass search bar (keyword + location + CTA)
 * - Featured jobs (cards) with View / Apply actions
 * - Trusted brands row
 * - Soft footer band
 */
export default function Home() {
  const [q, setQ] = useState("");
  const [loc, setLoc] = useState("");
  const [jobs, setJobs] = useState([]);
  const [recent, setRecent] = useState([]);
  const [companies, setCompanies] = useState([]);
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState(null);

  useEffect(() => {
    fetchInitial();
  }, []);

  async function fetchInitial() {
    setLoading(true);
    setErr(null);
    try {
      const [jobsRes, recentRes, compRes] = await Promise.all([
        fetchJobs({ page: 0, size: 12 }),
        fetchRecent(9),
        getCompanies(),
      ]);
      // jobsRes may be { items, meta } OR array. Normalize to array.
      const jobsList = Array.isArray(jobsRes?.items)
        ? jobsRes.items
        : Array.isArray(jobsRes)
        ? jobsRes
        : Array.isArray(jobsRes?.data)
        ? jobsRes.data
        : [];
      const recentList = Array.isArray(recentRes?.items)
        ? recentRes.items
        : Array.isArray(recentRes)
        ? recentRes
        : Array.isArray(recentRes?.data)
        ? recentRes.data
        : [];
      const companyList = Array.isArray(compRes?.items)
        ? compRes.items
        : Array.isArray(compRes)
        ? compRes
        : Array.isArray(compRes?.data)
        ? compRes.data
        : [];
      setJobs(jobsList);
      setRecent(recentList);
      setCompanies(companyList);
    } catch (e) {
      console.error("Home fetch error", e);
      setErr(e?.response?.data?.message || e?.message || "Failed to load data");
    } finally {
      setLoading(false);
    }
  }

  async function handleSearch(e) {
    e?.preventDefault();
    setLoading(true);
    setErr(null);
    try {
      const res = await fetchJobs({ q, page: 0, size: 20 });
      const list = Array.isArray(res?.items)
        ? res.items
        : Array.isArray(res)
        ? res
        : Array.isArray(res?.data)
        ? res.data
        : [];
      // If you later support 'loc' server-side, include it in the query params above.
      const filtered = loc
        ? list.filter((j) =>
            String(j.location ?? "")
              .toLowerCase()
              .includes(loc.trim().toLowerCase())
          )
        : list;
      setJobs(filtered);
    } catch (e) {
      console.error(e);
      setErr("Search failed");
    } finally {
      setLoading(false);
    }
  }

  const featured = useMemo(() => {
    const base = jobs.length ? jobs : recent;
    return Array.isArray(base) ? base.slice(0, 6) : [];
  }, [jobs, recent]);

  return (
    <>
      {/* ================= HERO ================= */}
      <section className="hero-home">
        <div className="container px-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-center">
            {/* Left: Headline + Search */}
            <div className="py-8 md:py-12">
              <h1 className="text-3xl md:text-4xl font-bold text-gray-900 leading-tight">
                Find a job that aligns with your interests and skills
              </h1>
              <p className="mt-3 text-gray-600">
                Thousands of jobs in the leading sector are waiting for you.
              </p>

              {/* Search bar */}
              <form
                onSubmit={handleSearch}
                className="mt-6 glass-bar rounded-2xl p-3 md:p-4"
              >
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  <div className="input-chip">
                    <span className="chip-icon">🔍</span>
                    <input
                      value={q}
                      onChange={(e) => setQ(e.target.value)}
                      placeholder="Job title, keyword…"
                      className="chip-input"
                      aria-label="Position"
                    />
                  </div>
                  <div className="input-chip">
                    <span className="chip-icon">📍</span>
                    <input
                      value={loc}
                      onChange={(e) => setLoc(e.target.value)}
                      placeholder="Location"
                      className="chip-input"
                      aria-label="Location"
                    />
                  </div>
                  <button className="btn btn-primary btn-block" type="submit">
                    Find Job
                  </button>
                </div>

                {/* Support text under search */}
                <div className="mt-2 text-sm text-gray-500">
                  Suggested: Web Developer, Marketing, Digital, Analyst
                </div>
              </form>
            </div>

{/* Right: Illustration */}
<div className="relative hidden lg:block">
  <div className="hero-bubble" aria-hidden="true" />
  <div className="rounded-2xl overflow-hidden shadow-hero">
    <img
      src="https://tse2.mm.bing.net/th/id/OIP.3ZVjiXikFgC8KcB7BZrVzQHaEc?cb=ucfimgc2&rs=1&pid=ImgDetMain&o=7&rm=3"
      alt="Interview and HR discussion—modern hiring process"
      className="w-full h-full object-cover"
      loading="eager"
      fetchpriority="high"
      decoding="async"
      referrerPolicy="no-referrer"

    />
  </div>
</div>
          </div>
        </div>
      </section>

      {/* ============== FEATURED JOBS ============== */}
      <section className="container px-4 py-8">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-xl font-semibold">Featured Jobs</h3>
            <p className="text-sm text-gray-600">
              Choose jobs from the top employers and apply for the same.
            </p>
          </div>
          <Link to="/jobs" className="text-indigo-600 hover:underline">
            View all →
          </Link>
        </div>

        {loading && <div className="mt-4">Loading jobs...</div>}
        {err && <div className="mt-2 text-red-600">{err}</div>}

        {featured.length === 0 ? (
          <div className="mt-4 text-gray-600">No jobs available right now.</div>
        ) : (
          <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {featured.map((j) => (
              <JobCard key={j.id ?? j.uniqueCode} job={j} />
            ))}
          </div>
        )}
      </section>

      {/* ============== TRUSTED BRANDS ============== */}
      <section className="container px-4 pb-8">
        <h5 className="text-sm font-semibold text-gray-900 mb-3">
          Top companies hiring now
        </h5>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-3">
          {["google", "microsoft", "flipkart", "youtube", "ibm", "sap"].map(
            (name) => (
              <div key={name} className="brand-card capitalize">
                {name}
              </div>
            )
          )}
        </div>
      </section>

      {/* ================= FOOTER BAND ================= */}
      <footer className="footer-band">
        <div className="container px-4 py-10 grid grid-cols-1 md:grid-cols-4 gap-6">
          <div>
            <div className="text-lg font-semibold">AlwaysApply</div>
            <p className="mt-2 text-sm text-gray-600">
              A better way to explore jobs. Create your profile, track
              applications, and get hired faster.
            </p>
          </div>

          <div>
            <div className="footer-title">Quick Link</div>
            <ul className="footer-list">
              <li><Link to="/about" className="footer-link">About</Link></li>
              <li><Link to="/contact" className="footer-link">Contact</Link></li>
              <li><Link to="/admin/users" className="footer-link">Admin</Link></li>
            </ul>
          </div>

          <div>
            <div className="footer-title">Candidate</div>
            <ul className="footer-list">
              <li><Link to="/jobs" className="footer-link">Browse jobs</Link></li>
              <li><Link to="/candidate/dashboard" className="footer-link">Candidate Dashboard</Link></li>
              <li><Link to="/saved" className="footer-link">Saved jobs</Link></li>
            </ul>
          </div>

          <div>
            <div className="footer-title">Employers</div>
            <ul className="footer-list">
              <li><Link to="/employer/jobs/new" className="footer-link">Post a job</Link></li>
              <li><Link to="/employer/dashboard" className="footer-link">Employer Dashboard</Link></li>
              <li><Link to="/pricing" className="footer-link">Pricing</Link></li>
            </ul>
          </div>
        </div>

        <div className="container px-4 pb-8">
          <div className="flex items-center justify-between">
            <span className="text-sm text-gray-500">
              © {new Date().getFullYear()} AlwaysApply — All rights reserved.
            </span>
            <div className="flex items-center gap-3">
              <a href="#" aria-label="Instagram">
                <img src="https://cdn.simpleicons.org/instagram/6b7280" alt="" className="h-5 w-5" />
              </a>
              <a href="#" aria-label="Facebook">
                <img src="https://cdn.simpleicons.org/facebook/6b7280" alt="" className="h-5 w-5" />
              </a>
              <a href="#" aria-label="X">
                <img src="https://cdn.simpleicons.org/x/6b7280" alt="" className="h-5 w-5" />
              </a>
            </div>
          </div>
        </div>
      </footer>
    </>
  );
}

/* Local teaser card (if you want a smaller card variant instead of full JobCard) */
export function JobCardTeaser({ job }) {
  const id = job?.id ?? job?.uniqueCode;
  const title = job?.title ?? "Untitled Role";
  const company = job?.companyName ?? job?.company?.name ?? "—";
  const location = job?.location ?? "Remote";
  const posted = job?.createdAt ? dayjs(job.createdAt).format("DD MMM, YYYY") : "—";
  const status = (job?.status ?? "ACTIVE").toString().toUpperCase();

  return (
    <article className="rounded-2xl border border-gray-100 bg-white shadow-sm p-4">
      <div className="flex items-center gap-3">
        <div className="h-12 w-12 rounded-xl bg-indigo-600 text-white grid place-items-center font-bold">
          {(company || "J").slice(0, 2).toUpperCase()}
        </div>
        <div>
          <h5 className="text-[16px] font-semibold text-gray-900 leading-tight">{title}</h5>
          <div className="text-sm text-gray-500">{company} • {location}</div>
        </div>
      </div>

      <div className="mt-3 flex items-center justify-between">
        <span className="text-xs rounded-full px-2 py-1 font-semibold text-white bg-emerald-500">
          {status}
        </span>
        <span className="text-xs text-gray-500">Posted: {posted}</span>
      </div>

      <div className="mt-3 flex items-center justify-between">
        <Link to={`/jobs/${id}`} className="btn btn-outline-sm">View details</Link>
        <Link to={`/jobs/${id}`} className="btn btn-primary-sm">Apply now</Link>
      </div>
    </article>
  );
}