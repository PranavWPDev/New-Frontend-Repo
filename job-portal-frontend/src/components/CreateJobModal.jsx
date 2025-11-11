import React, { useEffect, useRef, useState } from "react";

import { createPortal } from "react-dom";

import api from "../api/axiosInstance";

/**

 * Props:

 *  - open: boolean

 *  - onClose(): void

 *  - onCreated(job): void

 */

export default function CreateJobModal({ open, onClose = () => { }, onCreated = () => { } }) {

    const firstRef = useRef(null);

    const lastRef = useRef(null);

    const [title, setTitle] = useState("");

    const [description, setDescription] = useState("");

    const [location, setLocation] = useState("");

    const [salaryMin, setSalaryMin] = useState("");

    const [salaryMax, setSalaryMax] = useState("");

    const [applyDeadline, setApplyDeadline] = useState("");

    const [companies, setCompanies] = useState([]);

    const [selectedCompanyId, setSelectedCompanyId] = useState(null);

    const [companyNameIfNone, setCompanyNameIfNone] = useState("");

    const [loading, setLoading] = useState(false);

    const [alert, setAlert] = useState(null);

    useEffect(() => {

        document.body.style.overflow = open ? "hidden" : "";

        return () => { document.body.style.overflow = ""; };

    }, [open]);

    useEffect(() => {

        const onKey = (e) => {

            if (!open) return;

            if (e.key === "Escape") onClose();

            if (e.key === "Tab") {

                const first = firstRef.current;

                const last = lastRef.current;

                if (!first || !last) return;

                const active = document.activeElement;

                if (e.shiftKey && active === first) { e.preventDefault(); last.focus(); }

                if (!e.shiftKey && active === last) { e.preventDefault(); first.focus(); }

            }

        };

        document.addEventListener("keydown", onKey);

        return () => document.removeEventListener("keydown", onKey);

    }, [open, onClose]);

    useEffect(() => { if (open) setTimeout(() => firstRef.current?.focus(), 0); }, [open]);

    useEffect(() => {

        if (!open) return;

        (async () => {

            try {

                const res = await api.get("/employer/company/my");

                setCompanies(Array.isArray(res) ? res : []);

                if (Array.isArray(res) && res.length === 1) {

                    setSelectedCompanyId(res[0].id);

                }

            } catch (e) {

                setCompanies([]);

            }

        })();

    }, [open]);

    if (!open) return null;

    const onBackdropClick = (e) => { if (e.target === e.currentTarget) onClose(); };

    async function submit(e) {

        e.preventDefault();

        setAlert(null);

        if (!title || !title.trim()) { setAlert({ type: "error", text: "Job title is required." }); return; }

        if (!selectedCompanyId && (!companyNameIfNone || !companyNameIfNone.trim()) && companies.length > 0) {

            setAlert({ type: "error", text: "Please select your company." });

            return;

        }

        setLoading(true);

        try {

            const body = {

                title: title.trim(),

                description: description || null,

                location: location || null,

                salaryMin: salaryMin ? Number(salaryMin) : null,

                salaryMax: salaryMax ? Number(salaryMax) : null,

            };

            if (applyDeadline) body.applyDeadline = applyDeadline; // yyyy-mm-dd string (backend LocalDate)

            let created;

            if (selectedCompanyId) {

                created = await api.post(`/employer/jobs?companyId=${selectedCompanyId}`, body);

            } else {

                body.company = companyNameIfNone.trim();

                created = await api.post("/employer/jobs", body);

            }

            onCreated(created);

            // reset

            setTitle(""); setDescription(""); setLocation(""); setSalaryMin(""); setSalaryMax(""); setApplyDeadline(""); setSelectedCompanyId(null); setCompanyNameIfNone("");

            onClose();

        } catch (err) {

            const msg = err?.message || (err?.details?.message) || "Failed to create job";

            setAlert({ type: "error", text: msg });

        } finally {

            setLoading(false);

        }

    }

    const Modal =
        <div className="aa-overlay fixed inset-0 z-[1000] flex items-center justify-center" role="dialog" aria-modal="true" onClick={onBackdropClick}>
            <div className="absolute inset-0 bg-gradient-to-br from-black/30 to-black/20 backdrop-blur-sm" />
            <div className="aa-dialog relative z-10 w-full max-w-2xl bg-white/95 rounded-lg shadow-lg ring-1 ring-black/5 overflow-hidden">
                <div className="h-2 bg-gradient-to-r from-indigo-600 via-violet-500 to-pink-500" aria-hidden />
                <div className="p-6">
                    <div className="flex items-start justify-between gap-4">
                        <div>
                            <h3 className="text-lg font-semibold text-gray-900">Post a Job</h3>
                            <p className="text-sm text-gray-500 mt-1">Create a job under your company (or provide a company name).</p>
                        </div>
                        <button ref={firstRef} onClick={onClose} className="inline-flex items-center justify-center rounded-full w-9 h-9 border" aria-label="Close">
                            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor"><path d="M6 6l12 12M18 6L6 18" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>
                        </button>
                    </div>

                    {alert && <div className={`mt-4 rounded-md px-3 py-2 text-sm ${alert.type === "error" ? "bg-red-50 text-red-700 border border-red-100" : "bg-emerald-50 text-emerald-700 border border-emerald-100"}`}>{alert.text}</div>}
                    <form onSubmit={submit} className="mt-4 space-y-3">
                        <div>
                            <label className="block text-sm font-medium text-gray-700">Title</label>
                            <input value={title} onChange={(e) => setTitle(e.target.value)} className="mt-1 block w-full border rounded p-2" placeholder="e.g. Senior Java Developer" />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700">Description</label>
                            <textarea value={description} onChange={(e) => setDescription(e.target.value)} className="mt-1 block w-full border rounded p-2" rows="4" />
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                            <div>
                                <label className="block text-sm font-medium text-gray-700">Location</label>
                                <input value={location} onChange={(e) => setLocation(e.target.value)} className="mt-1 block w-full border rounded p-2" />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700">Salary Min</label>
                                <input type="number" value={salaryMin} onChange={(e) => setSalaryMin(e.target.value)} className="mt-1 block w-full border rounded p-2" />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700">Salary Max</label>
                                <input type="number" value={salaryMax} onChange={(e) => setSalaryMax(e.target.value)} className="mt-1 block w-full border rounded p-2" />
                            </div>
                        </div>
                        <div className="grid md:grid-cols-2 gap-3">
                            <div>
                                <label className="block text-sm font-medium text-gray-700">Apply Deadline</label>
                                <input type="date" value={applyDeadline} onChange={(e) => setApplyDeadline(e.target.value)} className="mt-1 block w-full border rounded p-2" />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700">Company</label>

                                {companies && companies.length > 0 ? (
                                    <select value={selectedCompanyId ?? ""} onChange={(e) => setSelectedCompanyId(e.target.value ? Number(e.target.value) : null)} className="mt-1 block w-full border rounded p-2">
                                        <option value="">-- choose company --</option>

                                        {companies.map(c => <option key={c.id} value={c.id}>{c.name}{c.location ? ` — ${c.location}` : ""}</option>)}
                                    </select>

                                ) : (
                                    <input value={companyNameIfNone} onChange={(e) => setCompanyNameIfNone(e.target.value)} className="mt-1 block w-full border rounded p-2" placeholder="Company name (admins)" />

                                )}
                                <div className="text-xs text-gray-500 mt-1">{companies && companies.length > 0 ? "Pick a company to post under it." : "No companies found — provide company name (admins)."}</div>
                            </div>
                        </div>
                        <div className="flex justify-end gap-3 mt-3">
                            <button type="button" onClick={onClose} className="px-4 py-2 rounded border">Cancel</button>
                            <button ref={lastRef} type="submit" disabled={loading} className="px-4 py-2 rounded bg-indigo-600 text-white">

                                {loading ? "Posting..." : "Post Job"}
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </div>;

    return createPortal(Modal, document.body);

}
