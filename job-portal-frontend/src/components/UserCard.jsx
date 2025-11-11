// src/components/UserCard.jsx
import React, { useMemo } from "react";

/**
 * UserCard - visually consistent with JobCard
 *
 * Props:
 *  - user: { id, fullName, name, email, role, status, createdAt, lastLoginAt, avatarUrl }
 *  - onView?: (user) => void
 *  - onEdit?: (user) => void
 *  - onToggleActive?: (user) => void
 */
export default function UserCard({ user = {}, onView, onEdit, onToggleActive }) {
  const id = user.id ?? user.userId ?? user._id;
  const title = user.fullName ?? user.name ?? user.email ?? "User";
  const companyLike = user.email ?? "—"; // second line under title, like companyName in JobCard
  const role = (user.role ?? "USER").toString().trim().toUpperCase();
  const status = (user.status ?? "ACTIVE").toString().trim().toUpperCase();
  const createdAt = user.createdAt ? new Date(user.createdAt).toLocaleDateString() : "—";
  const lastLogin = user.lastLoginAt ? new Date(user.lastLoginAt).toLocaleString() : "—";

  // keep the same gradient avatar logic as JobCard (stable modulo 6)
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

  const initial = (title || "U").slice(0, 2).toUpperCase();

  const statusColor =
    status === "ACTIVE" ? "#10b981" : status === "INACTIVE" ? "#6b7280" : "#6366f1";

  return (
    <article className="bg-white rounded-2xl shadow-md p-4 md:p-5 flex flex-col gap-4">
      <div className="flex items-start gap-4">
        {/* Avatar (uses same gradient bubble style as JobCard) */}
        {user.avatarUrl ? (
          <img
            src={user.avatarUrl}
            alt={`${title} avatar`}
            className="w-16 h-16 rounded-xl object-cover border border-gray-100"
            loading="lazy"
          />
        ) : (
          <div
            className={`w-16 h-16 rounded-xl flex items-center justify-center bg-gradient-to-tr ${gradientBg} text-white font-bold text-lg`}
          >
            {initial}
          </div>
        )}

        <div className="flex-1">
          <div className="flex items-start justify-between gap-2">
            <div>
              <h4 className="text-md font-semibold text-gray-800">{title}</h4>
              <div className="text-sm text-gray-500 mt-1">{companyLike}</div>
            </div>
            <div className="text-right">
              <div
                className="text-xs rounded-full px-2 py-1 font-medium text-white"
                style={{ background: statusColor }}
              >
                {status}
              </div>
            </div>
          </div>

          {/* Meta row — mirrors JobCard's location/salary row */}
          <div className="mt-3 flex items-center gap-4 text-sm text-gray-600">
            <div className="flex items-center gap-2">
              {/* Role */}
              <span role="img" aria-label="Role">👤</span>
              <span>{role}</span>
            </div>
            <div className="flex items-center gap-2">
              {/* Last Login */}
              <span role="img" aria-label="Last login">⏰</span>
              <span>{lastLogin !== "—" ? `Last login: ${lastLogin}` : "Last login: —"}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Footer — mirrors JobCard's "View details" & "Apply Now" layout */}
      <div className="flex items-center justify-between gap-3">
        <div className="text-xs text-gray-400">Joined: {createdAt}</div>
        <div className="flex items-center gap-3">
          <button
            type="button"
            className="btn btn-outline-sm"
            onClick={() => onView?.(user)}
          >
            View
          </button>
          <button
            type="button"
            className="btn btn-outline-sm"
            onClick={() => onEdit?.(user)}
          >
            Edit
          </button>
          <button
            type="button"
            className="btn btn-primary-sm"
            onClick={() => onToggleActive?.(user)}
          >
            {status === "ACTIVE" ? "Deactivate" : "Activate"}
          </button>
        </div>
      </div>
    </article>
  );
}
