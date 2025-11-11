// src/components/Navbar.jsx

import React, { useEffect, useState } from "react";

import { Link, NavLink, useNavigate } from "react-router-dom";

import { useSelector, useDispatch } from "react-redux";

import { logout, setUser } from "../features/auth/authSlice";

import api from "../api/axiosInstance";

/**

 * Navbar:

 * - shows Login/Contact when logged out

 * - shows Dashboard + user dropdown when logged in

 * - attempts lightweight profile discovery when token exists but auth.user is null

 *   (so navbar updates immediately after login)

 */

export default function Navbar() {

    const navigate = useNavigate();

    const dispatch = useDispatch();

    const { token, user } = useSelector((s) => s.auth || {});

    const storedToken = token || localStorage.getItem("token");

    const [mobileOpen, setMobileOpen] = useState(false);

    const [scrolled, setScrolled] = useState(false);

    const [discovering, setDiscovering] = useState(false);

    useEffect(() => {

        const onScroll = () => setScrolled(window.scrollY > 8);

        window.addEventListener("scroll", onScroll);

        return () => window.removeEventListener("scroll", onScroll);

    }, []);

    // Small helper same-style as PrivateRoute unwrap (tolerant)

    const unwrap = (res) => {

        if (!res) return null;

        if (res && typeof res === "object" && "data" in res && "raw" in res) return res.data;

        if (res && typeof res === "object" && "data" in res) {

            const d = res.data;

            if (d && typeof d === "object" && "status" in d && "data" in d) return d.data;

            return d;

        }

        return res;

    };

    // Try to discover lightweight profile so navbar shows name/role immediately after login

    useEffect(() => {

        if (!storedToken) return;

        if (user) return; // already present

        let mounted = true;

        setDiscovering(true);

        (async () => {

            try {

                // Try admin ping

                try {

                    const rAdmin = await api.get("/admin/ping").catch(() => null);

                    const adminBody = unwrap(rAdmin);

                    if (rAdmin && mounted && adminBody) {

                        dispatch(

                            setUser({

                                fullName: adminBody.user ?? "Admin",

                                email: adminBody.user ?? null,

                                role: "ADMIN",

                            })

                        );

                        return;

                    }

                } catch (e) { }

                // Try recruiter

                try {

                    const rRec = await api.get("/employer/jobs").catch(() => null);

                    const recBody = unwrap(rRec);

                    if (rRec && mounted && (Array.isArray(recBody) || (recBody && typeof recBody.length === "number"))) {

                        dispatch(

                            setUser({

                                fullName: "Recruiter",

                                email: null,

                                role: "RECRUITER",

                            })

                        );

                        return;

                    }

                } catch (e) { }

                // Candidate

                try {

                    const rCand = await api.get("/candidate/profile").catch(() => null);

                    const candBody = unwrap(rCand);

                    if (rCand && mounted && candBody) {

                        dispatch(

                            setUser({

                                fullName: candBody.fullName ?? candBody.name ?? candBody.email ?? "Candidate",

                                email: candBody.email ?? null,

                                role: "CANDIDATE",

                                profile: candBody,

                            })

                        );

                        return;

                    }

                } catch (e) { }

                // nothing found (leave as-is)

            } catch (err) {

                console.warn("Navbar profile discovery:", err);

            } finally {

                if (mounted) setDiscovering(false);

            }

        })();

        return () => {

            mounted = false;

        };

    }, [storedToken, user, dispatch]);

    const handleLogout = () => {

        dispatch(logout());

        // logout thunk already tries to redirect; ensure navigate

        navigate("/login");

    };

    const mainLinks = [

        { to: "/", label: "Home" },

        { to: "/jobs", label: "Find Jobs" },

        { to: "/companies", label: "Employers" },

        { to: "/about", label: "About" },

    ];

    const dashboardPath = "/dashboard"; // single role-aware dashboard

    return (
        <header

            className={`sticky top-0 z-50 border-b ${scrolled ? "bg-white/95 backdrop-blur shadow-sm" : "bg-white/90 backdrop-blur"

                } transition-all`}
        >
            <div className="max-w-7xl mx-auto px-4">
                <div className="flex items-center justify-between h-16">

                    {/* Brand */}
                    <Link to="/" className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-indigo-600 to-purple-600 text-white flex items-center justify-center font-bold">

                            AA
                        </div>
                        <span className="text-lg font-semibold text-gray-800">AlwaysApply</span>
                    </Link>

                    {/* Desktop nav */}
                    <nav className="hidden md:flex items-center gap-6">

                        {mainLinks.map((l) => (
                            <NavLink

                                key={l.to}

                                to={l.to}

                                className={({ isActive }) =>

                                    `text-sm transition ${isActive ? "text-indigo-600 font-medium" : "text-gray-600 hover:text-indigo-600"}`

                                }
                            >

                                {l.label}
                            </NavLink>

                        ))}
                    </nav>

                    {/* Actions */}
                    <div className="hidden md:flex items-center gap-3">

                        {!storedToken ? (
                            <>
                                <Link

                                    to="/contact"

                                    className="px-4 py-2 rounded-md text-sm border border-gray-200 text-gray-700 hover:bg-gray-50"
                                >

                                    Contact
                                </Link>
                                <Link

                                    to="/login"

                                    className="px-4 py-2 rounded-md bg-indigo-600 text-white text-sm hover:opacity-95"
                                >

                                    Login
                                </Link>
                            </>

                        ) : (
                            <>
                                <Link to={dashboardPath} className="px-4 py-2 rounded-md bg-indigo-600 text-white text-sm">

                                    Dashboard
                                </Link>

                                {/* user dropdown (simple) */}
                                <div className="relative">
                                    <button

                                        onClick={() => navigate("/dashboard")}

                                        className="ml-2 flex items-center gap-3 rounded-md px-3 py-2 border border-gray-100 bg-white"
                                    >
                                        <div className="w-8 h-8 rounded-full bg-indigo-600 grid place-items-center text-white font-semibold">

                                            {user?.fullName ? user.fullName.slice(0, 1).toUpperCase() : "U"}
                                        </div>
                                        <div className="hidden sm:flex flex-col text-left">
                                            <span className="text-sm font-medium">{user?.fullName ?? "User"}</span>
                                            <span className="text-xs text-gray-400">{user?.role ?? ""}</span>
                                        </div>
                                    </button>
                                </div>
                                <button

                                    onClick={handleLogout}

                                    className="px-3 py-2 rounded-md text-sm border border-gray-200 hover:bg-gray-50 text-gray-700"
                                >

                                    Logout
                                </button>
                            </>

                        )}
                    </div>

                    {/* Mobile toggle */}
                    <div className="md:hidden">
                        <button

                            onClick={() => setMobileOpen((s) => !s)}

                            className="p-2 rounded-md hover:bg-gray-100 inline-flex items-center"

                            aria-label="Toggle navigation"
                        >
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-gray-700" fill="none" viewBox="0 0 24 24" stroke="currentColor">

                                {mobileOpen ? (
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />

                                ) : (
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />

                                )}
                            </svg>
                        </button>
                    </div>
                </div>
            </div>

            {/* Mobile menu */}

            {mobileOpen && (
                <div className="md:hidden bg-white border-t border-gray-100 shadow-sm">
                    <nav className="px-4 py-4 space-y-2">

                        {mainLinks.map((l) => (
                            <Link

                                key={l.to}

                                to={l.to}

                                onClick={() => setMobileOpen(false)}

                                className="block py-2 text-gray-700 hover:text-indigo-600"
                            >

                                {l.label}
                            </Link>

                        ))}
                        <div className="pt-3 border-t mt-3">

                            {!storedToken ? (
                                <div className="flex flex-col gap-2">
                                    <Link to="/contact" onClick={() => setMobileOpen(false)} className="px-4 py-2 rounded-md text-sm border border-gray-200 text-gray-700 hover:bg-gray-50">

                                        Contact
                                    </Link>
                                    <Link to="/login" onClick={() => setMobileOpen(false)} className="px-4 py-2 rounded-md bg-indigo-600 text-white text-sm text-center">

                                        Login
                                    </Link>
                                </div>

                            ) : (
                                <div className="flex flex-col gap-2">
                                    <Link to={dashboardPath} onClick={() => setMobileOpen(false)} className="px-4 py-2 rounded-md bg-indigo-600 text-white text-sm text-center">

                                        Dashboard
                                    </Link>
                                    <button

                                        onClick={() => { handleLogout(); setMobileOpen(false); }}

                                        className="px-4 py-2 rounded-md text-sm border border-gray-200 hover:bg-gray-50 text-gray-700 text-left"
                                    >

                                        Logout
                                    </button>
                                </div>

                            )}
                        </div>
                    </nav>
                </div>

            )}
        </header>

    );

}
