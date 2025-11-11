// src/components/JobListRow.jsx

import React from "react";

import { Link } from "react-router-dom";

import dayjs from "dayjs";

export default function JobListRow({ job }) {

    const id = job?.id ?? job?.uniqueCode ?? "0";

    const title = job?.title ?? "Untitled role";

    const company = job?.companyName ?? job?.company?.name ?? "Company";

    const location = job?.location ?? "Remote";

    const posted = job?.createdAt ? dayjs(job.createdAt).format("DD MMM, YYYY") : "—";

    const salary = job?.salaryMin ? `${job.currency ?? "USD"} ${Number(job.salaryMin).toLocaleString()} - ${Number(job.salaryMax ?? job.salaryMin).toLocaleString()}` : "Not disclosed";

    const status = (job?.status ?? "ACTIVE").toUpperCase();

    return (
        <div className="flex items-center justify-between gap-4 p-3 rounded-lg bg-white border border-gray-100 shadow-sm">
            <div className="flex items-center gap-4">
                <div className="h-12 w-12 rounded-lg bg-indigo-600 text-white grid place-items-center font-bold">

                    {(company || "J").slice(0, 2).toUpperCase()}
                </div>
                <div>
                    <Link to={`/jobs/${id}`} className="font-semibold text-gray-900 block">{title}</Link>
                    <div className="text-xs text-gray-500">{company} • {location}</div>
                </div>
            </div>
            <div className="hidden sm:flex items-center gap-6">
                <div className="text-sm text-gray-600">{salary}</div>
                <div className={`text-xs px-2 py-1 rounded-full text-white ${status === "ACTIVE" ? "bg-emerald-500" : "bg-gray-400"}`}>{status}</div>
                <div className="text-xs text-gray-400">Posted {posted}</div>
                <Link to={`/jobs/${id}`} className="text-sm text-indigo-600">View</Link>
            </div>
        </div>

    );

}
