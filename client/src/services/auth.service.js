import api from "./api.js";

/**
 * Auth service — thin wrappers around the /auth API endpoints.
 * Controllers should never call `api` directly; they use these service
 * functions so the endpoint paths are defined in exactly one place.
 */

export const registerUser = (data) => api.post("/auth/register", data);

export const loginUser = (data) => api.post("/auth/login", data);

export const logoutUser = () => api.post("/auth/logout");

export const fetchCurrentUser = () => api.get("/auth/me");
