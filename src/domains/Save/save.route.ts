import { Router } from "express";
import saveController from "./save.controller";
import { authMiddleware } from "../../middlewares/auth.middleware";

const router = Router();

// Get saved posts
router.get("/", authMiddleware, saveController.getSavedPosts);

// Toggle save/unsave a post
router.post("/:postId", authMiddleware, saveController.toggleSave);

export default router;
