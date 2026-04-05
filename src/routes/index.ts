import { Router } from "express";
import authRoutes from "../domains/Auth/auth.route";
import userRoutes from "../domains/User/user.route";
import postRoutes from "../domains/Post/post.route";
import reactionRoutes from "../domains/Reaction/reaction.route";
import commentRoutes from "../domains/Comment/comment.route";
import saveRoutes from "../domains/Save/save.route";
import friendRoutes from "../domains/Friend/friend.route";
import notificationRoutes from "../domains/Notification/notification.route";
import storyRoutes from "../domains/Story/story.route";

const router = Router();

router.use("/auth", authRoutes);
router.use("/users", userRoutes);
router.use("/posts", postRoutes);
router.use("/reactions", reactionRoutes);
router.use("/comments", commentRoutes);
router.use("/saved", saveRoutes);
router.use("/friends", friendRoutes);
router.use("/notifications", notificationRoutes);
router.use("/stories", storyRoutes);

export default router;
