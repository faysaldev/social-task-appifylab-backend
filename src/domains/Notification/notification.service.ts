import Notification from "./notification.model";

const getNotifications = async (
  userId: string,
  page: number = 1,
  limit: number = 20
) => {
  const skip = (page - 1) * limit;

  const notifications = await Notification.find({ recipient: userId })
    .populate("sender", "firstName lastName profilePicture")
    .sort({ createdAt: -1 })
    .skip(skip)
    .limit(limit);

  const total = await Notification.countDocuments({ recipient: userId });
  const unreadCount = await Notification.countDocuments({
    recipient: userId,
    isRead: false,
  });

  return {
    notifications,
    unreadCount,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    },
  };
};

const markAsRead = async (notificationId: string, userId: string) => {
  const notification = await Notification.findById(notificationId);
  if (!notification) throw new Error("Notification not found");
  if (notification.recipient.toString() !== userId) {
    throw new Error("Unauthorized");
  }

  notification.isRead = true;
  await notification.save();
  return notification;
};

const markAllAsRead = async (userId: string) => {
  await Notification.updateMany(
    { recipient: userId, isRead: false },
    { isRead: true }
  );
  return { message: "All notifications marked as read" };
};

const getUnreadCount = async (userId: string) => {
  const count = await Notification.countDocuments({
    recipient: userId,
    isRead: false,
  });
  return { unreadCount: count };
};

const deleteNotification = async (
  notificationId: string,
  userId: string
) => {
  const notification = await Notification.findById(notificationId);
  if (!notification) throw new Error("Notification not found");
  if (notification.recipient.toString() !== userId) {
    throw new Error("Unauthorized");
  }

  await Notification.findByIdAndDelete(notificationId);
  return { message: "Notification deleted" };
};

const notificationService = {
  getNotifications,
  markAsRead,
  markAllAsRead,
  getUnreadCount,
  deleteNotification,
};

export default notificationService;
