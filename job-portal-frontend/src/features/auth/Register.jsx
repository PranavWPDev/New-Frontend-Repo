import React, { useState } from "react";

import { useDispatch, useSelector } from "react-redux";

import { registerUser } from "./authSlice";

import { Link, useNavigate } from "react-router-dom";

/**

 * Register page (Figma-like split layout)

 * Uses your index.css helper classes: role-toggle, role-pill--active, auth-card, auth-input, auth-single, auth-right, hero-content, auth-stat, btn-*

 */

export default function Register() {

    const dispatch = useDispatch();

    const navigate = useNavigate();

    const { loading, error } = useSelector((s) => s.auth || {});

    // form state

    const [role, setRole] = useState("CANDIDATE"); // "CANDIDATE" | "EMPLOYER"

    const [fullName, setFullName] = useState("");

    const [username, setUsername] = useState("");

    const [email, setEmail] = useState("");

    const [password, setPassword] = useState("");

    const [confirm, setConfirm] = useState("");

    const [agree, setAgree] = useState(false);

    const [showPwd, setShowPwd] = useState(false);

    const [localError, setLocalError] = useState(null);

    const submit = async (e) => {

        e.preventDefault();

        setLocalError(null);

        if (!agree) {

            setLocalError("Please accept Terms of Service.");

            return;

        }

        if (password !== confirm) {

            setLocalError("Passwords do not match.");

            return;

        }

        if (!fullName || !email || !password) {

            setLocalError("Please fill required fields.");

            return;

        }

        try {

            // backend register expects { fullName, email, password } (from your controllers)

            const payload = { fullName, email, password, role };

            const res = await dispatch(registerUser(payload)).unwrap();

            // on success, route to login

            navigate("/login");

        } catch (err) {

            // show backend error or fallback

            if (err?.message) setLocalError(err.message);

            else if (typeof err === "string") setLocalError(err);

            else setLocalError("Registration failed. Try again.");

        }

    };

    return (
        <div className="split-hero min-h-screen">

            {/* LEFT: form card */}
            <div className="flex items-start justify-center">
                <div className="auth-card">
                    <div className="mb-6 flex items-center gap-3">
                        <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-indigo-600 to-purple-600 text-white flex items-center justify-center font-bold">JP</div>
                        <div>
                            <h1 className="text-2xl font-semibold">Create account.</h1>
                            <p className="text-sm text-gray-500">Already have account? <Link to="/login" className="text-indigo-600 font-medium">Log In</Link></p>
                        </div>
                    </div>

                    {(localError || error) && (
                        <div className="mb-4 text-sm text-red-600" role="alert">

                            {localError ?? (typeof error === "string" ? error : JSON.stringify(error))}
                        </div>

                    )}

                    {/* role toggle */}
                    <div className="mb-4">
                        <div className="text-xs text-gray-500 mb-2">CREATE ACCOUNT AS</div>
                        <div className="role-toggle">
                            <button

                                type="button"

                                onClick={() => setRole("CANDIDATE")}

                                className={`role-pill ${role === "CANDIDATE" ? "role-pill--active" : "role-pill--inactive"}`}

                                aria-pressed={role === "CANDIDATE"}
                            >
                                <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4 opacity-90" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M5.121 17.804A6 6 0 0112 15a6 6 0 016.879 2.804M15 10a3 3 0 11-6 0 3 3 0 016 0z" /></svg>
                                <span>Candidate</span>
                            </button>
                            <button

                                type="button"

                                onClick={() => setRole("EMPLOYER")}

                                className={`role-pill ${role === "EMPLOYER" ? "role-pill--active" : "role-pill--inactive"}`}

                                aria-pressed={role === "EMPLOYER"}
                            >
                                <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4 opacity-90" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M3 7h18M5 7v10a2 2 0 002 2h10a2 2 0 002-2V7M9 7V5a3 3 0 016 0v2" /></svg>
                                <span>Employers</span>
                            </button>
                        </div>
                    </div>

                    {/* form */}
                    <form onSubmit={submit} className="space-y-4" aria-describedby="register-help">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <input

                                className="auth-input"

                                placeholder="Full Name"

                                value={fullName}

                                onChange={(e) => setFullName(e.target.value)}

                                required

                            />
                            <input

                                className="auth-input"

                                placeholder="Username (optional)"

                                value={username}

                                onChange={(e) => setUsername(e.target.value)}

                            />
                        </div>
                        <div>
                            <input

                                className="auth-single"

                                placeholder="Email address"

                                type="email"

                                value={email}

                                onChange={(e) => setEmail(e.target.value)}

                                required

                                autoComplete="email"

                            />
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="relative">
                                <input

                                    className="auth-input pr-12"

                                    placeholder="Password"

                                    type={showPwd ? "text" : "password"}

                                    value={password}

                                    onChange={(e) => setPassword(e.target.value)}

                                    required

                                    autoComplete="new-password"

                                />
                                <button

                                    type="button"

                                    onClick={() => setShowPwd((s) => !s)}

                                    className="absolute right-3 top-1/2 -translate-y-1/2 text-sm text-gray-500"

                                    aria-label={showPwd ? "Hide password" : "Show password"}
                                >

                                    {showPwd ? "Hide" : "Show"}
                                </button>
                            </div>
                            <div className="relative">
                                <input

                                    className="auth-input pr-12"

                                    placeholder="Confirm Password"

                                    type={showPwd ? "text" : "password"}

                                    value={confirm}

                                    onChange={(e) => setConfirm(e.target.value)}

                                    required

                                />
                            </div>
                        </div>
                        <label className="flex items-center gap-3 text-sm text-gray-600">
                            <input type="checkbox" checked={agree} onChange={(e) => setAgree(e.target.checked)} />
                            <span>I've read and agree with your <a href="/terms" className="text-indigo-600 font-medium">Terms of Services</a></span>
                        </label>
                        <button

                            type="submit"

                            className="btn btn-primary btn-lg btn-block btn-arrow"

                            disabled={loading}

                            aria-busy={loading}
                        >

                            {loading ? "Creating account…" : "Create Account"}
                            <span className="arrow" aria-hidden>→</span>
                        </button>
                    </form>
                    <div className="mt-6 text-sm text-gray-400 text-center">OR</div>
                    <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-3">
                        <button className="btn border border-gray-200 rounded-md py-2 flex items-center justify-center gap-3">
                            <img src="https://cdn.simpleicons.org/facebook/1877f2" alt="facebook" className="w-5 h-5" />
                            <span>Sign up with Facebook</span>
                        </button>
                        <button className="btn border border-gray-200 rounded-md py-2 flex items-center justify-center gap-3">
                            <img src="https://cdn.simpleicons.org/google/db4437" alt="google" className="w-5 h-5" />
                            <span>Sign up with Google</span>
                        </button>
                    </div>
                </div>
            </div>

            {/* RIGHT: background image + counters */}
            <div

                className="auth-right"

                style={{

                    backgroundImage:

                        "url('https://images.unsplash.com/photo-1542744173-8e7e53415bb0?w=1600&q=80&auto=format&fit=crop')",

                }}

                aria-hidden
            >
                <div className="hero-content">
                    <h2 className="hero-title">Over 1,75,324 candidates waiting for good employees.</h2>
                    <p className="hero-sub">Create profile, upload resume, post jobs and connect with top companies.</p>
                    <div className="mt-6 flex gap-4">
                        <div className="auth-stat">
                            <div className="text-xl font-semibold">1,75,324</div>
                            <div className="text-xs text-white/80">Live Job</div>
                        </div>
                        <div className="auth-stat">
                            <div className="text-xl font-semibold">97,354</div>
                            <div className="text-xs text-white/80">Companies</div>
                        </div>
                        <div className="auth-stat">
                            <div className="text-xl font-semibold">7,532</div>
                            <div className="text-xs text-white/80">New Jobs</div>
                        </div>
                    </div>
                </div>
            </div>
        </div>

    );

}
