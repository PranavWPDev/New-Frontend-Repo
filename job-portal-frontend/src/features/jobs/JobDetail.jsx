// src/pages/JobDetail.jsx
import React, { useEffect, useState, useMemo } from "react";
import { useParams, useLocation } from "react-router-dom";
import api from "../../api/axiosInstance";
import ApplyJobDialog from "../../components/ApplyJobDialog";

export default function JobDetail() {
    const { id } = useParams();
    const location = useLocation();

    const [job, setJob] = useState(null);
    const [openApply, setOpenApply] = useState(false);
    const [loading, setLoading] = useState(true);
    const [err, setErr] = useState(null);

    // Open apply when redirected from login
    useEffect(() => {
        if (location?.state?.openApply) {
            setOpenApply(true);
        }
    }, [location]);

    // Load job
    useEffect(() => {
        const load = async () => {
            setLoading(true);
            setErr(null);
            try {
                const res = await api.get(`/jobs/${id}`);
                const payload = res?.data ?? res;
                const jobData = payload?.data ?? payload;
                setJob(jobData);
            } catch (e) {
                console.error("JobDetail fetch error", e);
                setErr(e?.message || "Failed to load job");
            } finally {
                setLoading(false);
            }
        };
        load();
    }, [id]);

    const gradientBg = useMemo(() => {
        const i = (Number(id) || Math.floor(Math.random() * 10)) % 6;
        return [
            "from-purple-600 to-indigo-500",
            "from-rose-500 to-pink-500",
            "from-emerald-500 to-teal-400",
            "from-yellow-400 to-orange-400",
            "from-sky-500 to-blue-500",
            "from-fuchsia-500 to-violet-500",
        ][i];
    }, [id]);

    // helpers
    const postedOn = useMemo(() => {
        try {
            return job?.createdAt ? new Date(job.createdAt).toLocaleDateString() : "—";
        } catch {
            return "—";
        }
    }, [job?.createdAt]);

    const statusColor = useMemo(() => {
        const s = (job?.status || "ACTIVE").toString().toUpperCase();
        return s === "ACTIVE" ? "#10b981" : "#6b7280";
    }, [job?.status]);

    const salaryText = useMemo(() => {
        if (typeof job?.salaryMin === "number") {
            const min = job.salaryMin.toLocaleString();
            const max = (job.salaryMax ?? job.salaryMin).toLocaleString();
            const code = job?.salaryCurrency || "₹";
            return `${code} ${min} - ${code} ${max}`;
        }
        if (job?.salary) return job.salary;
        return "Not specified";
    }, [job?.salaryMin, job?.salaryMax, job?.salaryCurrency, job?.salary]);

    if (loading) {
        return (
            <div className="container mx-auto px-4 py-8">
                <div className="bg-white rounded-2xl p-6 shadow-md">
                    <div className="skeleton-row h-24" />
                    <div className="mt-4 skeleton-row h-10" />
                </div>
            </div>
        );
    }

    if (err) {
        return (
            <div className="container mx-auto px-4 py-8">
                <div className="bg-white rounded-2xl p-6 shadow-md text-center text-red-600">
                    {err}
                </div>
            </div>
        );
    }

    if (!job) {
        return (
            <div className="container mx-auto px-4 py-8">
                <div className="bg-white rounded-2xl p-6 shadow-md text-center text-gray-500">
                    Job not found.
                </div>
            </div>
        );
    }

    return (
        <div className="container mx-auto px-4 py-8">
            {/* Header card */}
            <div className="bg-white rounded-2xl p-6 shadow-md">
                <div className="flex flex-col md:flex-row md:items-start gap-6">
                    {/* Company avatar (gradient like JobCard) */}
                    {job.logoUrl ? (
                        <img
                            src={job.logoUrl}
                            alt={`${job.companyName} logo`}
                            className="w-20 h-20 rounded-xl object-cover border border-gray-100"
                            loading="lazy"
                        />
                    ) : (
                        <div
                            className={`w-20 h-20 rounded-xl flex items-center justify-center bg-gradient-to-tr ${gradientBg} text-white font-semibold text-2xl`}
                        >
                            {(job.companyName || "C").slice(0, 2).toUpperCase()}
                        </div>
                    )}

                    {/* Title & meta */}
                    <div className="flex-1">
                        <h2 className="text-2xl md:text-3xl font-bold">{job.title}</h2>
                        <div className="text-sm text-gray-500 mt-1">
                            {job.companyName} • {job.location || "Remote"}
                        </div>

                        {/* Meta pills */}
                        <div className="mt-3 flex flex-wrap items-center gap-2 text-xs">
                            <span className="px-2 py-1 rounded-md bg-gray-100 text-gray-700">
                                Posted: {postedOn}
                            </span>
                            <span className="px-2 py-1 rounded-md bg-gray-100 text-gray-700">
                                Job ID: {job.id ?? "—"}
                            </span>
                            <span
                                className="px-2 py-1 rounded-md text-white"
                                style={{ background: statusColor }}
                            >
                                {(job.status || "ACTIVE").toString().toUpperCase()}
                            </span>
                        </div>

                        {/* Description */}
                        <div className="mt-4 text-gray-700 leading-relaxed">
                            {job.description ? (
                                <div className="prose max-w-none">
                                    {job.description}
                                </div>
                            ) : (
                                <div className="text-gray-500 text-sm">No description provided.</div>
                            )}
                        </div>
                    </div>

                    {/* Right column actions (on md+ screens) */}
                    <div className="md:w-64">
                        <div className="rounded-xl border border-gray-100 bg-white p-4 shadow-sm">
                            <div className="text-sm text-gray-500">Salary</div>
                            <div className="text-lg font-medium mt-1">{salaryText}</div>
                            <button
                                onClick={() => setOpenApply(true)}
                                className="btn btn-primary btn-lg btn-block mt-4"
                            >
                                Apply Job
                            </button>
                            <div className="text-xs text-gray-400 mt-3">
                                {(job.createdAt && `Posted on ${postedOn}`) || ""}
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Details sections */}
            <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-6">
                {/* Left: highlights / responsibilities */}
                <div className="md:col-span-2">
                    <div className="bg-white rounded-2xl p-6 shadow-md border border-gray-100">
                        <h3 className="text-lg font-semibold">About this role</h3>
                        <p className="text-sm text-gray-600 mt-2">
                            {job.summary ||
                                "We’re looking for a passionate professional to join our team. Responsibilities may include collaborating with cross‑functional stakeholders, writing clean and maintainable code, and contributing to product improvements."}
                        </p>

                        {/* Optional bullets if backend provides arrays */}
                        {Array.isArray(job.requirements) && job.requirements.length > 0 && (
                            <ul className="mt-4 list-disc list-inside text-sm text-gray-700 space-y-1">
                                {job.requirements.map((req, idx) => (
                                    <li key={idx}>{req}</li>
                                ))}
                            </ul>
                        )}
                    </div>
                </div>

                {/* Right: quick facts */}
                <div>
                    <div className="bg-white rounded-2xl p-6 shadow-md border border-gray-100 space-y-3">
                        <h4 className="text-lg font-semibold">Quick facts</h4>
                        <div className="flex flex-col gap-2 text-sm text-gray-700">
                            <div className="flex items-center gap-2">
                                <span role="img" aria-label="Location">📍</span>
                                <span>{job.location || "Remote"}</span>
                            </div>
                            <div className="flex items-center gap-2">
                                <span role="img" aria-label="Type">🗂️</span>
                                <span>{job.type || "Full‑time"}</span>
                            </div>
                            <div className="flex items-center gap-2">
                                <span role="img" aria-label="Experience">🧰</span>
                                <span>{job.experience || "—"}</span>
                            </div>
                            <div className="flex items-center gap-2">
                                <span role="img" aria-label="Category">🏷️</span>
                                <span>{job.category || "—"}</span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Apply modal */}
            <ApplyJobDialog
                    open={openApply}
                    onClose={() => setOpenApply(false)}
                    jobId={job?.id}
                    jobTitle={job?.title}
                  />
        </div>
    );
}