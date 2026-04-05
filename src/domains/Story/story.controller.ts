import { Response } from "express";
import storyService from "./story.service";
import { handleError } from "../../lib/errorsHandle";
import httpStatus from "http-status";
import { response } from "../../lib/response";
import { ProtectedRequest } from "../../types/protected-request";
import { uploadToCloudinary } from "../../config/cloudinary";
import fs from "fs";

const createStory = async (req: ProtectedRequest, res: Response) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: "Image is required for a story" });
    }

    const result = await uploadToCloudinary(
      req.file.path,
      "social/stories"
    );
    fs.unlinkSync(req.file.path);

    const story = await storyService.createStory(
      req.user!._id,
      result.url
    );
    res.status(httpStatus.CREATED).json(
      response({
        message: "Story created successfully",
        status: "OK",
        statusCode: httpStatus.CREATED,
        data: story!,
      })
    );
  } catch (error) {
    const handledError = handleError(error);
    res.status(500).json({ error: handledError.message });
  }
};

const getStoriesFeed = async (req: ProtectedRequest, res: Response) => {
  try {
    const data = await storyService.getStoriesFeed(req.user!._id);
    res.status(httpStatus.OK).json(
      response({
        message: "Stories feed fetched successfully",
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

const viewStory = async (req: ProtectedRequest, res: Response) => {
  try {
    const story = await storyService.viewStory(
      req.params.storyId,
      req.user!._id
    );
    res.status(httpStatus.OK).json(
      response({
        message: "Story viewed",
        status: "OK",
        statusCode: httpStatus.OK,
        data: story,
      })
    );
  } catch (error) {
    const handledError = handleError(error);
    res.status(400).json({ error: handledError.message });
  }
};

const deleteStory = async (req: ProtectedRequest, res: Response) => {
  try {
    const data = await storyService.deleteStory(
      req.params.storyId,
      req.user!._id
    );
    res.status(httpStatus.OK).json(
      response({
        message: "Story deleted successfully",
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

const getStoryViewers = async (
  req: ProtectedRequest,
  res: Response
) => {
  try {
    const data = await storyService.getStoryViewers(
      req.params.storyId,
      req.user!._id
    );
    res.status(httpStatus.OK).json(
      response({
        message: "Story viewers fetched",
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

const getMyStories = async (req: ProtectedRequest, res: Response) => {
  try {
    const data = await storyService.getMyStories(req.user!._id);
    res.status(httpStatus.OK).json(
      response({
        message: "Your stories fetched",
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

const storyController = {
  createStory,
  getStoriesFeed,
  viewStory,
  deleteStory,
  getStoryViewers,
  getMyStories,
};

export default storyController;
