import express from "express";
import ApiResponse from "../utils/ApiResponse.js";

const router = express.Router();

/**
 * GET /api/health
 * A simple health-check endpoint.
 * Useful for deployment platforms (Railway, Render, Docker) to confirm
 * the server is alive. Also great for debugging during development.
 */
router.get("/health", (req, res) => {
    res.status(200).json(
        new ApiResponse(200, { status: "ok", uptime: process.uptime() }, "Server is healthy")
    );
});

export default router;
