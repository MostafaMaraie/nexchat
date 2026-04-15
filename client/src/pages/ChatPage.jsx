import { useEffect } from "react";
import useChatStore from "../store/useChatStore.js";
import Sidebar from "../components/chat/Sidebar.jsx";
import ChatHeader from "../components/chat/ChatHeader.jsx";
import MessageList from "../components/chat/MessageList.jsx";
import MessageInput from "../components/chat/MessageInput.jsx";

const NoChatSelected = () => (
    <div className="flex-1 flex flex-col items-center justify-center gap-5" style={{ background: "#111318" }}>
        <div
            className="w-20 h-20 rounded-2xl flex items-center justify-center border border-white/[0.06] shadow-xl"
            style={{ background: "linear-gradient(135deg, rgba(59,130,246,0.15) 0%, rgba(59,130,246,0.05) 100%)" }}
        >
            <svg className="w-9 h-9 text-blue-400" fill="currentColor" viewBox="0 0 20 20">
                <path d="M2 5a2 2 0 012-2h12a2 2 0 012 2v7a2 2 0 01-2 2H6l-4 4V5z" />
            </svg>
        </div>
        <div className="text-center space-y-1.5">
            <h2 className="text-slate-100 text-lg font-semibold tracking-tight">Welcome to NexChat</h2>
            <p className="text-slate-500 text-sm">Pick a conversation from the sidebar to start chatting</p>
        </div>
    </div>
);

/* Small banner that floats above the input when the socket is degraded */
const ConnectionBanner = ({ status }) => {
    if (status === "connected" || status === "idle") return null;

    const isReconnecting = status === "reconnecting";
    return (
        <div className={`flex items-center justify-center gap-2 py-1.5 text-xs font-medium ${isReconnecting ? "text-amber-400 bg-amber-500/10 border-b border-amber-500/20" : "text-red-400 bg-red-500/10 border-b border-red-500/20"
            }`}>
            <div className={`w-1.5 h-1.5 rounded-full ${isReconnecting ? "bg-amber-400 animate-pulse" : "bg-red-400"}`} />
            {isReconnecting ? "Reconnecting…" : "Connection lost — messages may not send"}
        </div>
    );
};

const ChatPage = () => {
    const { selectedUser, fetchMessages, users, setSelectedUser, socketStatus } = useChatStore();

    useEffect(() => {
        if (selectedUser) fetchMessages(selectedUser._id);
        // fetchMessages is a stable Zustand action
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [selectedUser]);

    // When users first load, check if this session came from an invite link.
    // If so, auto-open the conversation with the person who invited them.
    useEffect(() => {
        if (users.length === 0) return;
        const inviterId = sessionStorage.getItem("pendingInviterId");
        if (!inviterId) return;
        sessionStorage.removeItem("pendingInviterId"); // consume immediately — one-time only
        const inviter = users.find((u) => u._id === inviterId);
        if (inviter && !selectedUser) setSelectedUser(inviter);
        // users.length is the correct trigger; Zustand actions are stable
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [users.length]);

    return (
        <div className="flex h-screen overflow-hidden" style={{ background: "#0d0f14" }}>
            {/*
             * Sidebar: always visible on sm+; hidden on mobile when a chat is open
             * so the full screen is used for the conversation.
             */}
            <div className={`${selectedUser ? "hidden sm:flex" : "flex"} flex-col w-72 min-w-[240px] h-full`}>
                <Sidebar />
            </div>

            {/* Main chat area */}
            <div className={`flex-1 flex flex-col min-w-0 ${!selectedUser ? "hidden sm:flex" : "flex"}`}>
                {selectedUser ? (
                    <>
                        <ChatHeader />
                        <ConnectionBanner status={socketStatus} />
                        <MessageList />
                        <MessageInput />
                    </>
                ) : (
                    <NoChatSelected />
                )}
            </div>
        </div>
    );
};

export default ChatPage;

