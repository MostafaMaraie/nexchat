import { useEffect, useState } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import { fetchInvite } from "../services/invite.service.js";

/**
 * InvitePage — landing screen for /join/:token
 *
 * Flow:
 *  1. Fetch invite info from the server (public endpoint).
 *  2. Save inviterId to sessionStorage so ChatPage can auto-open that conversation
 *     after the user registers or logs in.
 *  3. If the user is already authenticated, navigate directly to chat — ChatPage
 *     will pick up `pendingInviterId` from sessionStorage on mount.
 *  4. Otherwise show the landing UI with Register / Sign in CTAs.
 */
const InvitePage = () => {
    const { token } = useParams();
    const navigate = useNavigate();
    const { authUser } = useAuth();

    const [pageState, setPageState] = useState("loading"); // loading | valid | invalid
    const [invite, setInvite] = useState(null);

    // Step 1 — validate the token
    useEffect(() => {
        fetchInvite(token)
            .then(({ data }) => {
                setInvite(data.data);
                // Persist so auth pages can pass the context into ChatPage
                sessionStorage.setItem("pendingInviterId", data.data.inviterId);
                setPageState("valid");
            })
            .catch(() => setPageState("invalid"));
    }, [token]);

    // Step 2 — if already logged in, skip the landing and go straight to chat
    useEffect(() => {
        if (pageState === "valid" && authUser) {
            navigate("/", { replace: true });
        }
    }, [pageState, authUser, navigate]);

    /* ── Loading ── */
    if (pageState === "loading") {
        return (
            <div className="min-h-screen bg-gray-950 flex items-center justify-center">
                <div className="w-10 h-10 border-4 border-blue-500 border-t-transparent rounded-full animate-spin" />
            </div>
        );
    }

    /* ── Invalid / expired token ── */
    if (pageState === "invalid") {
        return (
            <div className="min-h-screen bg-gray-950 flex items-center justify-center px-4">
                <div className="text-center space-y-4 max-w-xs">
                    <div className="w-16 h-16 rounded-full bg-gray-800 flex items-center justify-center mx-auto">
                        <svg className="w-8 h-8 text-red-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z" />
                        </svg>
                    </div>
                    <h1 className="text-white text-xl font-semibold">Link expired or invalid</h1>
                    <p className="text-gray-400 text-sm">Ask your contact to share a fresh invite link.</p>
                    <Link
                        to="/login"
                        className="inline-block mt-2 text-blue-400 hover:text-blue-300 text-sm transition-colors"
                    >
                        Sign in anyway →
                    </Link>
                </div>
            </div>
        );
    }

    /* ── Valid invite landing ── */
    return (
        <div className="min-h-screen bg-gray-950 flex items-center justify-center px-4">
            <div className="w-full max-w-sm">
                <div className="bg-gray-900 border border-gray-800 rounded-2xl p-8 shadow-xl text-center space-y-6">

                    {/* Inviter info */}
                    <div className="flex flex-col items-center gap-3">
                        <img
                            src={invite.inviterAvatarUrl}
                            alt={invite.inviterUsername}
                            className="w-16 h-16 rounded-full object-cover ring-2 ring-blue-500/40"
                        />
                        <div>
                            <p className="text-gray-400 text-sm">You've been invited by</p>
                            <p className="text-white text-lg font-semibold">{invite.inviterUsername}</p>
                        </div>
                    </div>

                    {/* App branding */}
                    <div className="flex flex-col items-center gap-1.5">
                        <div className="inline-flex items-center justify-center w-12 h-12 rounded-xl bg-blue-600">
                            <svg className="w-6 h-6 text-white" fill="currentColor" viewBox="0 0 20 20">
                                <path d="M2 5a2 2 0 012-2h12a2 2 0 012 2v7a2 2 0 01-2 2H6l-4 4V5z" />
                            </svg>
                        </div>
                        <h1 className="text-white text-xl font-bold">Join NexChat</h1>
                        <p className="text-gray-400 text-sm">Real-time private messaging</p>
                    </div>

                    {/* CTAs */}
                    <div className="flex flex-col gap-3">
                        <button
                            onClick={() => navigate("/register")}
                            className="w-full py-2.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white font-medium transition-colors"
                        >
                            Create an account
                        </button>
                        <button
                            onClick={() => navigate("/login")}
                            className="w-full py-2.5 rounded-lg bg-gray-800 hover:bg-gray-700 text-gray-200 font-medium transition-colors"
                        >
                            Sign in
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default InvitePage;
