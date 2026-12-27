import axios from "axios";

const LOCAL_ADDRESS = /^(https?:\/\/)?(localhost|127\.0\.0\.1)(:\d+)?(\/|$)/i;

// A localhost API only makes sense when the page is local too. On a deployed site
// it would point at each visitor's own computer, so use the same-origin /api instead.
// Check the page address, not import.meta.env.DEV: that is also true in a deployed
// build when the host sets NODE_ENV=development.
const envApiUrl = import.meta.env.VITE_API_URL?.trim();
const isLocalPage = LOCAL_ADDRESS.test(window.location.host);
const localApiUrl = envApiUrl || (import.meta.env.DEV ? "http://localhost:3000" : undefined);
const deployedApiUrl = LOCAL_ADDRESS.test(envApiUrl || "") ? undefined : envApiUrl || undefined;

export const api = axios.create({
  baseURL: isLocalPage ? localApiUrl : deployedApiUrl,
  withCredentials: true,
});
