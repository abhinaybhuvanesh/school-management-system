import axios from "axios";

export const TOKEN_KEY = "school_management_token";
export const USER_KEY = "school_management_user";

export const api = axios.create({
  // Change VITE_API_URL in frontend/.env whenever the Cloudflare tunnel URL changes.
  baseURL: import.meta.env.VITE_API_URL || "http://localhost:5001/api/v1",
  headers: { "Content-Type": "application/json" },
});

api.interceptors.request.use((config) => {
  const token = sessionStorage.getItem(TOKEN_KEY);

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
});
