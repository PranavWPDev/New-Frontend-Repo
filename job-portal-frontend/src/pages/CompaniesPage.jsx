import React, { useEffect, useState } from "react";
import api from "../api/axiosInstance";

export default function CompaniesPage() {
  const [companies, setCompanies] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    let mounted = true;

    (async () => {
      setLoading(true);
      setError(null);

      try {
        // Fetch public companies list
        const res = await api.get("/employer/company/public/list");
        if (mounted) {
          setCompanies(Array.isArray(res.data) ? res.data : []);
        }
      } catch (err) {
        if (mounted) {
          setError("Failed to load companies.");
          setCompanies([]);
        }
      } finally {
        if (mounted) setLoading(false);
      }
    })();

    return () => {
      mounted = false;
    };
  }, []);

  return (
    <main className="container mx-auto px-4 py-8">
      <h2 className="text-2xl font-semibold mb-6">Companies</h2>

      {loading && <div className="text-gray-600 mb-4">Loading companies...</div>}
      {error && <div className="text-red-500 mb-4">{error}</div>}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {companies.length ? (
          companies.map((c) => (
            <div
              key={c.id}
              className="p-5 rounded-xl border border-gray-100 bg-white shadow-sm hover:shadow-lg transition-all duration-200"
            >
              <div className="flex items-center gap-3">
                <div className="w-14 h-14 rounded-xl bg-indigo-100 flex items-center justify-center text-lg font-bold text-indigo-600">
                  {(c.name || "C").slice(0, 2).toUpperCase()}
                </div>
                <div>
                  <div className="font-semibold text-gray-900">{c.name}</div>
                  <div className="text-sm text-gray-500">{c.location || "Location not specified"}</div>
                </div>
              </div>

              <p className="text-sm text-gray-600 mt-3 line-clamp-3">
                {c.about || "No description available."}
              </p>

              <div className="my-3 h-px bg-gradient-to-r from-gray-200 via-gray-200/60 to-gray-200/30" />

              <div className="flex items-center justify-between">
                <a
                  href={`/company/${c.id}`}
                  className="text-sm font-medium text-indigo-600 hover:underline"
                >
                  View Details
                </a>
                <div className="text-sm text-gray-500">
                  {c.openings || 0} Open Positions
                </div>
              </div>
            </div>
          ))
        ) : (
          !loading && <div className="text-gray-500">No companies to show.</div>
        )}
      </div>
    </main>
  );
}