import { Router } from "express";
import userController from "./user.controller";
import { authMiddleware } from "../../middlewares/auth.middleware";
import localUpload from "../../middlewares/fileUpload.middleware";
import validate from "../../middlewares/validation.middleware";
import userValidator from "./user.validation";

const router = Router();
const UPLOAD_DIR = "./public/uploads/users";

// Get own profile
router.get("/profile", authMiddleware, userController.getProfile);

// Get all users
router.get("/all", authMiddleware, userController.getAllUsers);

// Search users
router.get("/search", authMiddleware, userController.searchUsers);

// Get user by ID
router.get("/:userId", authMiddleware, userController.getUserById);

// Update own profile
router.patch(
  "/profile",
  authMiddleware,
  validate(userValidator.updateProfileValidation),
  userController.updateProfile
);

// Upload profile picture
router.patch(
  "/profile-picture",
  authMiddleware,
  localUpload(UPLOAD_DIR).single("image"),
  userController.updateProfilePicture
);

// Upload cover picture
router.patch(
  "/cover-picture",
  authMiddleware,
  localUpload(UPLOAD_DIR).single("image"),
  userController.updateCoverPicture
);

export default router;
