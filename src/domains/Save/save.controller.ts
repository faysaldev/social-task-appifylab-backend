import { Response } from "express";
import saveService from "./save.service";
import { handleError } from "../../lib/errorsHandle";
import httpStatus from "http-status";
import { response } from "../../lib/response";
import { ProtectedRequest } from "../../types/protected-request";

const toggleSave = async (req: ProtectedRequest, res: Response) => {
  try {
    const data = await saveService.toggleSave(
      req.user!._id,
      req.params.postId
    );
    res.status(httpStatus.OK).json(
      response({
        message: `Post ${data.action}`,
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

const getSavedPosts = async (req: ProtectedRequest, res: Response) => {
  try {
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 20;

    const data = await saveService.getSavedPosts(
      req.user!._id,
      page,
      limit
    );
    res.status(httpStatus.OK).json(
      response({
        message: "Saved posts fetched successfully",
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

const saveController = {
  toggleSave,
  getSavedPosts,
};

export default saveController;
