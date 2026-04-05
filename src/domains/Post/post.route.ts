import { Router } from "express";
import postController from "./post.controller";
import { authMiddleware } from "../../middlewares/auth.middleware";
import localUpload from "../../middlewares/fileUpload.middleware";

const router = Router();
const UPLOAD_DIR = "./public/uploads/posts";

// Get feed (paginated)
router.get("/feed", authMiddleware, postController.getFeed);

// Get single post
router.get("/:postId", authMiddleware, postController.getPostById);

// Get user's posts
router.get("/user/:userId", authMiddleware, postController.getUserPosts);

// Create post (with optional image)
router.post(
  "/",
  authMiddleware,
  localUpload(UPLOAD_DIR).single("image"),
  postController.createPost
);

// Share a post
router.post("/:postId/share", authMiddleware, postController.sharePost);

// Toggle post visibility (public/private)
router.patch(
  "/:postId/visibility",
  authMiddleware,
  postController.toggleVisibility
);

// Delete post
router.delete("/:postId", authMiddleware, postController.deletePost);

export default router;
