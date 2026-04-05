import { Response } from "express";
import postService from "./post.service";
import { handleError } from "../../lib/errorsHandle";
import httpStatus from "http-status";
import { response } from "../../lib/response";
import { ProtectedRequest } from "../../types/protected-request";
import { uploadToCloudinary } from "../../config/cloudinary";
import fs from "fs";

const createPost = async (req: ProtectedRequest, res: Response) => {
  try {
    const { text, visibility } = req.body;
    let image = "";

    if (req.file) {
      const result = await uploadToCloudinary(
        req.file.path,
        "social/posts"
      );
      image = result.url;
      fs.unlinkSync(req.file.path);
    }

    if (!text && !image) {
      return res
        .status(400)
        .json({ error: "Post must have either text or an image" });
    }

    const post = await postService.createPost({
      author: req.user!._id,
      text,
      image,
      visibility,
    });

    res.status(httpStatus.CREATED).json(
      response({
        message: "Post created successfully",
        status: "OK",
        statusCode: httpStatus.CREATED,
        data: post!,
      })
    );
  } catch (error) {
    const handledError = handleError(error);
    res.status(500).json({ error: handledError.message });
  }
};

const deletePost = async (req: ProtectedRequest, res: Response) => {
  try {
    const data = await postService.deletePost(
      req.params.postId,
      req.user!._id
    );
    res.status(httpStatus.OK).json(
      response({
        message: "Post deleted successfully",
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

const getPostById = async (req: ProtectedRequest, res: Response) => {
  try {
    const post = await postService.getPostById(
      req.params.postId,
      req.user!._id
    );
    res.status(httpStatus.OK).json(
      response({
        message: "Post fetched successfully",
        status: "OK",
        statusCode: httpStatus.OK,
        data: post,
      })
    );
  } catch (error) {
    const handledError = handleError(error);
    res.status(400).json({ error: handledError.message });
  }
};

const getFeed = async (req: ProtectedRequest, res: Response) => {
  try {
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 20;

    const data = await postService.getFeed(req.user!._id, page, limit);
    res.status(httpStatus.OK).json(
      response({
        message: "Feed fetched successfully",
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

const getUserPosts = async (req: ProtectedRequest, res: Response) => {
  try {
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 20;

    const data = await postService.getUserPosts(
      req.params.userId,
      req.user!._id,
      page,
      limit
    );
    res.status(httpStatus.OK).json(
      response({
        message: "User posts fetched successfully",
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

const toggleVisibility = async (
  req: ProtectedRequest,
  res: Response
) => {
  try {
    const post = await postService.toggleVisibility(
      req.params.postId,
      req.user!._id
    );
    res.status(httpStatus.OK).json(
      response({
        message: `Post is now ${post.visibility}`,
        status: "OK",
        statusCode: httpStatus.OK,
        data: post,
      })
    );
  } catch (error) {
    const handledError = handleError(error);
    res.status(400).json({ error: handledError.message });
  }
};

const sharePost = async (req: ProtectedRequest, res: Response) => {
  try {
    const post = await postService.sharePost(
      req.params.postId,
      req.user!._id,
      req.body.text
    );
    res.status(httpStatus.CREATED).json(
      response({
        message: "Post shared successfully",
        status: "OK",
        statusCode: httpStatus.CREATED,
        data: post!,
      })
    );
  } catch (error) {
    const handledError = handleError(error);
    res.status(400).json({ error: handledError.message });
  }
};

const postController = {
  createPost,
  deletePost,
  getPostById,
  getFeed,
  getUserPosts,
  toggleVisibility,
  sharePost,
};

export default postController;
