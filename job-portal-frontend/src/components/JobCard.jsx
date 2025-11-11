import React, { useMemo, useState } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { useSelector } from "react-redux";
import ApplyJobDialog from "./ApplyJobDialog";

export default function JobCard({ job, onBookmark, isBookmarked }) {
  const navigate = useNavigate();
  const location = useLocation();
  const token = useSelector((s) => s.auth?.token);

  const [openApply, setOpenApply] = useState(false);

  const onApplyClick = () => {
    if (!token) {
      navigate("/login", {
        state: {
          from: location.pathname,
          intended: { action: "apply", jobId: job?.id, redirectTo: `/jobs/${job?.id}` },
        },
      });
      return;
    }
    setOpenApply(true);
  };

  // ✅ Updated to INR
  const formatCurrency = (val) => {
    try {
      return new Intl.NumberFormat("en-IN", {
        style: "currency",
        currency: "INR",
        maximumFractionDigits: 0,
      }).format(val);
    } catch {
      return `₹${val}`;
    }
  };

  const postedAgo = useMemo(() => {
    const ts = job?.createdAt ? new Date(job.createdAt) : new Date();
    const mins = Math.floor((Date.now() - ts.getTime()) / 60000);
    if (mins < 60) return `${mins}m ago`;
    const hrs = Math.floor(mins / 60);
    if (hrs < 24) return `${hrs}h ago`;
    const days = Math.floor(hrs / 24);
    return `${days}d ago`;
  }, [job?.createdAt]);

  const isActive = job?.status === "ACTIVE";
  const jobLink = `/jobs/${job?.id ?? job?.uniqueCode ?? ""}`;
  const logoText = (job?.companyName || "J").slice(0, 2).toUpperCase();
  const accentIx = (job?.id ?? 0) % 5;
  const accent = ["accent-purple", "accent-pink", "accent-teal", "accent-blue", "accent-violet"][accentIx];

  return (
    <>
      <article
        className={[
          "relative group rounded-2xl border border-gray-100 bg-white shadow-sm",
          "transition-all duration-200 ease-out hover:shadow-lg hover:-translate-y-0.5",
          "p-4 md:p-5",
          accent,
        ].join(" ")}
      >
        <div className="pointer-events-none absolute inset-x-0 -top-px h-1 rounded-t-2xl bg-gradient-to-r from-violet-300/40 via-blue-300/40 to-emerald-300/40" />

        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <div
              className="h-14 w-14 md:h-16 md:w-16 rounded-xl text-white font-extrabold text-base md:text-lg grid place-items-center brand-badge"
              aria-hidden="true"
            >
              {logoText}
            </div>
            <div>
              <h4 className="text-[15px] md:text-[17px] font-semibold text-gray-900 leading-tight">
                {job?.title ?? "Untitled Role"}
              </h4>
              <div className="mt-0.5 text-sm text-gray-500">{job?.companyName ?? "Unknown Company"}</div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <span
              className={[
                "inline-flex items-center rounded-full px-2.5 py-1 text-xs font-semibold text-white",
                isActive ? "bg-emerald-500" : "bg-gray-400",
              ].join(" ")}
            >
              {job?.status ?? "N/A"}
            </span>

            {/* Wishlist circle */}
            <button
              type="button"
              aria-label={isBookmarked ? "Remove from wishlist" : "Add to wishlist"}
              aria-pressed={!!isBookmarked}
              onClick={() => onBookmark?.(job?.id)}
              className={["btn btn-icon wishlist-btn", isBookmarked ? "wishlist--on" : "wishlist--off"].join(" ")}
              title={isBookmarked ? "Saved" : "Save job"}
            >
              <svg viewBox="0 0 24 24" fill="currentColor">
                <path d="M12 21s-6.716-4.255-9.24-6.78C1.094 12.554 1 10.38 2.4 8.98a5.002 5.002 0 0 1 7.07 0L12 11.51l2.53-2.53a5.002 5.002 0 0 1 7.07 0c1.4 1.4 1.306 3.574-.36 5.24C18.716 16.745 12 21 12 21z" />
              </svg>
            </button>
          </div>
        </div>

        <div className="mt-3 flex flex-wrap gap-2.5">
          <div className="inline-flex items-center gap-2 rounded-xl border border-gray-200 bg-gray-50 px-3 py-2 text-[13px] text-gray-700">
            <svg className="h-4 w-4 text-indigo-600" viewBox="0 0 24 24" fill="currentColor">
              <path d="M12 2l7 7-1.5 1.5L12 5 6.5 10.5 5 9l7-7z" />
            </svg>
            <span>{job?.location ?? "Remote"}</span>
          </div>

          <div className="inline-flex items-center gap-2 rounded-xl border border-gray-200 bg-gray-50 px-3 py-2 text-[13px] text-gray-700">
            <svg className="h-4 w-4 text-indigo-600" viewBox="0 0 24 24">
              <path d="M4 12h16" stroke="currentColor" strokeWidth="1.8" fill="none" />
            </svg>
            <span>
              {job?.salaryMin
                ? `${formatCurrency(job.salaryMin)} - ${formatCurrency(job?.salaryMax ?? job.salaryMin)}`
                : "Salary: Not disclosed"}
            </span>
          </div>

          <div className="inline-flex items-center gap-2 rounded-xl border border-gray-200 bg-white px-3 py-2 text-[13px] text-gray-500">
            <svg className="h-4 w-4" viewBox="0 0 24 24">
              <path d="M12 7v5l4 2" stroke="currentColor" strokeWidth="1.8" fill="none" />
            </svg>
            <span>Posted {postedAgo}</span>
          </div>
        </div>

        <div className="my-3 h-px bg-gradient-to-r from-gray-200 via-gray-200/60 to-gray-200/30" />

        <div className="flex items-center justify-between gap-3">
          <Link to={jobLink} className="btn btn-outline">
            View details
          </Link>
          <button
            onClick={onApplyClick}
            className={`btn btn-primary ${!isActive ? "opacity-70 cursor-not-allowed" : ""}`}
            disabled={!isActive}
          >
            <span>Apply Now</span>
            <svg className="ml-1.5 h-4 w-4" viewBox="0 0 24 24">
              <path d="M5 12h11l-4 4M16 8l-5 4" stroke="currentColor" strokeWidth="1.8" fill="none" />
            </svg>
          </button>
        </div>
      </article>

      <ApplyJobDialog
        open={openApply}
        onClose={() => setOpenApply(false)}
        jobId={job?.id}
        jobTitle={job?.title}
      />
    </>
  );
}