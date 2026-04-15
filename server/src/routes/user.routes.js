import { Router } from "express";
import protect from "../middleware/protect.js";
import { getUsers } from "../controllers/user.controller.js";

const router = Router();

router.get("/", protect, getUsers);

export default router;
