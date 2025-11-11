// src/components/PrivateRoute.jsx

import React, { useEffect, useRef, useState } from "react";

import { Navigate, Outlet, useLocation } from "react-router-dom";

import { useSelector, useDispatch } from "react-redux";

import api from "../api/axiosInstance";

import { setUser } from "../features/auth/authSlice";

/**

 * PrivateRoute (role-aware)

 *

 * Behaviour:

 *  - Redirects to /login when no token present.

 *  - If token exists but auth.user is null, tries to discover user by calling endpoints in this order:

 *      1) GET /admin/ping      -> ADMIN (highest privilege)

 *      2) GET /employer/jobs   -> RECRUITER (if request succeeds)

 *      3) GET /candidate/profile -> CANDIDATE (profile DTO expected)

 *  - Uses token from redux OR localStorage so discovery runs immediately after login.

 *  - Accepts allowedRoles prop (array) and checks case-insensitively.

 */

export default function PrivateRoute({ allowedRoles = null, children = null }) {

    const dispatch = useDispatch();

    const location = useLocation();

    // token might be set in redux slice or persisted in localStorage

    const auth = useSelector((s) => s.auth || {});

    const tokenFromState = auth.token || null;

    const tokenFromStorage = typeof window !== "undefined" ? localStorage.getItem("token") : null;

    const token = tokenFromState || tokenFromStorage;

    const user = auth.user || null;

    const [loading, setLoading] = useState(false);

    const [fetchErr, setFetchErr] = useState(null);

    // Prevent multiple concurrent discovery runs for same token

    const discoveryRunRef = useRef({ token: null, running: false });

    // Helper: normalize different axios/api response shapes

    const unwrap = (res) => {

        if (!res) return null;

        // Our axios interceptor sometimes returns { data, meta, raw }

        if (typeof res === "object" && "data" in res && "raw" in res) {

            return res.data;

        }

        // Axios full response { data: ... }

        if (res.data && typeof res.data === "object") {

            // If API wraps responses { status, data, message }

            if ("status" in res.data && "data" in res.data) return res.data.data;

            return res.data;

        }

        return res;

    };

    useEffect(() => {

        // nothing to do if no token or we already have user

        if (!token || user) return;

        // if we've already run discovery for this token, skip

        if (discoveryRunRef.current.token === token && discoveryRunRef.current.running === false) {

            // discovery already completed earlier

            return;

        }

        // prevent concurrent runs

        if (discoveryRunRef.current.running) return;

        discoveryRunRef.current.running = true;

        discoveryRunRef.current.token = token;

        setLoading(true);

        setFetchErr(null);

        let mounted = true;

        (async () => {

            try {

                // 1) Try admin ping FIRST (highest privilege)

                try {

                    const adminResp = await api.get("/admin/ping").catch(() => null);

                    const adminBody = unwrap(adminResp);

                    if (mounted && adminResp && adminBody) {

                        dispatch(

                            setUser({

                                fullName: adminBody.user || adminBody.email || "Admin",

                                email: adminBody.user || adminBody.email || null,

                                role: "ADMIN",

                            })

                        );

                        discoveryRunRef.current.running = false;

                        setLoading(false);

                        return;

                    }

                } catch (e) {

                    // ignore and continue

                    console.debug("admin ping failed:", e?.message || e);

                }

                // 2) Try recruiter route (GET /employer/jobs)

                try {

                    const recResp = await api.get("/employer/jobs").catch(() => null);

                    const recBody = unwrap(recResp);

                    // If request succeeded and returned an array or paged list -> recruiter

                    const recIsOk =

                        recResp &&

                        (Array.isArray(recBody) ||

                            (recBody && typeof recBody === "object" && (Array.isArray(recBody.items) || Array.isArray(recBody.data))));

                    if (mounted && recIsOk) {

                        dispatch(

                            setUser({

                                fullName: "Recruiter",

                                email: null,

                                role: "RECRUITER",

                            })

                        );

                        discoveryRunRef.current.running = false;

                        setLoading(false);

                        return;

                    }

                } catch (e) {

                    console.debug("recruiter check failed:", e?.message || e);

                }

                // 3) Try candidate profile last

                try {

                    const candResp = await api.get("/candidate/profile").catch(() => null);

                    const candBody = unwrap(candResp);

                    if (mounted && candResp && candBody) {

                        dispatch(

                            setUser({

                                fullName: candBody.name || candBody.fullName || candBody.email || "Candidate",

                                email: candBody.email || null,

                                role: "CANDIDATE",

                                profile: candBody,

                            })

                        );

                        discoveryRunRef.current.running = false;

                        setLoading(false);

                        return;

                    }

                } catch (e) {

                    console.debug("candidate profile failed:", e?.message || e);

                }

                // nothing matched

                if (mounted) {

                    setFetchErr("Unable to determine user profile. Token may be invalid or expired.");

                }

            } catch (err) {

                if (mounted) setFetchErr(err?.message || "Profile discovery failed");

            } finally {

                if (mounted) setLoading(false);

                discoveryRunRef.current.running = false;

            }

        })();

        return () => {

            mounted = false;

        };

    }, [token, user, dispatch]);

    // If no token -> redirect to login and preserve current location

    if (!token) {

        return <Navigate to="/login" state={{ from: location }} replace />;

    }

    // Still discovering profile

    if (!user && loading) {

        return (
            <div className="min-h-[40vh] flex items-center justify-center">
                <div className="text-center">
                    <div className="animate-pulse mb-2 text-gray-600">Loading profile…</div>
                </div>
            </div>

        );

    }

    // Discovery failed and no user => show friendly prompt

    if (!user && fetchErr) {

        return (
            <div className="max-w-xl mx-auto p-6 mt-10 border rounded bg-white shadow-sm">
                <h3 className="text-lg font-semibold mb-2">Unable to load your profile</h3>
                <p className="text-sm text-gray-600 mb-4">{fetchErr}</p>
                <div className="flex gap-3">
                    <button

                        onClick={() => window.location.reload()}

                        className="px-4 py-2 rounded bg-indigo-600 text-white"
                    >

                        Try again
                    </button>
                    <button

                        onClick={() => {

                            localStorage.removeItem("token");

                            localStorage.removeItem("refreshToken");

                            window.location.href = "/login";

                        }}

                        className="px-4 py-2 rounded border"
                    >

                        Sign out
                    </button>
                </div>
            </div>

        );

    }

    // If allowedRoles provided — check case-insensitively

    if (allowedRoles && user) {

        const actual = (user.role || "").toString().trim().toUpperCase();

        const allowed = Array.isArray(allowedRoles)

            ? allowedRoles.map((r) => (r || "").toString().trim().toUpperCase())

            : [(allowedRoles || "").toString().trim().toUpperCase()];

        if (!allowed.includes(actual)) {

            return (
                <div className="min-h-[50vh] flex items-center justify-center">
                    <div className="text-center p-6 bg-white border rounded shadow-sm">
                        <h3 className="text-xl font-semibold mb-2">Access denied</h3>
                        <p className="text-sm text-gray-600 mb-4">You do not have permission to view this page.</p>
                    </div>
                </div>

            );

        }

    }

    // all good — render nested routes (Outlet) or children

    return children ? children : <Outlet />;

}
