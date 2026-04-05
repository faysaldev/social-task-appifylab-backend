import { Response } from "express";
import friendService from "./friend.service";
import { handleError } from "../../lib/errorsHandle";
import httpStatus from "http-status";
import { response } from "../../lib/response";
import { ProtectedRequest } from "../../types/protected-request";

const sendRequest = async (req: ProtectedRequest, res: Response) => {
  try {
    const data = await friendService.sendRequest(
      req.user!._id,
      req.params.userId
    );
    res.status(httpStatus.CREATED).json(
      response({
        message: "Friend request sent",
        status: "OK",
        statusCode: httpStatus.CREATED,
        data,
      })
    );
  } catch (error) {
    const handledError = handleError(error);
    res.status(400).json({ error: handledError.message });
  }
};

const acceptRequest = async (req: ProtectedRequest, res: Response) => {
  try {
    const data = await friendService.acceptRequest(
      req.params.requestId,
      req.user!._id
    );
    res.status(httpStatus.OK).json(
      response({
        message: "Friend request accepted",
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

const rejectRequest = async (req: ProtectedRequest, res: Response) => {
  try {
    const data = await friendService.rejectRequest(
      req.params.requestId,
      req.user!._id
    );
    res.status(httpStatus.OK).json(
      response({
        message: "Friend request rejected",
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

const unfriend = async (req: ProtectedRequest, res: Response) => {
  try {
    const data = await friendService.unfriend(
      req.params.friendshipId,
      req.user!._id
    );
    res.status(httpStatus.OK).json(
      response({
        message: "Unfriended successfully",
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

const getFriends = async (req: ProtectedRequest, res: Response) => {
  try {
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 20;

    const data = await friendService.getFriends(
      req.user!._id,
      page,
      limit
    );
    res.status(httpStatus.OK).json(
      response({
        message: "Friends fetched successfully",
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

const getPendingRequests = async (
  req: ProtectedRequest,
  res: Response
) => {
  try {
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 20;

    const data = await friendService.getPendingRequests(
      req.user!._id,
      page,
      limit
    );
    res.status(httpStatus.OK).json(
      response({
        message: "Pending requests fetched successfully",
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

const getSentRequests = async (
  req: ProtectedRequest,
  res: Response
) => {
  try {
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 20;

    const data = await friendService.getSentRequests(
      req.user!._id,
      page,
      limit
    );
    res.status(httpStatus.OK).json(
      response({
        message: "Sent requests fetched successfully",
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

const getFriendshipStatus = async (
  req: ProtectedRequest,
  res: Response
) => {
  try {
    const data = await friendService.getFriendshipStatus(
      req.user!._id,
      req.params.userId
    );
    res.status(httpStatus.OK).json(
      response({
        message: "Friendship status fetched",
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

const friendController = {
  sendRequest,
  acceptRequest,
  rejectRequest,
  unfriend,
  getFriends,
  getPendingRequests,
  getSentRequests,
  getFriendshipStatus,
};

export default friendController;
