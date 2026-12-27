import axios from "axios";

const LOCAL_ADDRESS = /^(https?:\/\/)?(localhost|127\.0\.0\.1)(:\d+)?(\/|$)/i;

// A localhost API only makes sense when the page is local too. On a deployed site
// it would point at each visitor's own computer, so use the same-origin /api instead.
const envApiUrl = import.meta.env.VITE_API_URL?.trim();
const configuredApiUrl = LOCAL_ADDRESS.test(envApiUrl || "") && !LOCAL_ADDRESS.test(window.location.host)
  ? undefined
  : envApiUrl;

export const api = axios.create({
  baseURL: configuredApiUrl || (import.meta.env.DEV ? "http://localhost:3000" : undefined),
  withCredentials: true,
});
