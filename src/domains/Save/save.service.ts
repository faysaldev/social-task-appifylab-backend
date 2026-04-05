import Save from "./save.model";

const toggleSave = async (userId: string, postId: string) => {
  const existing = await Save.findOne({ user: userId, post: postId });

  if (existing) {
    await Save.findByIdAndDelete(existing._id);
    return { action: "unsaved", saved: false };
  } else {
    await Save.create({ user: userId, post: postId });
    return { action: "saved", saved: true };
  }
};

const getSavedPosts = async (
  userId: string,
  page: number = 1,
  limit: number = 20
) => {
  const skip = (page - 1) * limit;

  const savedPosts = await Save.find({ user: userId })
    .populate({
      path: "post",
      populate: {
        path: "author",
        select: "firstName lastName profilePicture",
      },
    })
    .sort({ createdAt: -1 })
    .skip(skip)
    .limit(limit);

  const total = await Save.countDocuments({ user: userId });

  return {
    savedPosts: savedPosts.map((s) => s.post),
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    },
  };
};

const saveService = {
  toggleSave,
  getSavedPosts,
};

export default saveService;
