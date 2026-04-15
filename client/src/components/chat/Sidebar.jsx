import { useEffect, useState } from "react";
import { useAuth } from "../../context/AuthContext.jsx";
import useChatStore from "../../store/useChatStore.js";
import { createInviteLink } from "../../services/invite.service.js";

/* â”€â”€ Skeleton row shown while users are loading â”€â”€ */
const UserSkeleton = () => (
    <div className="flex items-center gap-3 px-3 py-2.5 mx-2 rounded-xl">
        <div className="w-10 h-10 rounded-full bg-white/[0.06] animate-pulse flex-shrink-0" />
        <div className="flex-1 space-y-2">
            <div className="h-3 w-28 rounded-full animate-pulse" style={{ background: "rgba(255,255,255,0.06)" }} />
            <div className="h-2.5 w-16 rounded-full animate-pulse" style={{ background: "rgba(255,255,255,0.04)" }} />
        </div>
    </div>
);

const Sidebar = () => {
    const { authUser, logout } = useAuth();
    const {
        users, fetchUsers, selectedUser, setSelectedUser,
        onlineUsers, isUsersLoading, unreadCounts,
    } = useChatStore();

    const [searchQuery, setSearchQuery] = useState("");
    const [inviteState, setInviteState] = useState("idle"); // idle | loading | copied

    const filteredUsers = searchQuery.trim()
        ? users.filter((u) => u.username.toLowerCase().includes(searchQuery.toLowerCase()))
        : users;

    const handleInvite = async () => {
        if (inviteState !== "idle") return;
        setInviteState("loading");
        try {
            const { data } = await createInviteLink();
            await navigator.clipboard.writeText(data.data.link);
            setInviteState("copied");
            setTimeout(() => setInviteState("idle"), 2000);
        } catch {
            setInviteState("idle");
        }
    };

    useEffect(() => {
        fetchUsers();
        // fetchUsers is a stable Zustand action â€” safe to run once on mount
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    return (
        <aside
            className="flex flex-col w-72 min-w-[240px] h-full border-r border-white/[0.06]"
            style={{ background: "linear-gradient(180deg, #0e1117 0%, #0b0e13 100%)" }}
        >
            {/* â”€â”€ Header â”€â”€ */}
            <div className="flex items-center gap-3 px-5 py-4 border-b border-white/[0.06]">
                <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-blue-500 to-blue-700 flex items-center justify-center shadow-md shadow-blue-700/40 flex-shrink-0">
                    <svg className="w-4 h-4 text-white" fill="currentColor" viewBox="0 0 20 20">
                        <path d="M2 5a2 2 0 012-2h12a2 2 0 012 2v7a2 2 0 01-2 2H6l-4 4V5z" />
                    </svg>
                </div>
                <div className="flex-1 min-w-0">
                    <p className="text-slate-100 font-semibold text-sm leading-tight tracking-tight">NexChat</p>
                    <p className="text-[10px] text-slate-500 leading-tight">Private messenger</p>
                </div>
                <span className="w-2 h-2 rounded-full bg-emerald-500 shadow-sm shadow-emerald-500/60 flex-shrink-0" />
            </div>

            {/* â”€â”€ Search â”€â”€ */}
            <div className="px-4 py-3 border-b border-white/[0.06]">
                <div className="flex items-center gap-2.5 rounded-xl px-3 py-2.5 border border-white/[0.07] transition-all focus-within:border-blue-500/40 focus-within:bg-blue-500/[0.04]" style={{ background: "rgba(255,255,255,0.04)" }}>
                    <svg className="w-3.5 h-3.5 flex-shrink-0 text-slate-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                    </svg>
                    <input
                        type="text"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        placeholder="Search conversationsâ€¦"
                        className="flex-1 bg-transparent text-sm text-slate-200 placeholder-slate-500 outline-none"
                    />
                    {searchQuery && (
                        <button type="button" onClick={() => setSearchQuery("")} className="text-slate-500 hover:text-slate-300 transition-colors">
                            <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M6 18L18 6M6 6l12 12" />
                            </svg>
                        </button>
                    )}
                </div>
            </div>

            {/* â”€â”€ Section label â”€â”€ */}
            <div className="px-5 pt-4 pb-1.5">
                <span className="text-[10px] font-semibold uppercase tracking-widest text-slate-600">
                    {searchQuery ? "Results" : "Messages"}
                </span>
            </div>

            {/* â”€â”€ User list â”€â”€ */}
            <div className="flex-1 overflow-y-auto pb-2">
                {isUsersLoading ? (
                    <div className="space-y-1">
                        {[...Array(6)].map((_, i) => <UserSkeleton key={i} />)}
                    </div>
                ) : filteredUsers.length === 0 && searchQuery ? (
                    <div className="flex flex-col items-center justify-center gap-2 py-12 px-4 text-center">
                        <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ background: "rgba(255,255,255,0.04)" }}>
                            <svg className="w-5 h-5 text-slate-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                            </svg>
                        </div>
                        <p className="text-slate-500 text-xs">No match for &ldquo;{searchQuery}&rdquo;</p>
                    </div>
                ) : filteredUsers.length === 0 ? (
                    <div className="flex flex-col items-center justify-center gap-3 py-12 px-4 text-center">
                        <div className="w-12 h-12 rounded-2xl flex items-center justify-center" style={{ background: "rgba(255,255,255,0.04)" }}>
                            <svg className="w-6 h-6 text-slate-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
                            </svg>
                        </div>
                        <div>
                            <p className="text-slate-300 text-sm font-medium">No contacts yet</p>
                            <p className="text-slate-600 text-xs mt-0.5">Invite someone to get started</p>
                        </div>
                        <button
                            onClick={handleInvite}
                            className="text-xs text-blue-400 hover:text-blue-300 border border-blue-500/25 hover:border-blue-400/40 rounded-lg px-3 py-1.5 transition-all"
                        >
                            Copy invite link
                        </button>
                    </div>
                ) : (
                    <div className="px-2 space-y-0.5">
                        {filteredUsers.map((user) => {
                            const isOnline = onlineUsers.includes(user._id);
                            const isSelected = selectedUser?._id === user._id;
                            const unread = isSelected ? 0 : (unreadCounts[user._id] || 0);

                            return (
                                <button
                                    key={user._id}
                                    onClick={() => setSelectedUser(user)}
                                    className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all duration-150 text-left group ${isSelected
                                            ? "border border-blue-500/20"
                                            : "border border-transparent hover:border-white/[0.05]"
                                        }`}
                                    style={isSelected ? { background: "rgba(59,130,246,0.12)" } : undefined}
                                    onMouseEnter={(e) => { if (!isSelected) e.currentTarget.style.background = "rgba(255,255,255,0.04)"; }}
                                    onMouseLeave={(e) => { if (!isSelected) e.currentTarget.style.background = ""; }}
                                >
                                    {/* Avatar */}
                                    <div className="relative flex-shrink-0">
                                        <img
                                            src={user.avatarUrl || user.profilePic}
                                            alt={user.username}
                                            className={`w-10 h-10 rounded-full object-cover transition-all ${isSelected ? "ring-2 ring-blue-500/50" : "ring-1 ring-white/[0.07]"
                                                }`}
                                        />
                                        {isOnline && (
                                            <span className="absolute -bottom-0.5 -right-0.5 w-3 h-3 bg-emerald-500 rounded-full border-2 border-[#0e1117] shadow-sm shadow-emerald-500/50" />
                                        )}
                                    </div>

                                    {/* Info */}
                                    <div className="flex-1 min-w-0">
                                        <p className={`text-sm font-medium truncate transition-colors ${isSelected ? "text-slate-50" : "text-slate-300 group-hover:text-slate-100"
                                            }`}>
                                            {user.username}
                                        </p>
                                        <p className={`text-[11px] truncate ${isOnline ? "text-emerald-500" : "text-slate-600"}`}>
                                            {isOnline ? "Active now" : "Offline"}
                                        </p>
                                    </div>

                                    {/* Unread badge */}
                                    {unread > 0 && (
                                        <span className="flex-shrink-0 min-w-[18px] h-[18px] flex items-center justify-center rounded-full bg-blue-500 text-white text-[9px] font-bold px-1 shadow-sm shadow-blue-500/50">
                                            {unread > 99 ? "99+" : unread}
                                        </span>
                                    )}
                                </button>
                            );
                        })}
                    </div>
                )}
            </div>

            {/* â”€â”€ Footer â”€â”€ */}
            <div className="p-3 border-t border-white/[0.06]">
                <div className="flex items-center gap-2.5 px-2.5 py-2 rounded-xl" style={{ background: "rgba(255,255,255,0.03)" }}>
                    <div className="relative flex-shrink-0">
                        <img
                            src={authUser?.avatarUrl || authUser?.profilePic}
                            alt={authUser?.username}
                            className="w-8 h-8 rounded-full object-cover ring-1 ring-white/[0.1]"
                        />
                        <span className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 bg-emerald-500 rounded-full border-2 border-[#0e1117]" />
                    </div>
                    <div className="flex-1 min-w-0">
                        <p className="text-slate-200 text-sm font-medium truncate leading-tight">{authUser?.username}</p>
                        <p className="text-emerald-500 text-[10px] leading-tight">Active</p>
                    </div>
                    {/* Invite */}
                    <button
                        onClick={handleInvite}
                        title={inviteState === "copied" ? "Copied!" : "Copy invite link"}
                        className={`p-1.5 rounded-lg transition-all ${inviteState === "copied"
                                ? "text-emerald-400 bg-emerald-500/10"
                                : "text-slate-500 hover:text-slate-300 hover:bg-white/[0.06]"
                            }`}
                    >
                        {inviteState === "loading" ? (
                            <div className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin" />
                        ) : inviteState === "copied" ? (
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
                            </svg>
                        ) : (
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1" />
                            </svg>
                        )}
                    </button>
                    {/* Logout */}
                    <button
                        onClick={logout}
                        title="Sign out"
                        className="p-1.5 rounded-lg text-slate-500 hover:text-red-400 hover:bg-red-500/10 transition-all"
                    >
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                        </svg>
                    </button>
                </div>
            </div>
        </aside>
    );
};

export default Sidebar;
