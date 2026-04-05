import Comment from "./comment.model";
import Post from "../Post/post.model";
import Notification from "../Notification/notification.model";

const addComment = async (
  userId: string,
  postId: string,
  text: string
) => {
  // Verify post exists
  const post = await Post.findById(postId);
  if (!post) throw new Error("Post not found");

  const comment = new Comment({
    author: userId,
    post: postId,
    text,
  });
  await comment.save();

  // Increment post comment count
  await Post.findByIdAndUpdate(postId, { $inc: { commentsCount: 1 } });

  // Send notification (don't notify self)
  if (post.author.toString() !== userId) {
    await Notification.create({
      recipient: post.author,
      sender: userId,
      type: "comment",
      referenceId: post._id,
      referenceModel: "Post",
      message: "commented on your post",
    });
  }

  return await Comment.findById(comment._id).populate(
    "author",
    "firstName lastName profilePicture"
  );
};

const addReply = async (
  userId: string,
  postId: string,
  parentCommentId: string,
  text: string
) => {
  // Verify parent comment exists
  const parentComment = await Comment.findById(parentCommentId);
  if (!parentComment) throw new Error("Comment not found");

  const reply = new Comment({
    author: userId,
    post: postId,
    parentComment: parentCommentId,
    text,
  });
  await reply.save();

  // Increment reply count on parent comment
  await Comment.findByIdAndUpdate(parentCommentId, {
    $inc: { repliesCount: 1 },
  });

  // Also increment post comment count
  await Post.findByIdAndUpdate(postId, { $inc: { commentsCount: 1 } });

  // Send notification to comment author (don't notify self)
  if (parentComment.author.toString() !== userId) {
    await Notification.create({
      recipient: parentComment.author,
      sender: userId,
      type: "reply",
      referenceId: parentComment._id,
      referenceModel: "Comment",
      message: "replied to your comment",
    });
  }

  return await Comment.findById(reply._id).populate(
    "author",
    "firstName lastName profilePicture"
  );
};

const getComments = async (
  postId: string,
  page: number = 1,
  limit: number = 20
) => {
  const skip = (page - 1) * limit;

  // Get top-level comments only (parentComment is null)
  const comments = await Comment.find({ post: postId, parentComment: null })
    .populate("author", "firstName lastName profilePicture")
    .sort({ createdAt: -1 })
    .skip(skip)
    .limit(limit);

  const total = await Comment.countDocuments({
    post: postId,
    parentComment: null,
  });

  return {
    comments,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    },
  };
};

const getReplies = async (
  commentId: string,
  page: number = 1,
  limit: number = 20
) => {
  const skip = (page - 1) * limit;

  const replies = await Comment.find({ parentComment: commentId })
    .populate("author", "firstName lastName profilePicture")
    .sort({ createdAt: 1 }) // Oldest first for replies
    .skip(skip)
    .limit(limit);

  const total = await Comment.countDocuments({
    parentComment: commentId,
  });

  return {
    replies,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    },
  };
};

const deleteComment = async (commentId: string, userId: string) => {
  const comment = await Comment.findById(commentId);
  if (!comment) throw new Error("Comment not found");
  if (comment.author.toString() !== userId) {
    throw new Error("You can only delete your own comments");
  }

  // If it's a top-level comment, delete all replies too
  if (!comment.parentComment) {
    const repliesCount = await Comment.countDocuments({
      parentComment: commentId,
    });
    await Comment.deleteMany({ parentComment: commentId });

    // Decrement post comment count (comment + its replies)
    await Post.findByIdAndUpdate(comment.post, {
      $inc: { commentsCount: -(1 + repliesCount) },
    });
  } else {
    // It's a reply — decrement parent's reply count
    await Comment.findByIdAndUpdate(comment.parentComment, {
      $inc: { repliesCount: -1 },
    });
    await Post.findByIdAndUpdate(comment.post, {
      $inc: { commentsCount: -1 },
    });
  }

  await Comment.findByIdAndDelete(commentId);

  return { message: "Comment deleted successfully" };
};

const commentService = {
  addComment,
  addReply,
  getComments,
  getReplies,
  deleteComment,
};

export default commentService;
