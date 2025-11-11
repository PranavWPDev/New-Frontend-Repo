import React from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { Provider } from "react-redux";
import store from "./app/store";
import "./index.css";

import Navbar from "./components/Navbar";
import Home from "./pages/Home";
import Login from "./features/auth/Login";
import Register from "./features/auth/Register";
import PrivateRoute from "./components/PrivateRoute";
import Dashboard from "./pages/Dashboard";
import JobsPage from "./pages/JobsPage";
import CompaniesPage from "./pages/CompaniesPage";
import JobDetail from "./features/jobs/JobDetail";

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <Provider store={store}>
      <BrowserRouter>
        <Navbar />
        <Routes>
          {/* Public Routes */}
          <Route path="/" element={<Home />} />
          <Route path="/jobs" element={<JobsPage />} />
          <Route path="/jobs/:id" element={<JobDetail />} />
          <Route path="/companies" element={<CompaniesPage />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />

          {/* Protected Dashboard Routes */}
          <Route element={<PrivateRoute allowedRoles={["CANDIDATE", "RECRUITER", "ADMIN"]} />}>
            <Route path="/dashboard" element={<Dashboard />} />
          </Route>

          {/* Optional role-specific aliases */}
          <Route element={<PrivateRoute allowedRoles={["CANDIDATE", "ADMIN"]} />}>
            <Route path="/candidate/dashboard" element={<Dashboard />} />
          </Route>
          <Route element={<PrivateRoute allowedRoles={["RECRUITER", "ADMIN"]} />}>
            <Route path="/employer/dashboard" element={<Dashboard />} />
          </Route>
          <Route element={<PrivateRoute allowedRoles={["ADMIN"]} />}>
            <Route path="/admin/dashboard" element={<Dashboard />} />
          </Route>

          {/* 404 Fallback */}
          <Route path="*" element={<div className="p-6 text-center text-gray-600">404 - Page Not Found</div>} />
        </Routes>
      </BrowserRouter>
    </Provider>
  </React.StrictMode>
);