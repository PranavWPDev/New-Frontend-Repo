import React, { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useDispatch, useSelector } from "react-redux";
import { applyToJob, fetchApplied, selectApplyStatus } from "../features/candidate/candidateSlice";

export default function ApplyJobDialog({ open, onClose, jobId, jobTitle }) {
  const dispatch = useDispatch();
  const applyStatus = useSelector((s) => selectApplyStatus(s));

  const [message, setMessage] = useState("");
  const [alert, setAlert] = useState({ type: "", text: "" });

  const firstRef = useRef(null);
  const lastRef  = useRef(null);

  // Lock body scroll
  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => { document.body.style.overflow = ""; };
  }, [open]);

  // Focus trap + ESC
  useEffect(() => {
    const onKey = (e) => {
      if (!open) return;
      if (e.key === "Escape") onClose?.();
      if (e.key === "Tab") {
        const first = firstRef.current;
        const last  = lastRef.current;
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

  const onBackdropClick = (e) => {
    if (e.target === e.currentTarget) onClose?.();
  };

  const submit = async (e) => {
    e.preventDefault();
    if (!message.trim()) {
      setAlert({ type: "error", text: "Message is required" });
      return;
    }
    setAlert({ type: "", text: "" });

    const result = await dispatch(applyToJob({ jobId, message }));
    if (result.meta.requestStatus === "fulfilled") {
      setAlert({ type: "success", text: "Application submitted successfully." });
      setTimeout(() => {
        dispatch(fetchApplied());
        setMessage("");
        onClose?.();
      }, 800);
    } else {
      setAlert({ type: "error", text: result.payload || "Failed to apply" });
    }
  };

  const Popup = (
    <div
      className="aa-overlay fixed inset-0 z-[1000] flex items-center justify-center"
      role="dialog"
      aria-modal="true"
      aria-labelledby="apply-title"
      aria-describedby="apply-desc"
      onClick={onBackdropClick}
    >
      {/* Backdrop (gradient + glass) */}
      <div className="aa-overlay__backdrop animate-fadeIn" />

      {/* Centered card */}
      <div className="aa-dialog animate-popIn" onClick={(e) => e.stopPropagation()}>
        {/* Gradient header ribbon */}
        <div className="aa-dialog__ribbon" aria-hidden="true" />

        <div className="flex items-start justify-between gap-4">
          <div>
            <h3 id="apply-title" className="text-lg md:text-xl font-semibold text-gray-900">
              Apply for — {jobTitle}
            </h3>
            <p id="apply-desc" className="text-sm text-gray-500 mt-1">
              Send a short note to the recruiter.
            </p>
          </div>

          <button
            ref={firstRef}
            onClick={onClose}
            className="btn btn-icon !w-9 !h-9"
            aria-label="Close"
            title="Close"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" stroke="currentColor" fill="none">
              <path d="M6 6l12 12M18 6L6 18" strokeWidth="2" strokeLinecap="round" />
            </svg>
          </button>
        </div>

        {alert.text && (
          <div
            className={[
              "mt-4 rounded-lg px-3 py-2 text-sm",
              alert.type === "error"
                ? "bg-red-50 text-red-700 border border-red-100"
                : "bg-emerald-50 text-emerald-700 border border-emerald-100",
            ].join(" ")}
            role="alert"
          >
            {alert.text}
          </div>
        )}

        <form onSubmit={submit} className="mt-4 space-y-4">
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-medium text-gray-600">Message</label>
            <textarea
              className="auth-input h-28"
              placeholder="Type your message here…"
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              required
            />
            <div className="text-xs text-gray-500">
              Tip: Highlight one relevant skill and availability.
            </div>
          </div>

          <div className="flex items-center justify-between">
            <button type="button" onClick={onClose} className="btn btn-outline-sm">Cancel</button>
            <button
              ref={lastRef}
              type="submit"
              className="btn btn-primary-sm"
              disabled={applyStatus === "loading"}
            >
              {applyStatus === "loading" ? "Applying…" : "Apply Now"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );

  return createPortal(Popup, document.body);
}