import { Response } from "express";
import commentService from "./comment.service";
import { handleError } from "../../lib/errorsHandle";
import httpStatus from "http-status";
import { response } from "../../lib/response";
import { ProtectedRequest } from "../../types/protected-request";

const addComment = async (req: ProtectedRequest, res: Response) => {
  try {
    const comment = await commentService.addComment(
      req.user!._id,
      req.params.postId,
      req.body.text
    );
    res.status(httpStatus.CREATED).json(
      response({
        message: "Comment added successfully",
        status: "OK",
        statusCode: httpStatus.CREATED,
        data: comment!,
      })
    );
  } catch (error) {
    const handledError = handleError(error);
    res.status(400).json({ error: handledError.message });
  }
};

const addReply = async (req: ProtectedRequest, res: Response) => {
  try {
    const reply = await commentService.addReply(
      req.user!._id,
      req.params.postId,
      req.params.commentId,
      req.body.text
    );
    res.status(httpStatus.CREATED).json(
      response({
        message: "Reply added successfully",
        status: "OK",
        statusCode: httpStatus.CREATED,
        data: reply!,
      })
    );
  } catch (error) {
    const handledError = handleError(error);
    res.status(400).json({ error: handledError.message });
  }
};

const getComments = async (req: ProtectedRequest, res: Response) => {
  try {
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 20;

    const data = await commentService.getComments(
      req.params.postId,
      page,
      limit
    );
    res.status(httpStatus.OK).json(
      response({
        message: "Comments fetched successfully",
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

const getReplies = async (req: ProtectedRequest, res: Response) => {
  try {
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 20;

    const data = await commentService.getReplies(
      req.params.commentId,
      page,
      limit
    );
    res.status(httpStatus.OK).json(
      response({
        message: "Replies fetched successfully",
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

const deleteComment = async (req: ProtectedRequest, res: Response) => {
  try {
    const data = await commentService.deleteComment(
      req.params.commentId,
      req.user!._id
    );
    res.status(httpStatus.OK).json(
      response({
        message: "Comment deleted successfully",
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

const commentController = {
  addComment,
  addReply,
  getComments,
  getReplies,
  deleteComment,
};

export default commentController;
