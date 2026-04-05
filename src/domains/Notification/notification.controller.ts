import { Response } from "express";
import notificationService from "./notification.service";
import { handleError } from "../../lib/errorsHandle";
import httpStatus from "http-status";
import { response } from "../../lib/response";
import { ProtectedRequest } from "../../types/protected-request";

const getNotifications = async (
  req: ProtectedRequest,
  res: Response
) => {
  try {
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 20;

    const data = await notificationService.getNotifications(
      req.user!._id,
      page,
      limit
    );
    res.status(httpStatus.OK).json(
      response({
        message: "Notifications fetched successfully",
        status: "OK",
        statusCode: httpStatus.OK,
        data,
      })
    );
  } catch (error) {
    const handledError = handleError(error);
    res.status(500).json({ error: handledError.message });
  }
};

const markAsRead = async (req: ProtectedRequest, res: Response) => {
  try {
    const data = await notificationService.markAsRead(
      req.params.notificationId,
      req.user!._id
    );
    res.status(httpStatus.OK).json(
      response({
        message: "Notification marked as read",
        status: "OK",
        statusCode: httpStatus.OK,
        data,
      })
    );
  } catch (error) {
    const handledError = handleError(error);
    res.status(400).json({ error: handledError.message });
  }
};

const markAllAsRead = async (req: ProtectedRequest, res: Response) => {
  try {
    const data = await notificationService.markAllAsRead(req.user!._id);
    res.status(httpStatus.OK).json(
      response({
        message: "All notifications marked as read",
        status: "OK",
        statusCode: httpStatus.OK,
        data,
      })
    );
  } catch (error) {
    const handledError = handleError(error);
    res.status(500).json({ error: handledError.message });
  }
};

const getUnreadCount = async (req: ProtectedRequest, res: Response) => {
  try {
    const data = await notificationService.getUnreadCount(req.user!._id);
    res.status(httpStatus.OK).json(
      response({
        message: "Unread count fetched",
        status: "OK",
        statusCode: httpStatus.OK,
        data,
      })
    );
  } catch (error) {
    const handledError = handleError(error);
    res.status(500).json({ error: handledError.message });
  }
};

const deleteNotification = async (
  req: ProtectedRequest,
  res: Response
) => {
  try {
    const data = await notificationService.deleteNotification(
      req.params.notificationId,
      req.user!._id
    );
    res.status(httpStatus.OK).json(
      response({
        message: "Notification deleted",
        status: "OK",
        statusCode: httpStatus.OK,
        data,
      })
    );
  } catch (error) {
    const handledError = handleError(error);
    res.status(400).json({ error: handledError.message });
  }
};

const notificationController = {
  getNotifications,
  markAsRead,
  markAllAsRead,
  getUnreadCount,
  deleteNotification,
};

export default notificationController;
