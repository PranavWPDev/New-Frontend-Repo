// src/api/authApi.js

import api from "./axiosInstance";

// =====================

// 🔐 AUTH ENDPOINTS

// =====================

// Register new user

export const registerUser = async (payload) => {

  const res = await api.post("/auth/register", payload);

  return res.data; // Unwrapped data from ApiResponse

};

// Login user

export const loginUser = async (payload) => {

  const res = await api.post("/auth/login", payload);

  if (res.data?.token) {

    localStorage.setItem("token", res.data.token);

    localStorage.setItem("refreshToken", res.data.refreshToken);

  }

  return res.data;

};

// Refresh token (auto-called by axios)

export const refreshAuthToken = async (refreshToken) => {

  const res = await api.post("/auth/refresh", { refreshToken });

  if (res.data?.token) {

    localStorage.setItem("token", res.data.token);

  }

  return res.data;

};

// Logout helper

export const logoutUser = () => {

  localStorage.removeItem("token");

  localStorage.removeItem("refreshToken");

  window.location.href = "/login";

};
 