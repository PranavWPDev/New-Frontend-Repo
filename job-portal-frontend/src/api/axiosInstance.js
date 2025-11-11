// src/api/axiosInstance.js

import axios from "axios";

import store from "../app/store"; // adjust if your store is elsewhere

import { refreshAuthToken } from "./authApi"; // keep if you have authApi

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:8082";

const api = axios.create({

  baseURL: API_BASE_URL,

  withCredentials: true,

  headers: {

    "Content-Type": "application/json",

    Accept: "application/json",

  },

});



// Request interceptor - attach JWT

api.interceptors.request.use(

  (config) => {

    try {

      const state = store.getState?.() ?? store.getState(); // defensive

      const token = state?.auth?.token || localStorage.getItem("token");

      if (token) config.headers.Authorization = `Bearer ${token}`;

      if (import.meta.env.MODE === "development") {

        console.log("%c[API →]", "color:#7c3aed;font-weight:bold", config.method?.toUpperCase(), config.baseURL + config.url, token ? "✅ AUTH" : "🚫 NO AUTH");

      }

    } catch (err) {

      console.error("Axios request interceptor error:", err);

    }

    return config;

  },

  (error) => Promise.reject(error)

);

// Response interceptor - normalize backend wrapper

api.interceptors.response.use(

  (response) => {

    // Backend often returns { status, data, message, meta }

    if (response?.data && typeof response.data === "object") {

      // Return payload directly (if backend wraps inside .data)

      if ("data" in response.data) return response.data.data;

      return response.data;

    }

    return response;

  },

  async (error) => {

    if (error?.response) {

      const original = error.config;

      const status = error.response.status;

      // Try refresh once on 401

      if (status === 401 && !original._retry) {

        original._retry = true;

        try {

          const refreshToken = localStorage.getItem("refreshToken");

          if (refreshToken) {

            const r = await refreshAuthToken(refreshToken);

            const newToken = r?.token || r?.accessToken;

            if (newToken) {

              localStorage.setItem("token", newToken);

              original.headers.Authorization = `Bearer ${newToken}`;

              return api(original); // retry

            }

          }

        } catch (e) {

          console.warn("Token refresh failed:", e);

          localStorage.removeItem("token");

          localStorage.removeItem("refreshToken");

          // redirect to login for safety

          window.location.href = "/login";

          throw { status: 401, message: "Session expired" };

        }

      }

      // Throw normalized error

      const payload = error.response.data;

      const msg = payload?.message || payload?.error || "Request failed";

      throw { status, message: msg, details: payload };

    }

    // network/other error

    throw error;

  }

);

export default api;
