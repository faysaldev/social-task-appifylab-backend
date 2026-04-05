import { Router } from "express";
import reactionController from "./reaction.controller";
import { authMiddleware } from "../../middlewares/auth.middleware";
import validate from "../../middlewares/validation.middleware";
import reactionValidator from "./reaction.validation";

const router = Router();

// Toggle reaction (add/update/remove)
router.post(
  "/",
  authMiddleware,
  validate(reactionValidator.toggleReactionValidation),
  reactionController.toggleReaction
);

// Get reactions for a target (post or comment)
router.get(
  "/:targetType/:targetId",
  authMiddleware,
  reactionController.getReactions
);

export default router;
