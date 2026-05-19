import axios from "axios";

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "/api"
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

export function money(value: number | string) {
  return Number(value).toLocaleString("zh-CN", { style: "currency", currency: "CNY" });
}

export function currentMonth() {
  return new Date().toISOString().slice(0, 7);
}

