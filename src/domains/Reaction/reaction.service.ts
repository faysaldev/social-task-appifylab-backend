import Reaction, { ReactionType, TargetType } from "./reaction.model";
import Post from "../Post/post.model";
import Comment from "../Comment/comment.model";
import Notification from "../Notification/notification.model";

const toggleReaction = async (
  userId: string,
  targetType: TargetType,
  targetId: string,
  reactionType: ReactionType
) => {
  // Check if user already reacted
  const existingReaction = await Reaction.findOne({
    user: userId,
    targetType,
    targetId,
  });

  if (existingReaction) {
    if (existingReaction.type === reactionType) {
      // Same reaction — remove it
      await Reaction.findByIdAndDelete(existingReaction._id);

      // Decrement count
      if (targetType === "post") {
        await Post.findByIdAndUpdate(targetId, {
          $inc: { reactionsCount: -1 },
        });
      } else {
        await Comment.findByIdAndUpdate(targetId, {
          $inc: { reactionsCount: -1 },
        });
      }

      return { action: "removed", reaction: null };
    } else {
      // Different reaction — update it
      existingReaction.type = reactionType;
      await existingReaction.save();
      return { action: "updated", reaction: existingReaction };
    }
  } else {
    // New reaction
    const reaction = new Reaction({
      user: userId,
      targetType,
      targetId,
      type: reactionType,
    });
    await reaction.save();

    // Increment count
    if (targetType === "post") {
      await Post.findByIdAndUpdate(targetId, {
        $inc: { reactionsCount: 1 },
      });
    } else {
      await Comment.findByIdAndUpdate(targetId, {
        $inc: { reactionsCount: 1 },
      });
    }

    // Create notification (don't notify self)
    let targetAuthor: string | null = null;
    if (targetType === "post") {
      const post = await Post.findById(targetId);
      targetAuthor = post?.author.toString() || null;
    } else {
      const comment = await Comment.findById(targetId);
      targetAuthor = comment?.author.toString() || null;
    }

    if (targetAuthor && targetAuthor !== userId) {
      await Notification.create({
        recipient: targetAuthor,
        sender: userId,
        type: "reaction",
        referenceId: targetId,
        referenceModel: targetType === "post" ? "Post" : "Comment",
        message: `reacted with ${reactionType} on your ${targetType}`,
      });
    }

    return { action: "added", reaction };
  }
};

const getReactions = async (
  targetType: TargetType,
  targetId: string,
  page: number = 1,
  limit: number = 20
) => {
  const skip = (page - 1) * limit;

  const reactions = await Reaction.find({ targetType, targetId })
    .populate("user", "firstName lastName profilePicture")
    .sort({ createdAt: -1 })
    .skip(skip)
    .limit(limit);

  const total = await Reaction.countDocuments({ targetType, targetId });

  // Group by type for summary
  const summary = await Reaction.aggregate([
    {
      $match: {
        targetType,
        targetId: new (require("mongoose").Types.ObjectId)(targetId),
      },
    },
    { $group: { _id: "$type", count: { $sum: 1 } } },
  ]);

  return {
    reactions,
    summary: summary.reduce(
      (acc, item) => ({ ...acc, [item._id]: item.count }),
      {}
    ),
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    },
  };
};

const reactionService = {
  toggleReaction,
  getReactions,
};

export default reactionService;
