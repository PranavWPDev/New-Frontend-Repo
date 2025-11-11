import React, { useEffect, useState } from "react";

import api from "../api/axiosInstance";

import JobCard from "../components/JobCard";

/**

 * JobsPage

 * - fetches jobs from GET /jobs (paginated)

 * - shows grid and search input

 */

export default function JobsPage() {

  const [jobs, setJobs] = useState([]);

  const [loading, setLoading] = useState(false);

  const [err, setErr] = useState(null);

  const [query, setQuery] = useState("");

  const [page, setPage] = useState(0);

  const [size] = useState(12);

  const load = async ({ q = "", p = 0 } = {}) => {

    setLoading(true);

    setErr(null);

    try {

      const res = await api.get("/jobs", { params: { q, page: p, size } });

      // handle multiple possible shapes

      // the api instance often returns { data: <data>, meta, message } so normalize:

      let payload = res;

      if (res && res.data !== undefined) {

        payload = res.data;

      }

      // payload may still be { data: [ ... ], meta: {...} } or directly array

      let items = [];

      if (Array.isArray(payload)) items = payload;

      else if (payload?.data) items = payload.data;

      else if (payload?.items) items = payload.items;

      else items = [];

      setJobs(items);

    } catch (e) {

      console.error("Jobs fetch error", e);

      setErr(e?.message || "Failed to load jobs");

    } finally {

      setLoading(false);

    }

  };

  useEffect(() => {

    load({ q: query, p: page });

    // eslint-disable-next-line

  }, [page]);

  const handleSearch = (e) => {

    e.preventDefault();

    setPage(0);

    load({ q: query, p: 0 });

  };

  return (
<div className="container mx-auto px-4 py-8">
<div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
<div>
<h2 className="text-2xl font-semibold">Find Jobs</h2>
<p className="text-sm text-gray-500 mt-1">Search and apply for jobs quickly</p>
</div>
<form onSubmit={handleSearch} className="flex items-center gap-3 w-full md:w-auto">
<input

            className="auth-input"

            placeholder="Job title, keyword, company..."

            value={query}

            onChange={(e) => setQuery(e.target.value)}

          />
<button type="submit" className="btn btn-primary-sm">Search</button>
</form>
</div>
<div className="mt-6">

        {loading && <div className="text-center py-12">Loading jobs…</div>}

        {err && <div className="text-center text-red-600 py-6">{err}</div>}

        {!loading && jobs.length === 0 && (
<div className="text-center py-12 text-gray-500">No jobs found.</div>

        )}
<div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 mt-6">

          {jobs.map((j) => <JobCard key={j.id ?? j.uniqueCode} job={j} />)}
</div>

        {/* simple pagination controls */}
<div className="flex items-center justify-center gap-4 mt-8">
<button

            onClick={() => setPage((p) => Math.max(0, p - 1))}

            className="btn btn-outline-sm"

            disabled={page === 0}
>

            Prev
</button>
<div className="text-sm text-gray-600">Page {page + 1}</div>
<button

            onClick={() => setPage((p) => p + 1)}

            className="btn btn-outline-sm"
>

            Next
</button>
</div>
</div>
</div>

  );

}
 