/**
 * Socket.IO event handler module.
 * Manages user presence (online/offline) and real-time messaging.
 */

// Maps userId (string) → socketId for tracking online users
export const onlineUsers = new Map();

const initSocket = (io) => {
    io.on("connection", (socket) => {
        console.log(`🔌 Socket connected: ${socket.id}`);

        // Client must emit "join" immediately after connecting with their userId
        socket.on("join", (userId) => {
            if (!userId) return;

            onlineUsers.set(userId, socket.id);
            // Broadcast updated online user list to everyone
            io.emit("onlineUsers", Array.from(onlineUsers.keys()));
            console.log(`👤 User ${userId} is online`);
        });

        // Client emits "typing" while composing a message
        socket.on("typing", ({ to }) => {
            const receiverSocketId = onlineUsers.get(to);
            if (receiverSocketId) {
                io.to(receiverSocketId).emit("typing", { from: getUserIdBySocket(socket.id) });
            }
        });

        // Client emits "stopTyping" when they stop composing
        socket.on("stopTyping", ({ to }) => {
            const receiverSocketId = onlineUsers.get(to);
            if (receiverSocketId) {
                io.to(receiverSocketId).emit("stopTyping", { from: getUserIdBySocket(socket.id) });
            }
        });

        socket.on("disconnect", () => {
            // Find and remove the disconnected user
            for (const [userId, socketId] of onlineUsers.entries()) {
                if (socketId === socket.id) {
                    onlineUsers.delete(userId);
                    io.emit("onlineUsers", Array.from(onlineUsers.keys()));
                    console.log(`👤 User ${userId} went offline`);
                    break;
                }
            }
            console.log(`🔌 Socket disconnected: ${socket.id}`);
        });
    });
};

/** Helper: reverse-lookup userId from a socketId */
const getUserIdBySocket = (socketId) => {
    for (const [userId, sid] of onlineUsers.entries()) {
        if (sid === socketId) return userId;
    }
    return null;
};

export default initSocket;

