import { Router } from "express";
import storyController from "./story.controller";
import { authMiddleware } from "../../middlewares/auth.middleware";
import localUpload from "../../middlewares/fileUpload.middleware";

const router = Router();
const UPLOAD_DIR = "./public/uploads/stories";

// Get stories feed (own + friends' stories)
router.get("/feed", authMiddleware, storyController.getStoriesFeed);

// Get own stories
router.get("/me", authMiddleware, storyController.getMyStories);

// Get story viewers (author only)
router.get(
  "/:storyId/viewers",
  authMiddleware,
  storyController.getStoryViewers
);

// Create story (image upload)
router.post(
  "/",
  authMiddleware,
  localUpload(UPLOAD_DIR).single("image"),
  storyController.createStory
);

// View a story (marks as viewed)
router.post(
  "/:storyId/view",
  authMiddleware,
  storyController.viewStory
);

// Delete a story
router.delete(
  "/:storyId",
  authMiddleware,
  storyController.deleteStory
);

export default router;
