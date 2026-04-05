import { Response } from "express";
import userService from "./user.services";
import { handleError } from "../../lib/errorsHandle";
import httpStatus from "http-status";
import { response } from "../../lib/response";
import { ProtectedRequest } from "../../types/protected-request";
import { uploadToCloudinary } from "../../config/cloudinary";
import fs from "fs";

const getProfile = async (req: ProtectedRequest, res: Response) => {
  try {
    const user = await userService.getProfile(req.user!._id);
    res.status(httpStatus.OK).json(
      response({
        message: "Profile fetched successfully",
        status: "OK",
        statusCode: httpStatus.OK,
        data: user!,
      })
    );
  } catch (error) {
    const handledError = handleError(error);
    res.status(500).json({ error: handledError.message });
  }
};

const getUserById = async (req: ProtectedRequest, res: Response) => {
  try {
    const user = await userService.getUserById(req.params.userId);
    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }
    res.status(httpStatus.OK).json(
      response({
        message: "User fetched successfully",
        status: "OK",
        statusCode: httpStatus.OK,
        data: user,
      })
    );
  } catch (error) {
    const handledError = handleError(error);
    res.status(500).json({ error: handledError.message });
  }
};

const updateProfile = async (req: ProtectedRequest, res: Response) => {
  try {
    const user = await userService.updateProfile(req.user!._id, req.body);
    res.status(httpStatus.OK).json(
      response({
        message: "Profile updated successfully",
        status: "OK",
        statusCode: httpStatus.OK,
        data: user!,
      })
    );
  } catch (error) {
    const handledError = handleError(error);
    res.status(500).json({ error: handledError.message });
  }
};

const updateProfilePicture = async (
  req: ProtectedRequest,
  res: Response
) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: "Image file is required" });
    }

    const result = await uploadToCloudinary(
      req.file.path,
      "social/profile-pictures"
    );

    // Clean up local file
    fs.unlinkSync(req.file.path);

    const user = await userService.updateProfilePicture(
      req.user!._id,
      result.url
    );
    res.status(httpStatus.OK).json(
      response({
        message: "Profile picture updated successfully",
        status: "OK",
        statusCode: httpStatus.OK,
        data: user!,
      })
    );
  } catch (error) {
    const handledError = handleError(error);
    res.status(500).json({ error: handledError.message });
  }
};

const updateCoverPicture = async (
  req: ProtectedRequest,
  res: Response
) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: "Image file is required" });
    }

    const result = await uploadToCloudinary(
      req.file.path,
      "social/cover-pictures"
    );

    // Clean up local file
    fs.unlinkSync(req.file.path);

    const user = await userService.updateCoverPicture(
      req.user!._id,
      result.url
    );
    res.status(httpStatus.OK).json(
      response({
        message: "Cover picture updated successfully",
        status: "OK",
        statusCode: httpStatus.OK,
        data: user!,
      })
    );
  } catch (error) {
    const handledError = handleError(error);
    res.status(500).json({ error: handledError.message });
  }
};

const searchUsers = async (req: ProtectedRequest, res: Response) => {
  try {
    const query = req.query.q as string;
    if (!query) {
      return res.status(400).json({ error: "Search query is required" });
    }

    const users = await userService.searchUsers(query, req.user!._id);
    res.status(httpStatus.OK).json(
      response({
        message: "Search results",
        status: "OK",
        statusCode: httpStatus.OK,
        data: users,
      })
    );
  } catch (error) {
    const handledError = handleError(error);
    res.status(500).json({ error: handledError.message });
  }
};

const getAllUsers = async (req: ProtectedRequest, res: Response) => {
  try {
    const users = await userService.getAllUsers(req.user!._id);
    res.status(httpStatus.OK).json(
      response({
        message: "Users fetched successfully",
        status: "OK",
        statusCode: httpStatus.OK,
        data: users,
      })
    );
  } catch (error) {
    const handledError = handleError(error);
    res.status(500).json({ error: handledError.message });
  }
};

const userController = {
  getProfile,
  getUserById,
  updateProfile,
  updateProfilePicture,
  updateCoverPicture,
  searchUsers,
  getAllUsers,
};

export default userController;
