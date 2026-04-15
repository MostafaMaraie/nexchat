import "dotenv/config";
import express from "express";
import { createServer } from "http";
import { Server } from "socket.io";
import cors from "cors";
import cookieParser from "cookie-parser";

import connectDB from "./src/config/db.js";
import rootRouter from "./src/routes/index.js";
import authRouter from "./src/routes/auth.routes.js";
import userRouter from "./src/routes/user.routes.js";
import messageRouter from "./src/routes/message.routes.js";
import inviteRouter from "./src/routes/invite.routes.js";
import errorHandler from "./src/middleware/errorHandler.js";
import initSocket from "./src/socket/socketHandler.js";

// ─── App & HTTP server ───────────────────────────────────────────────────────
const app = express();
const httpServer = createServer(app);   // Socket.IO MUST share the HTTP server
// CORS origin function:
// • Development: accept any origin — supports localhost, LAN IPs (192.168.x.x), etc.
// • Production: restrict to the configured CLIENT_URL only.
const corsOrigin = (origin, callback) => {
    if (process.env.NODE_ENV !== "production") return callback(null, true);
    if (!origin || origin === process.env.CLIENT_URL) return callback(null, true);
    callback(new Error("CORS: origin not allowed"));
};
// ─── Socket.IO ───────────────────────────────────────────────────────────────
const io = new Server(httpServer, {
    cors: {
        origin: corsOrigin,
        credentials: true,          // Allows cookies to be sent over Socket.IO too
    },
});
initSocket(io);

// ─── Middleware ───────────────────────────────────────────────
app.use(
    cors({
        origin: corsOrigin,
        credentials: true,          // Required for httpOnly cookies to be accepted
    })
);
app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true, limit: "10mb" }));
app.use(cookieParser());

// ─── Make `io` available in route controllers via req.io ─────────────────────
// This lets controllers emit Socket.IO events without importing io directly.
app.use((req, _res, next) => {
    req.io = io;
    next();
});

// ─── Routes ──────────────────────────────────────────────────────────────────
app.use("/api", rootRouter);
app.use("/api/auth", authRouter);
app.use("/api/users", userRouter);
app.use("/api/messages", messageRouter);
app.use("/api/invite", inviteRouter);

// ─── 404 handler ─────────────────────────────────────────────────────────────
app.use((req, res) => {
    res.status(404).json({ success: false, message: `Route ${req.originalUrl} not found` });
});

// ─── Global error handler (MUST be last) ─────────────────────────────────────
app.use(errorHandler);

// ─── Start ───────────────────────────────────────────────────────────────────
const PORT = process.env.PORT || 5000;

connectDB().then(() => {
    // Listen on all interfaces (0.0.0.0) so both localhost and LAN IPs work
    httpServer.listen(PORT, "0.0.0.0", () => {
        console.log(`🚀 Server running on http://localhost:${PORT}`);
        console.log(`🌍 Environment: ${process.env.NODE_ENV}`);
    });
});
