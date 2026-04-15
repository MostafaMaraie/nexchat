import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider, useAuth } from "./context/AuthContext.jsx";
import { SocketProvider } from "./context/SocketContext.jsx";
import ProtectedRoute from "./components/layout/ProtectedRoute.jsx";
import NotFoundPage from "./pages/NotFoundPage.jsx";
import LoginPage from "./pages/LoginPage.jsx";
import RegisterPage from "./pages/RegisterPage.jsx";
import ChatPage from "./pages/ChatPage.jsx";
import InvitePage from "./pages/InvitePage.jsx";

/**
 * GuestRoute — redirects already-authenticated users away from login/register.
 * Prevents a logged-in user from seeing the auth pages if they navigate back.
 */
const GuestRoute = ({ children }) => {
  const { authUser, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gray-950">
        <div className="w-10 h-10 border-4 border-blue-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return authUser ? <Navigate to="/" replace /> : children;
};

const AppRoutes = () => (
  <Routes>
    {/* ── Protected routes (require login) ── */}
    <Route element={<ProtectedRoute />}>
      <Route path="/" element={<ChatPage />} />
    </Route>

    {/* ── Guest routes (redirect if already logged in) ── */}
    <Route
      path="/login"
      element={
        <GuestRoute>
          <LoginPage />
        </GuestRoute>
      }
    />
    <Route
      path="/register"
      element={
        <GuestRoute>
          <RegisterPage />
        </GuestRoute>
      }
    />

    {/* ── Public routes (accessible whether logged in or not) ── */}
    <Route path="/join/:token" element={<InvitePage />} />

    {/* ── 404 ── */}
    <Route path="*" element={<NotFoundPage />} />
  </Routes>
);

const App = () => (
  <BrowserRouter>
    <AuthProvider>
      <SocketProvider>
        <AppRoutes />
      </SocketProvider>
    </AuthProvider>
  </BrowserRouter>
);

export default App;