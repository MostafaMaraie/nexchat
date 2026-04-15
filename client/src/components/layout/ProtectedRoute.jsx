import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../../context/AuthContext.jsx";

/**
 * ProtectedRoute — wraps any route that requires authentication.
 *
 * While the session check is in-flight (isLoading), render nothing so
 * we don't flash the login page for already-authenticated users on refresh.
 * Once loading is done, redirect to /login if there's no user, else render
 * the child routes via <Outlet />.
 */
const ProtectedRoute = () => {
    const { authUser, isLoading } = useAuth();

    if (isLoading) {
        return (
            <div className="flex items-center justify-center min-h-screen bg-gray-950">
                <div className="w-10 h-10 border-4 border-blue-500 border-t-transparent rounded-full animate-spin" />
            </div>
        );
    }

    return authUser ? <Outlet /> : <Navigate to="/login" replace />;
};

export default ProtectedRoute;
