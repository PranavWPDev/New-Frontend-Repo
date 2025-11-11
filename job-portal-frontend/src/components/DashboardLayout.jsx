// src/components/DashboardLayout.jsx

import React, { useState } from "react";

import DashboardSidebar from "./DashboardSidebar";

/**

 * DashboardLayout - grid with left sidebar, main content, right quick column.

 */

export default function DashboardLayout({ children }) {

  const [mobileOpen, setMobileOpen] = useState(false);

  return (
<div className="min-h-screen bg-slate-50">
<div className="max-w-[1200px] mx-auto px-4 py-8">
<div className="flex gap-6">
<aside className="hidden lg:block w-64">
<DashboardSidebar />
</aside>
<div className="flex-1">

            {children}
</div>
<aside className="hidden xl:block w-80">
<div className="sticky top-20 space-y-4">
<div className="bg-white rounded-lg p-4 shadow-sm border">
<div className="text-sm text-gray-500">Quick Actions</div>
<div className="mt-3 flex flex-col gap-2">
<button className="btn-primary-sm">Post a job</button>
<button className="btn-outline-sm">Invite team</button>
</div>
</div>
</div>
</aside>
</div>
</div>

      {/* Mobile drawer placeholder (optional) */}
</div>

  );

}
 