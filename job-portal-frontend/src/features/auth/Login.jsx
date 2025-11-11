import React, { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { loginUser } from "./authSlice";
import { Link, useNavigate, useLocation } from "react-router-dom";

export default function Login() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const { loading, error } = useSelector((s) => s.auth || {});

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPwd, setShowPwd] = useState(false);
  const [remember, setRemember] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    try {
      const res = await dispatch(loginUser({ email, password }));
      if (res.meta?.requestStatus === "fulfilled") {
        const state = location.state || {};
        const intended = state.intended || null;
        const from = state.from || "/";
        if (intended && intended.action === "apply" && intended.jobId) {
          navigate(`/jobs/${intended.jobId}`, { state: { openApply: true } });
        } else if (state?.from) {
          navigate(from);
        } else {
          navigate("/");
        }
      }
    } catch (err) {
      console.error("Login error", err);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <div className="max-w-5xl w-full bg-white rounded-xl shadow-lg grid grid-cols-1 md:grid-cols-2 overflow-hidden">
        {/* LEFT: Login Form */}
        <div className="p-8 md:p-12 flex flex-col justify-center">
          {/* Logo */}
          <div className="mb-6 flex items-center gap-2">
            <img src="/logo.svg" alt="Logo" className="w-8 h-8" />
            <span className="text-xl font-semibold text-gray-800">Your Logo</span>
          </div>

          <h1 className="text-2xl font-bold text-gray-800 mb-2">Login</h1>
          <p className="text-sm text-gray-500 mb-6">
            Login to access your account
          </p>

          {error && (
            <div className="mb-4 text-sm text-red-600">
              {typeof error === "string" ? error : JSON.stringify(error)}
            </div>
          )}

          <form onSubmit={submit} className="space-y-4">
            {/* Email */}
            <div>
              <label className="text-sm text-gray-600 mb-1 block">Email</label>
              <input
                className="w-full border border-gray-300 rounded-lg px-4 py-2 text-sm focus:ring-2 focus:ring-indigo-500"
                type="email"
                placeholder="john.doe@gmail.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>

            {/* Password */}
            <div>
              <label className="text-sm text-gray-600 mb-1 block">Password</label>
              <div className="relative">
                <input
                  className="w-full border border-gray-300 rounded-lg px-4 py-2 text-sm pr-12 focus:ring-2 focus:ring-indigo-500"
                  type={showPwd ? "text" : "password"}
                  placeholder="********"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPwd((s) => !s)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 text-sm"
                >
                  {showPwd ? "Hide" : "Show"}
                </button>
              </div>
            </div>

            {/* Remember & Forgot */}
            <div className="flex items-center justify-between text-sm">
              <label className="flex items-center gap-2 text-gray-600">
                <input
                  type="checkbox"
                  checked={remember}
                  onChange={(e) => setRemember(e.target.checked)}
                />
                Remember me
              </label>
              <Link to="/forgot" className="text-indigo-600 hover:underline">
                Forgot Password?
              </Link>
            </div>

            {/* Submit */}
            <button
              type="submit"
              className="w-full bg-indigo-600 text-white rounded-lg py-2 font-medium hover:bg-indigo-700 transition"
              disabled={loading}
            >
              {loading ? "Signing in…" : "Login"}
            </button>
          </form>

          {/* Sign up link */}
          <div className="mt-4 text-sm text-gray-600 text-center">
            Don’t have an account?{" "}
            <Link to="/register" className="text-indigo-600 font-medium hover:underline">
              Sign up
            </Link>
          </div>

          {/* Social Login */}
          <div className="mt-6 text-center text-gray-400 text-sm">Or login with</div>
          <div className="mt-4 grid grid-cols-3 gap-3">
            <button className="border rounded-lg py-2 flex items-center justify-center hover:bg-gray-50">
              <img src="https://cdn.simpleicons.org/facebook/1877f2" alt="Facebook" className="w-5 h-5" />
            </button>
            <button className="border rounded-lg py-2 flex items-center justify-center hover:bg-gray-50">
              <img src="https://cdn.simpleicons.org/google/db4437" alt="Google" className="w-5 h-5" />
            </button>
            <button className="border rounded-lg py-2 flex items-center justify-center hover:bg-gray-50">
              <img src="https://cdn.simpleicons.org/apple/000000" alt="Apple" className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* RIGHT: Illustration */}
        <div className="hidden md:flex items-center justify-center bg-gray-50">
          <img
            src="https://images.unsplash.com/photo-1542744173-8e7e53415bb0?w=800&q=80&auto=format&fit=crop"
            alt="Login Illustration"
            className="max-h-[500px] object-contain"
          />
        </div>
      </div>
    </div>
  );
}