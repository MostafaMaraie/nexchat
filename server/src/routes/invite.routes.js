import { Router } from "express";
import protect from "../middleware/protect.js";
import { createInvite, getInvite } from "../controllers/invite.controller.js";

const router = Router();

// Public — anyone (including unauthenticated visitors) can preview an invite
router.get("/:token", getInvite);

// Protected — only logged-in users can generate invite links
router.post("/", protect, createInvite);

export default router;
