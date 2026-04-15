import { useEffect, useRef } from "react";
import { io } from "socket.io-client";
import { SocketContext } from "./socketContextDef.js";
import { useAuth } from "./AuthContext.jsx";
import useChatStore from "../store/useChatStore.js";

// When VITE_SOCKET_URL is empty/unset, socket.io-client connects to
// window.location.origin — the same host/port as the page, which Vite
// proxies to localhost:5000 server-side. This makes LAN access work
// automatically because the proxy runs on the host machine, not the client.
const SOCKET_URL = import.meta.env.VITE_SOCKET_URL; // "" (falsy) in dev

// Only exports a component — keeps Vite fast-refresh plugin happy
export const SocketProvider = ({ children }) => {
    const { authUser } = useAuth();
    const socketRef = useRef(null);

    // Mirror selectedUser into a ref so socket event closures never go stale
    const selectedUserRef = useRef(null);
    useEffect(() => {
        selectedUserRef.current = useChatStore.getState().selectedUser;
        return useChatStore.subscribe((state) => {
            selectedUserRef.current = state.selectedUser;
        });
    }, []);

    useEffect(() => {
        if (!authUser) {
            socketRef.current?.disconnect();
            socketRef.current = null;
            useChatStore.getState().setSocketStatus("idle");
            return;
        }

        // Connect to the URL if set (production), otherwise let io() use page origin (dev proxy)
        const socket = SOCKET_URL
            ? io(SOCKET_URL, { withCredentials: true })
            : io({ withCredentials: true });

        socketRef.current = socket;
        useChatStore.getState().setSocketStatus("reconnecting");

        // Per-user timeouts to auto-clear stale typing indicators
        const typingTimeouts = {};

        socket.on("connect", () => {
            useChatStore.getState().setSocketStatus("connected");
            socket.emit("join", authUser._id);
        });

        socket.on("disconnect", () => {
            useChatStore.getState().setSocketStatus("disconnected");
        });

        socket.on("connect_error", () => {
            useChatStore.getState().setSocketStatus("disconnected");
        });

        socket.io.on("reconnect_attempt", () => {
            useChatStore.getState().setSocketStatus("reconnecting");
        });

        socket.io.on("reconnect", () => {
            useChatStore.getState().setSocketStatus("connected");
        });

        socket.on("onlineUsers", (userIds) => {
            useChatStore.getState().setOnlineUsers(userIds);
        });

        socket.on("newMessage", (message) => {
            const active = selectedUserRef.current;
            // Server only emits newMessage to the recipient; senderId is always the other person
            if (active && message.senderId === active._id) {
                useChatStore.getState().addMessage(message);
            } else {
                // Message from a different user — increment their unread badge
                useChatStore.getState().incrementUnread(message.senderId);
            }
        });

        socket.on("typing", ({ from }) => {
            useChatStore.getState().setTypingUser(from);
            // Auto-clear after 3 s in case stopTyping is missed
            clearTimeout(typingTimeouts[from]);
            typingTimeouts[from] = setTimeout(() => {
                useChatStore.getState().clearTypingUser(from);
            }, 3000);
        });

        socket.on("stopTyping", ({ from }) => {
            clearTimeout(typingTimeouts[from]);
            useChatStore.getState().clearTypingUser(from);
        });

        return () => {
            Object.values(typingTimeouts).forEach(clearTimeout);
            socket.disconnect();
            socketRef.current = null;
        };
    }, [authUser]);

    return (
        <SocketContext.Provider value={socketRef}>
            {children}
        </SocketContext.Provider>
    );
};
