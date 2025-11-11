import React from "react";

export default function CompanyCard({ company }) {
  const logoText = (company?.name || "C").slice(0, 2).toUpperCase();
  const accentIx = (company?.id ?? 0) % 5;
  const accent = ["accent-purple", "accent-pink", "accent-teal", "accent-blue", "accent-violet"][accentIx];

  return (
    <article className={[
      "relative group rounded-2xl border border-gray-100 bg-white shadow-sm",
      "transition-all duration-200 ease-out hover:shadow-lg hover:-translate-y-0.5",
      "p-4 md:p-5", accent
    ].join(" ")}>
      <div className="flex items-start gap-3">
        <div className="h-14 w-14 md:h-16 md:w-16 rounded-xl text-white font-extrabold grid place-items-center brand-badge">
          {logoText}
        </div>
        <div>
          <h4 className="text-[15px] md:text-[17px] font-semibold text-gray-900 leading-tight">
            {company?.name ?? "Unnamed Company"}
          </h4>
          <div className="mt-0.5 text-sm text-gray-500">{company?.industry ?? "Industry not specified"}</div>
        </div>
      </div>

      <div className="mt-3 text-sm text-gray-600">
        {company?.description ?? "No description available"}
      </div>

      <div className="my-3 h-px bg-gradient-to-r from-gray-200 via-gray-200/60 to-gray-200/30" />

      <div className="flex items-center justify-between gap-3">
        <a href={`/companies/${company?.id}`} className="btn btn-outline">View Details</a>
      </div>
    </article>
  );
}