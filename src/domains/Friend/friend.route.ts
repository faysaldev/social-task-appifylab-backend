import { Router } from "express";
import friendController from "./friend.controller";
import { authMiddleware } from "../../middlewares/auth.middleware";

const router = Router();

// Get friends list
router.get("/", authMiddleware, friendController.getFriends);

// Get pending friend requests (received)
router.get("/pending", authMiddleware, friendController.getPendingRequests);

// Get sent friend requests
router.get("/sent", authMiddleware, friendController.getSentRequests);

// Get friendship status with a specific user
router.get(
  "/status/:userId",
  authMiddleware,
  friendController.getFriendshipStatus
);

// Send friend request
router.post(
  "/request/:userId",
  authMiddleware,
  friendController.sendRequest
);

// Accept friend request
router.patch(
  "/accept/:requestId",
  authMiddleware,
  friendController.acceptRequest
);

// Reject friend request
router.patch(
  "/reject/:requestId",
  authMiddleware,
  friendController.rejectRequest
);

// Unfriend
router.delete(
  "/:friendshipId",
  authMiddleware,
  friendController.unfriend
);

export default router;
