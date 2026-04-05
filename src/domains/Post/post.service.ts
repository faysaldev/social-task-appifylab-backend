import Post from "./post.model";
import Reaction from "../Reaction/reaction.model";
import Save from "../Save/save.model";
import { Types } from "mongoose";

const createPost = async (data: {
  author: string;
  text?: string;
  image?: string;
  visibility?: string;
}) => {
  const post = new Post(data);
  await post.save();
  return await Post.findById(post._id).populate(
    "author",
    "firstName lastName profilePicture"
  );
};

const deletePost = async (postId: string, userId: string) => {
  const post = await Post.findById(postId);
  if (!post) throw new Error("Post not found");
  if (post.author.toString() !== userId) {
    throw new Error("You can only delete your own posts");
  }

  // Clean up related data
  await Reaction.deleteMany({ targetId: postId });
  await Save.deleteMany({ post: postId });
  await Post.findByIdAndDelete(postId);

  return { message: "Post deleted successfully" };
};

const getPostById = async (postId: string, currentUserId: string) => {
  const post = await Post.findById(postId)
    .populate("author", "firstName lastName profilePicture")
    .populate({
      path: "sharedFrom",
      populate: {
        path: "author",
        select: "firstName lastName profilePicture",
      },
    });

  if (!post) throw new Error("Post not found");

  // Check visibility
  if (
    post.visibility === "private" &&
    post.author._id.toString() !== currentUserId
  ) {
    throw new Error("This post is private");
  }

  // Check if current user has reacted and saved
  const userReaction = await Reaction.findOne({
    user: currentUserId,
    targetType: "post",
    targetId: postId,
  });

  const isSaved = await Save.exists({
    user: currentUserId,
    post: postId,
  });

  return {
    ...post.toObject(),
    userReaction: userReaction ? userReaction.type : null,
    isSaved: !!isSaved,
  };
};

const getFeed = async (
  currentUserId: string,
  page: number = 1,
  limit: number = 20
) => {
  const skip = (page - 1) * limit;

  const posts = await Post.find({
    $or: [
      { visibility: "public" },
      { author: currentUserId }, // User's own private posts
    ],
  })
    .sort({ createdAt: -1 })
    .skip(skip)
    .limit(limit)
    .populate("author", "firstName lastName profilePicture")
    .populate({
      path: "sharedFrom",
      populate: {
        path: "author",
        select: "firstName lastName profilePicture",
      },
    });

  // Get user reactions and save status for all posts
  const postIds = posts.map((p) => p._id);
  const userReactions = await Reaction.find({
    user: currentUserId,
    targetType: "post",
    targetId: { $in: postIds },
  });

  const savedPosts = await Save.find({
    user: currentUserId,
    post: { $in: postIds },
  });

  const reactionMap = new Map(
    userReactions.map((r) => [r.targetId.toString(), r.type])
  );
  const savedMap = new Set(savedPosts.map((s) => s.post.toString()));

  const postsWithMeta = posts.map((post) => ({
    ...post.toObject(),
    userReaction: reactionMap.get(post._id.toString()) || null,
    isSaved: savedMap.has(post._id.toString()),
  }));

  const total = await Post.countDocuments({
    $or: [{ visibility: "public" }, { author: currentUserId }],
  });

  return {
    posts: postsWithMeta,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    },
  };
};

const getUserPosts = async (
  userId: string,
  currentUserId: string,
  page: number = 1,
  limit: number = 20
) => {
  const skip = (page - 1) * limit;

  const filter: any = { author: userId };
  // If viewing another user's profile, only show public posts
  if (userId !== currentUserId) {
    filter.visibility = "public";
  }

  const posts = await Post.find(filter)
    .sort({ createdAt: -1 })
    .skip(skip)
    .limit(limit)
    .populate("author", "firstName lastName profilePicture")
    .populate({
      path: "sharedFrom",
      populate: {
        path: "author",
        select: "firstName lastName profilePicture",
      },
    });

  const postIds = posts.map((p) => p._id);
  const userReactions = await Reaction.find({
    user: currentUserId,
    targetType: "post",
    targetId: { $in: postIds },
  });

  const savedPosts = await Save.find({
    user: currentUserId,
    post: { $in: postIds },
  });

  const reactionMap = new Map(
    userReactions.map((r) => [r.targetId.toString(), r.type])
  );
  const savedMap = new Set(savedPosts.map((s) => s.post.toString()));

  const postsWithMeta = posts.map((post) => ({
    ...post.toObject(),
    userReaction: reactionMap.get(post._id.toString()) || null,
    isSaved: savedMap.has(post._id.toString()),
  }));

  const total = await Post.countDocuments(filter);

  return {
    posts: postsWithMeta,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    },
  };
};

const toggleVisibility = async (postId: string, userId: string) => {
  const post = await Post.findById(postId);
  if (!post) throw new Error("Post not found");
  if (post.author.toString() !== userId) {
    throw new Error("You can only modify your own posts");
  }

  post.visibility = post.visibility === "public" ? "private" : "public";
  await post.save();

  return post;
};

const sharePost = async (
  postId: string,
  userId: string,
  text?: string
) => {
  const originalPost = await Post.findById(postId);
  if (!originalPost) throw new Error("Post not found");
  if (originalPost.visibility === "private") {
    throw new Error("Cannot share a private post");
  }

  // Create a share (new post referencing the original)
  const sharedPost = new Post({
    author: userId,
    text: text || "",
    sharedFrom: originalPost.sharedFrom || originalPost._id, // Always reference the original
    visibility: "public",
  });
  await sharedPost.save();

  // Increment share count on original
  await Post.findByIdAndUpdate(originalPost._id, {
    $inc: { sharesCount: 1 },
  });

  return await Post.findById(sharedPost._id)
    .populate("author", "firstName lastName profilePicture")
    .populate({
      path: "sharedFrom",
      populate: {
        path: "author",
        select: "firstName lastName profilePicture",
      },
    });
};

const postService = {
  createPost,
  deletePost,
  getPostById,
  getFeed,
  getUserPosts,
  toggleVisibility,
  sharePost,
};

export default postService;
