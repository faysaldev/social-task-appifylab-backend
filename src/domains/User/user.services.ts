import User from "./user.model";

const getUserById = async (userId: string) => {
  return await User.findById(userId).select("-password");
};

const getProfile = async (userId: string) => {
  return await User.findById(userId).select("-password");
};

const updateProfile = async (userId: string, updates: any) => {
  // Only allow specific fields to be updated
  const allowedFields = [
    "firstName",
    "lastName",
    "bio",
    "workAt",
    "position",
    "currentCity",
    "hometown",
    "relationshipStatus",
  ];

  const filteredUpdates: Record<string, any> = {};
  for (const key of allowedFields) {
    if (updates[key] !== undefined) {
      filteredUpdates[key] = updates[key];
    }
  }

  return await User.findByIdAndUpdate(userId, filteredUpdates, {
    new: true,
  }).select("-password");
};

const updateProfilePicture = async (userId: string, imageUrl: string) => {
  return await User.findByIdAndUpdate(
    userId,
    { profilePicture: imageUrl },
    { new: true }
  ).select("-password");
};

const updateCoverPicture = async (userId: string, imageUrl: string) => {
  return await User.findByIdAndUpdate(
    userId,
    { coverPicture: imageUrl },
    { new: true }
  ).select("-password");
};

const searchUsers = async (query: string, currentUserId: string) => {
  const regex = new RegExp(query, "i");
  return await User.find({
    _id: { $ne: currentUserId },
    $or: [
      { firstName: regex },
      { lastName: regex },
      { email: regex },
    ],
  })
    .select("firstName lastName email profilePicture")
    .limit(20);
};

const getAllUsers = async (currentUserId: string) => {
  return await User.find({ _id: { $ne: currentUserId } })
    .select("firstName lastName email profilePicture")
    .limit(50);
};

const userService = {
  getUserById,
  getProfile,
  updateProfile,
  updateProfilePicture,
  updateCoverPicture,
  searchUsers,
  getAllUsers,
};

export default userService;
