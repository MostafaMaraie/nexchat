import useChatStore from "../../store/useChatStore.js";

const TypingDots = () => (
    <span className="inline-flex items-center gap-[3px] ml-1">
        {[0, 150, 300].map((delay) => (
            <span
                key={delay}
                className="w-1 h-1 rounded-full bg-blue-400 animate-bounce"
                style={{ animationDelay: `${delay}ms` }}
            />
        ))}
    </span>
);

const ChatHeader = () => {
    const { selectedUser, setSelectedUser, onlineUsers, typingUsers } = useChatStore();

    if (!selectedUser) return null;

    const isOnline = onlineUsers.includes(selectedUser._id);
    const isTyping = Boolean(typingUsers[selectedUser._id]);

    return (
        <header
            className="flex items-center gap-3 px-5 py-3.5 border-b border-white/[0.06] flex-shrink-0"
            style={{ background: "#111318" }}
        >
            {/* Back (mobile) */}
            <button
                onClick={() => setSelectedUser(null)}
                className="sm:hidden p-1.5 rounded-lg text-slate-400 hover:text-slate-200 hover:bg-white/[0.06] transition-all mr-0.5"
            >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                </svg>
            </button>

            {/* Avatar */}
            <div className="relative flex-shrink-0">
                <img
                    src={selectedUser.avatarUrl || selectedUser.profilePic}
                    alt={selectedUser.username}
                    className="w-10 h-10 rounded-full object-cover ring-1 ring-white/[0.1]"
                />
                {isOnline && (
                    <span className="absolute -bottom-0.5 -right-0.5 w-3 h-3 bg-emerald-500 rounded-full border-2 border-[#111318] shadow-sm shadow-emerald-500/50" />
                )}
            </div>

            {/* Name + status */}
            <div className="flex-1 min-w-0">
                <p className="text-slate-50 font-semibold text-sm truncate">{selectedUser.username}</p>
                <div className="h-4 flex items-center">
                    {isTyping ? (
                        <span className="flex items-center text-xs text-blue-400">
                            Typing<TypingDots />
                        </span>
                    ) : (
                        <p className={`text-xs ${isOnline ? "text-emerald-500" : "text-slate-600"}`}>
                            {isOnline ? "Active now" : "Last seen recently"}
                        </p>
                    )}
                </div>
            </div>
        </header>
    );
};

export default ChatHeader;
