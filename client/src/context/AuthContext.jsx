import { createContext, useContext, useEffect, useState, useCallback } from "react";
import {
    fetchCurrentUser,
    loginUser,
    logoutUser,
    registerUser,
} from "../services/auth.service.js";

const AuthContext = createContext(null);

/**
 * AuthProvider wraps the entire app and exposes:
 *   - authUser   : the currently logged-in user object (or null)
 *   - isLoading  : true while the initial session check is in-flight
 *   - register() : create an account and populate authUser
 *   - login()    : authenticate and populate authUser
 *   - logout()   : clear the cookie and null out authUser
 *
 * On mount it calls /auth/me to rehydrate the session from the httpOnly cookie.
 * This means a page refresh keeps the user logged in automatically.
 */
export const AuthProvider = ({ children }) => {
    const [authUser, setAuthUser] = useState(null);
    const [isLoading, setIsLoading] = useState(true); // true until session check completes

    // ── Rehydrate session on app load ─────────────────────────────────────────
    useEffect(() => {
        const checkSession = async () => {
            try {
                const { data } = await fetchCurrentUser();
                setAuthUser(data.data);
            } catch {
                setAuthUser(null); // No valid session — user needs to log in
            } finally {
                setIsLoading(false);
            }
        };

        checkSession();
    }, []);

    // ── Handle token expiry events from the Axios interceptor ─────────────────
    useEffect(() => {
        const handleExpiry = () => setAuthUser(null);
        window.addEventListener("auth:expired", handleExpiry);
        return () => window.removeEventListener("auth:expired", handleExpiry);
    }, []);

    // ── Auth actions ──────────────────────────────────────────────────────────
    const register = useCallback(async (formData) => {
        const { data } = await registerUser(formData);
        setAuthUser(data.data);
        return data;
    }, []);

    const login = useCallback(async (formData) => {
        const { data } = await loginUser(formData);
        setAuthUser(data.data);
        return data;
    }, []);

    const logout = useCallback(async () => {
        await logoutUser();
        setAuthUser(null);
    }, []);

    return (
        <AuthContext.Provider value={{ authUser, isLoading, register, login, logout }}>
            {children}
        </AuthContext.Provider>
    );
};

/**
 * useAuth — convenience hook.
 * Throws if used outside of <AuthProvider> so errors are caught early in dev.
 */
// eslint-disable-next-line react-refresh/only-export-components
export const useAuth = () => {
    const ctx = useContext(AuthContext);
    if (!ctx) throw new Error("useAuth must be used within an <AuthProvider>");
    return ctx;
};
