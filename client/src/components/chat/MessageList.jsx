import { useEffect, useRef } from "react";
import { useAuth } from "../../context/AuthContext.jsx";
import useChatStore from "../../store/useChatStore.js";
import MessageBubble from "./MessageBubble.jsx";
import { groupMessagesByDate, formatDateLabel } from "../../utils/formatDate.js";

const DateSeparator = ({ date }) => (
    <div className="flex items-center gap-3 my-4 px-2">
        <hr className="flex-1 border-white/[0.06]" />
        <span className="text-[10px] text-slate-600 font-medium px-2 py-0.5 rounded-full border border-white/[0.06] select-none" style={{ background: "rgba(255,255,255,0.03)" }}>
            {formatDateLabel(date)}
        </span>
        <hr className="flex-1 border-white/[0.06]" />
    </div>
);

/* Skeleton bubble rows shown during initial load */
const SkeletonBubbles = () => {
    const rows = [
        { own: false, w: "w-48" },
        { own: true, w: "w-36" },
        { own: false, w: "w-64" },
        { own: true, w: "w-52" },
        { own: false, w: "w-40" },
    ];
    return (
        <div className="flex flex-col gap-3 px-4 py-4">
            {rows.map(({ own, w }, i) => (
                <div key={i} className={`flex items-end gap-2 ${own ? "flex-row-reverse" : "flex-row"}`}>
                    <div className={`h-9 rounded-2xl animate-pulse ${w} ${own ? "rounded-br-sm" : "rounded-bl-sm"}`}
                        style={{ background: own ? "rgba(59,130,246,0.20)" : "rgba(255,255,255,0.06)" }} />
                    <div className="w-8 h-2.5 rounded-full animate-pulse mb-1" style={{ background: "rgba(255,255,255,0.04)" }} />
                </div>
            ))}
        </div>
    );
};

const MessageList = () => {
    const { messages, isMessagesLoading, selectedUser } = useChatStore();
    const { authUser } = useAuth();
    const containerRef = useRef(null);
    const bottomRef = useRef(null);
    const isInitialLoadRef = useRef(true);
    const userScrolledUpRef = useRef(false);

    const isNearBottom = () => {
        const el = containerRef.current;
        if (!el) return true;
        return el.scrollHeight - el.scrollTop - el.clientHeight < 80;
    };

    const handleScroll = () => {
        userScrolledUpRef.current = !isNearBottom();
    };

    useEffect(() => {
        if (isMessagesLoading) isInitialLoadRef.current = true;
    }, [isMessagesLoading]);

    useEffect(() => {
        if (messages.length === 0) return;

        if (isInitialLoadRef.current) {
            bottomRef.current?.scrollIntoView({ behavior: "instant" });
            isInitialLoadRef.current = false;
            userScrolledUpRef.current = false;
            return;
        }

        const lastMsg = messages[messages.length - 1];
        const isSelf = lastMsg.senderId === authUser?._id;

        if (!userScrolledUpRef.current || isSelf) {
            bottomRef.current?.scrollIntoView({ behavior: "smooth" });
        }
        // authUser._id is stable for the session
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [messages]);

    useEffect(() => {
        userScrolledUpRef.current = false;
        isInitialLoadRef.current = true;
    }, [selectedUser]);

    if (isMessagesLoading) {
        return (
            <div className="flex-1 overflow-hidden" style={{ background: "#111318" }}>
                <SkeletonBubbles />
            </div>
        );
    }

    if (messages.length === 0) {
        return (
            <div className="flex-1 flex flex-col items-center justify-center gap-3" style={{ background: "#111318" }}>
                <div className="w-14 h-14 rounded-2xl flex items-center justify-center border border-white/[0.06]" style={{ background: "rgba(255,255,255,0.04)" }}>
                    <svg className="w-7 h-7 text-slate-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 5-4.477 9-10 9a9.77 9.77 0 01-4.38-1.03L3 20l1.03-3.62A9.77 9.77 0 013 12C3 7 7.477 3 13 3s10 4 10 9z" />
                    </svg>
                </div>
                <div className="text-center">
                    <p className="text-slate-400 text-sm font-medium">No messages yet</p>
                    <p className="text-slate-600 text-xs mt-0.5">Say hi to {selectedUser?.username}!</p>
                </div>
            </div>
        );
    }

    const grouped = groupMessagesByDate(messages);

    return (
        <div
            ref={containerRef}
            onScroll={handleScroll}
            className="flex-1 overflow-y-auto px-4 py-4 flex flex-col gap-1"
            style={{ background: "#111318" }}
        >
            {grouped.map((item) =>
                item.type === "date" ? (
                    <DateSeparator key={item.key} date={item.date} />
                ) : (
                    <MessageBubble key={item._id} message={item} />
                )
            )}
            <div ref={bottomRef} />
        </div>
    );
};

export default MessageList;

