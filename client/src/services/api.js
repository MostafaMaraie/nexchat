import axios from "axios";

/**
 * Shared Axios instance used by every service in the app.
 *
 * - baseURL pulls from the Vite env variable (falls back to localhost for safety)
 * - withCredentials: true is REQUIRED for the httpOnly JWT cookie to be sent
 *   automatically with every request. Without this, auth breaks silently.
 */
const api = axios.create({
    baseURL: import.meta.env.VITE_API_URL || "/api",
    withCredentials: true,
});

/**
 * Response interceptor — handles token expiry globally.
 * When any request gets a 401 back, we clear the local auth state
 * by dispatching a custom event that AuthContext listens to.
 * This avoids circular imports between api.js and AuthContext.
 */
api.interceptors.response.use(
    (response) => response,
    (error) => {
        if (error.response?.status === 401) {
            // Notify the app that the session has expired
            window.dispatchEvent(new CustomEvent("auth:expired"));
        }
        return Promise.reject(error);
    }
);

export default api;
