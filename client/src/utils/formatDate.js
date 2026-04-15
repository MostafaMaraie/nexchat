/**
 * Format a message timestamp for display inside a bubble.
 * Same day → "3:45 PM" | yesterday → "Yesterday" | older → "Apr 7" / "Apr 7, 2025"
 */
export const formatMessageTime = (date) => {
    const d = new Date(date);
    const now = new Date();

    if (d.toDateString() === now.toDateString()) {
        return d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
    }

    const yesterday = new Date(now);
    yesterday.setDate(now.getDate() - 1);
    if (d.toDateString() === yesterday.toDateString()) return "Yesterday";

    if (d.getFullYear() === now.getFullYear()) {
        return d.toLocaleDateString([], { month: "short", day: "numeric" });
    }

    return d.toLocaleDateString([], { month: "short", day: "numeric", year: "numeric" });
};

/**
 * Label for a date-separator row between message groups.
 * Today / Yesterday / "Apr 7" / "Apr 7, 2025"
 */
export const formatDateLabel = (date) => {
    const d = new Date(date);
    const now = new Date();

    if (d.toDateString() === now.toDateString()) return "Today";

    const yesterday = new Date(now);
    yesterday.setDate(now.getDate() - 1);
    if (d.toDateString() === yesterday.toDateString()) return "Yesterday";

    if (d.getFullYear() === now.getFullYear()) {
        return d.toLocaleDateString([], { month: "short", day: "numeric" });
    }

    return d.toLocaleDateString([], { month: "short", day: "numeric", year: "numeric" });
};

/**
 * Group a flat messages array into date-separator + message objects
 * for rendering in MessageList.
 */
export const groupMessagesByDate = (messages) => {
    const groups = [];
    let lastDateKey = null;

    for (const msg of messages) {
        const d = new Date(msg.createdAt);
        const key = `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;
        if (key !== lastDateKey) {
            groups.push({ type: "date", date: msg.createdAt, key });
            lastDateKey = key;
        }
        groups.push({ type: "message", ...msg });
    }

    return groups;
};
