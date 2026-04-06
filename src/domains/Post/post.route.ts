import { Router } from "express";
import postController from "./post.controller";
import { authMiddleware } from "../../middlewares/auth.middleware";
import { cloudinaryUpload } from "../../middlewares/fileUpload.middleware";
import validate from "../../middlewares/validation.middleware";
import postValidator from "./post.validation";

const router = Router();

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
  cloudinaryUpload.single("image"),
  validate(postValidator.createPostValidation),
  postController.createPost
);

// Share a post
router.post(
  "/:postId/share",
  authMiddleware,
  validate(postValidator.sharePostValidation),
  postController.sharePost
);

// Toggle post visibility (public/private)
router.patch(
  "/:postId/visibility",
  authMiddleware,
  postController.toggleVisibility
);

// Delete post
router.delete("/:postId", authMiddleware, postController.deletePost);

export default router;
