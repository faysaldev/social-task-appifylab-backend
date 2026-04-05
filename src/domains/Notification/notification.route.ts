import { Router } from "express";
import notificationController from "./notification.controller";
import { authMiddleware } from "../../middlewares/auth.middleware";

const router = Router();

// Get all notifications (paginated)
router.get("/", authMiddleware, notificationController.getNotifications);

// Get unread notification count
router.get(
  "/unread-count",
  authMiddleware,
  notificationController.getUnreadCount
);

// Mark single notification as read
router.patch(
  "/:notificationId/read",
  authMiddleware,
  notificationController.markAsRead
);

// Mark all notifications as read
router.patch(
  "/read-all",
  authMiddleware,
  notificationController.markAllAsRead
);

// Delete a notification
router.delete(
  "/:notificationId",
  authMiddleware,
  notificationController.deleteNotification
);

export default router;
