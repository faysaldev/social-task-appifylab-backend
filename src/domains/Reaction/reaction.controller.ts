import { Response } from "express";
import reactionService from "./reaction.service";
import { handleError } from "../../lib/errorsHandle";
import httpStatus from "http-status";
import { response } from "../../lib/response";
import { ProtectedRequest } from "../../types/protected-request";

const toggleReaction = async (req: ProtectedRequest, res: Response) => {
  try {
    const { targetType, targetId, type } = req.body;
    const data = await reactionService.toggleReaction(
      req.user!._id,
      targetType,
      targetId,
      type
    );
    res.status(httpStatus.OK).json(
      response({
        message: `Reaction ${data.action}`,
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

const getReactions = async (req: ProtectedRequest, res: Response) => {
  try {
    const { targetType, targetId } = req.params;
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 20;

    const data = await reactionService.getReactions(
      targetType as any,
      targetId,
      page,
      limit
    );
    res.status(httpStatus.OK).json(
      response({
        message: "Reactions fetched successfully",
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

const reactionController = {
  toggleReaction,
  getReactions,
};

export default reactionController;
