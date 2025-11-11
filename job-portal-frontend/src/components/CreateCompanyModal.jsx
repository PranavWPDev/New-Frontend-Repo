import React, { useEffect, useRef, useState } from "react";

import { createPortal } from "react-dom";

import api from "../api/axiosInstance";

/**

 * Props:

 *  - open: boolean

 *  - onClose(): void

 *  - onCreated(company): void

 */

export default function CreateCompanyModal({ open, onClose = () => {}, onCreated = () => {} }) {

  const firstRef = useRef(null);

  const lastRef = useRef(null);

  const [name, setName] = useState("");

  const [website, setWebsite] = useState("");

  const [location, setLocation] = useState("");

  const [about, setAbout] = useState("");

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

  if (!open) return null;

  async function handleSubmit(e) {

    e.preventDefault();

    setAlert(null);

    if (!name || !name.trim()) {

      setAlert({ type: "error", text: "Company name is required." });

      return;

    }

    setLoading(true);

    try {

      const payload = {

        name: name.trim(),

        website: website || null,

        location: location || null,

        about: about || null

      };

      const created = await api.post("/employer/company", payload);

      setName(""); setWebsite(""); setLocation(""); setAbout("");

      onCreated(created);

      onClose();

    } catch (err) {

      const msg = err?.message || (err?.details?.message) || "Failed to create company";

      setAlert({ type: "error", text: msg });

    } finally {

      setLoading(false);

    }

  }

  const onBackdropClick = (e) => { if (e.target === e.currentTarget) onClose(); };

  const Modal =
<div className="aa-overlay fixed inset-0 z-[1000] flex items-center justify-center" role="dialog" aria-modal="true" onClick={onBackdropClick}>
<div className="absolute inset-0 bg-gradient-to-br from-black/30 to-black/20 backdrop-blur-sm" />
<div className="aa-dialog relative z-10 w-full max-w-lg bg-white/95 dark:bg-gray-900/95 rounded-lg shadow-lg ring-1 ring-black/5 overflow-hidden">

        {/* ribbon */}
<div className="h-2 bg-gradient-to-r from-indigo-600 via-violet-500 to-pink-500" aria-hidden />
<div className="p-6">
<div className="flex items-start justify-between gap-4">
<div>
<h3 className="text-lg font-semibold text-gray-900">Create Company</h3>
<p className="text-sm text-gray-500 mt-1">Add company details. Recruiter will become owner.</p>
</div>
<button ref={firstRef} onClick={onClose} className="inline-flex items-center justify-center rounded-full w-9 h-9 border" aria-label="Close">
<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor"><path d="M6 6l12 12M18 6L6 18" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg>
</button>
</div>

          {alert && (
<div className={`mt-4 rounded-md px-3 py-2 text-sm ${alert.type === "error" ? "bg-red-50 text-red-700 border border-red-100" : "bg-emerald-50 text-emerald-700 border border-emerald-100"}`}>

              {alert.text}
</div>

          )}
<form onSubmit={handleSubmit} className="mt-4 space-y-3">
<div>
<label className="block text-sm font-medium text-gray-700">Name</label>
<input value={name} onChange={(e)=>setName(e.target.value)} className="mt-1 block w-full border rounded p-2" placeholder="Company name" />
</div>
<div className="grid grid-cols-1 md:grid-cols-2 gap-3">
<div>
<label className="block text-sm font-medium text-gray-700">Website</label>
<input value={website} onChange={(e)=>setWebsite(e.target.value)} className="mt-1 block w-full border rounded p-2" placeholder="https://example.com" />
</div>
<div>
<label className="block text-sm font-medium text-gray-700">Location</label>
<input value={location} onChange={(e)=>setLocation(e.target.value)} className="mt-1 block w-full border rounded p-2" placeholder="City, Country" />
</div>
</div>
<div>
<label className="block text-sm font-medium text-gray-700">About</label>
<textarea value={about} onChange={(e)=>setAbout(e.target.value)} className="mt-1 block w-full border rounded p-2" rows="4" placeholder="Short description" />
</div>
<div className="flex justify-end gap-3 mt-3">
<button type="button" onClick={onClose} className="px-4 py-2 rounded border">Cancel</button>
<button ref={lastRef} type="submit" disabled={loading} className="px-4 py-2 rounded bg-indigo-600 text-white">

                {loading ? "Creating..." : "Create Company"}
</button>
</div>
</form>
</div>
</div>
</div>;

  return createPortal(Modal, document.body);

}
 