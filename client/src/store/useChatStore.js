import { create } from "zustand";
import api from "../services/api.js";

const useChatStore = create((set, get) => ({
    // ── State ────────────────────────────────────────────────────────────────
    users: [],
    selectedUser: null,
    messages: [],
    onlineUsers: [],        // string[] of userIds currently online
    typingUsers: {},        // { [userId]: true } — who is currently typing
    unreadCounts: {},       // { [userId]: number } — unread messages per user
    isUsersLoading: false,
    isMessagesLoading: false, socketStatus: 'idle',   // 'idle' | 'connected' | 'disconnected' | 'reconnecting'
    // ── Actions ───────────────────────────────────────────────────────────────

    fetchUsers: async () => {
        set({ isUsersLoading: true });
        try {
            const { data } = await api.get("/users");
            set({ users: data.data });
        } catch (err) {
            console.error("Failed to fetch users:", err.response?.data?.message);
        } finally {
            set({ isUsersLoading: false });
        }
    },

    fetchMessages: async (userId) => {
        set({ isMessagesLoading: true });
        try {
            const { data } = await api.get(`/messages/${userId}`);
            set({ messages: data.data });
        } catch (err) {
            console.error("Failed to fetch messages:", err.response?.data?.message);
        } finally {
            set({ isMessagesLoading: false });
        }
    },

    /** Optimistic send: show message immediately, replace with server response. */
    sendMessage: async (payload, senderId) => {
        const { selectedUser, messages } = get();
        if (!selectedUser) return;

        const tempId = `temp-${Date.now()}`;
        const optimistic = {
            _id: tempId,
            senderId,
            receiverId: selectedUser._id,
            text: payload.text ?? null,
            image: payload.image ?? null,
            createdAt: new Date().toISOString(),
            isOptimistic: true,
        };

        set({ messages: [...messages, optimistic] });

        try {
            const { data } = await api.post(`/messages/${selectedUser._id}`, payload);
            set((state) => ({
                messages: state.messages.map((m) => (m._id === tempId ? data.data : m)),
            }));
        } catch (err) {
            // Remove optimistic message so the user knows it failed
            set((state) => ({
                messages: state.messages.filter((m) => m._id !== tempId),
            }));
            console.error("Failed to send message:", err.response?.data?.message);
        }
    },

    /** Open a conversation — clears unread for that user. Skips if already open. */
    setSelectedUser: (user) => {
        const { selectedUser } = get();
        if (selectedUser?._id === user?._id) return;
        set((state) => {
            const unreadCounts = { ...state.unreadCounts };
            if (user) delete unreadCounts[user._id];
            return { selectedUser: user, messages: [], unreadCounts };
        });
    },

    setOnlineUsers: (userIds) => set({ onlineUsers: userIds }),

    addMessage: (message) =>
        set((state) => ({ messages: [...state.messages, message] })),

    setMessages: (messages) => set({ messages }),

    // ── Typing ───────────────────────────────────────────────────────────────
    setTypingUser: (userId) =>
        set((state) => ({ typingUsers: { ...state.typingUsers, [userId]: true } })),

    clearTypingUser: (userId) =>
        set((state) => {
            const { [userId]: _, ...rest } = state.typingUsers;
            return { typingUsers: rest };
        }),

    // ── Unread counts ─────────────────────────────────────────────────────────
    incrementUnread: (userId) =>
        set((state) => ({
            unreadCounts: {
                ...state.unreadCounts,
                [userId]: (state.unreadCounts[userId] || 0) + 1,
            },
        })),

    clearUnread: (userId) =>
        set((state) => {
            const { [userId]: _, ...rest } = state.unreadCounts;
            return { unreadCounts: rest };
        }),

    setSocketStatus: (status) => set({ socketStatus: status }),
}));

export default useChatStore;
