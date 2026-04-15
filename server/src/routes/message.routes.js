import { Router } from "express";
import protect from "../middleware/protect.js";
import { getMessages, sendMessage } from "../controllers/message.controller.js";

const router = Router();

router.get("/:userId", protect, getMessages);
router.post("/:userId", protect, sendMessage);

export default router;
