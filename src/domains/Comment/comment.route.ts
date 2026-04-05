import { Router } from "express";
import commentController from "./comment.controller";
import { authMiddleware } from "../../middlewares/auth.middleware";
import validate from "../../middlewares/validation.middleware";
import commentValidator from "./comment.validation";

const router = Router();

// Get comments for a post
router.get(
  "/post/:postId",
  authMiddleware,
  commentController.getComments
);

// Get replies for a comment
router.get(
  "/:commentId/replies",
  authMiddleware,
  commentController.getReplies
);

// Add comment to a post
router.post(
  "/post/:postId",
  authMiddleware,
  validate(commentValidator.addCommentValidation),
  commentController.addComment
);

// Add reply to a comment
router.post(
  "/post/:postId/reply/:commentId",
  authMiddleware,
  validate(commentValidator.addCommentValidation),
  commentController.addReply
);

// Delete a comment or reply
router.delete(
  "/:commentId",
  authMiddleware,
  commentController.deleteComment
);

export default router;
