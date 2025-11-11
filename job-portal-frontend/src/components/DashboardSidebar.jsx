// src/components/DashboardSidebar.jsx

import React from "react";

import { NavLink } from "react-router-dom";

import { useSelector, useDispatch } from "react-redux";

import { logout } from "../features/auth/authSlice";

const MENU = {

  CANDIDATE: [

    { to: "/dashboard", label: "Overview", icon: "📊" },

    { to: "/candidate/applied", label: "Applied Jobs", icon: "🧾" },

    { to: "/jobs", label: "Browse Jobs", icon: "🔍" },

    { to: "/candidate/profile", label: "Profile", icon: "👤" },

  ],

  RECRUITER: [

    { to: "/dashboard", label: "Overview", icon: "📊" },

    { to: "/employer/jobs", label: "My Jobs", icon: "📋" },

    { to: "/employer/company", label: "Company", icon: "🏢" },

    { to: "/employer/jobs/new", label: "Create Job", icon: "➕" },

  ],

  ADMIN: [

    { to: "/dashboard", label: "Overview", icon: "📊" },

    { to: "/admin/users", label: "Users", icon: "👥" },

    { to: "/admin/companies", label: "Companies", icon: "🏢" },

    { to: "/admin/jobs", label: "Jobs", icon: "📋" },

    { to: "/admin/create-company", label: "Create Company", icon: "➕" },

  ],

};

export default function DashboardSidebar({ onClose }){

  const dispatch = useDispatch();

  const auth = useSelector(s => s.auth || {});

  const role = (auth.user?.role || "CANDIDATE").toString().toUpperCase();

  const items = MENU[role] || MENU.CANDIDATE;

  return (
<div className="bg-white rounded-lg p-4 shadow-sm border h-full">
<div className="mb-6">
<div className="text-xs text-gray-400 uppercase font-semibold mb-1">Dashboard</div>
<div className="font-medium text-gray-800">{auth.user?.fullName ?? "User"}</div>
<div className="text-xs text-gray-500">{role}</div>
</div>
<nav className="space-y-1">

        {items.map(it => (
<NavLink

            key={it.to}

            to={it.to}

            onClick={() => onClose && onClose()}

            className={({ isActive }) => `flex items-center gap-3 text-sm px-3 py-2 rounded-md ${isActive ? "bg-indigo-50 border-l-4 border-indigo-500 text-indigo-700" : "text-gray-600 hover:bg-gray-50"}`}
>
<span className="text-lg">{it.icon}</span>
<span>{it.label}</span>
</NavLink>

        ))}
</nav>
<div className="mt-6">
<button onClick={() => dispatch(logout())} className="w-full text-left px-3 py-2 rounded-md text-sm text-gray-600 hover:bg-gray-50">

          ↩️ Logout
</button>
</div>
</div>

  );

}

 