import Friend from "./friend.model";
import Notification from "../Notification/notification.model";

const sendRequest = async (requesterId: string, recipientId: string) => {
  if (requesterId === recipientId) {
    throw new Error("You cannot send a friend request to yourself");
  }

  // Check if a friendship already exists in either direction
  const existing = await Friend.findOne({
    $or: [
      { requester: requesterId, recipient: recipientId },
      { requester: recipientId, recipient: requesterId },
    ],
  });

  if (existing) {
    if (existing.status === "pending") {
      throw new Error("Friend request already pending");
    }
    if (existing.status === "accepted") {
      throw new Error("You are already friends");
    }
    if (existing.status === "rejected") {
      // Allow re-sending if previously rejected
      existing.status = "pending";
      existing.requester = requesterId as any;
      existing.recipient = recipientId as any;
      await existing.save();

      // Send notification
      await Notification.create({
        recipient: recipientId,
        sender: requesterId,
        type: "friend_request",
        referenceId: existing._id,
        referenceModel: "Friend",
        message: "sent you a friend request",
      });

      return existing;
    }
  }

  const friendRequest = new Friend({
    requester: requesterId,
    recipient: recipientId,
    status: "pending",
  });
  await friendRequest.save();

  // Send notification
  await Notification.create({
    recipient: recipientId,
    sender: requesterId,
    type: "friend_request",
    referenceId: friendRequest._id,
    referenceModel: "Friend",
    message: "sent you a friend request",
  });

  return friendRequest;
};

const acceptRequest = async (requestId: string, userId: string) => {
  const request = await Friend.findById(requestId);
  if (!request) throw new Error("Friend request not found");
  if (request.recipient.toString() !== userId) {
    throw new Error("You can only accept requests sent to you");
  }
  if (request.status !== "pending") {
    throw new Error("This request is no longer pending");
  }

  request.status = "accepted";
  await request.save();

  // Notify the requester
  await Notification.create({
    recipient: request.requester,
    sender: userId,
    type: "friend_accept",
    referenceId: request._id,
    referenceModel: "Friend",
    message: "accepted your friend request",
  });

  return request;
};

const rejectRequest = async (requestId: string, userId: string) => {
  const request = await Friend.findById(requestId);
  if (!request) throw new Error("Friend request not found");
  if (request.recipient.toString() !== userId) {
    throw new Error("You can only reject requests sent to you");
  }
  if (request.status !== "pending") {
    throw new Error("This request is no longer pending");
  }

  request.status = "rejected";
  await request.save();

  return request;
};

const unfriend = async (friendshipId: string, userId: string) => {
  const friendship = await Friend.findById(friendshipId);
  if (!friendship) throw new Error("Friendship not found");

  const isParty =
    friendship.requester.toString() === userId ||
    friendship.recipient.toString() === userId;
  if (!isParty) {
    throw new Error("You are not part of this friendship");
  }

  await Friend.findByIdAndDelete(friendshipId);
  return { message: "Unfriended successfully" };
};

const getFriends = async (
  userId: string,
  page: number = 1,
  limit: number = 20
) => {
  const skip = (page - 1) * limit;

  const friends = await Friend.find({
    $or: [
      { requester: userId, status: "accepted" },
      { recipient: userId, status: "accepted" },
    ],
  })
    .populate("requester", "firstName lastName profilePicture")
    .populate("recipient", "firstName lastName profilePicture")
    .sort({ updatedAt: -1 })
    .skip(skip)
    .limit(limit);

  const total = await Friend.countDocuments({
    $or: [
      { requester: userId, status: "accepted" },
      { recipient: userId, status: "accepted" },
    ],
  });

  // Format: return the "other" person
  const formatted = friends.map((f) => {
    const friend =
      f.requester._id.toString() === userId ? f.recipient : f.requester;
    return {
      friendshipId: f._id,
      user: friend,
      since: (f as any).updatedAt,
    };
  });

  return {
    friends: formatted,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    },
  };
};

const getPendingRequests = async (
  userId: string,
  page: number = 1,
  limit: number = 20
) => {
  const skip = (page - 1) * limit;

  const requests = await Friend.find({
    recipient: userId,
    status: "pending",
  })
    .populate("requester", "firstName lastName profilePicture")
    .sort({ createdAt: -1 })
    .skip(skip)
    .limit(limit);

  const total = await Friend.countDocuments({
    recipient: userId,
    status: "pending",
  });

  return {
    requests,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    },
  };
};

const getSentRequests = async (
  userId: string,
  page: number = 1,
  limit: number = 20
) => {
  const skip = (page - 1) * limit;

  const requests = await Friend.find({
    requester: userId,
    status: "pending",
  })
    .populate("recipient", "firstName lastName profilePicture")
    .sort({ createdAt: -1 })
    .skip(skip)
    .limit(limit);

  const total = await Friend.countDocuments({
    requester: userId,
    status: "pending",
  });

  return {
    requests,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    },
  };
};

const getFriendshipStatus = async (userId: string, otherUserId: string) => {
  const friendship = await Friend.findOne({
    $or: [
      { requester: userId, recipient: otherUserId },
      { requester: otherUserId, recipient: userId },
    ],
  });

  if (!friendship) return { status: "none", friendshipId: null };

  return {
    status: friendship.status,
    friendshipId: friendship._id,
    direction:
      friendship.requester.toString() === userId ? "sent" : "received",
  };
};

const friendService = {
  sendRequest,
  acceptRequest,
  rejectRequest,
  unfriend,
  getFriends,
  getPendingRequests,
  getSentRequests,
  getFriendshipStatus,
};

export default friendService;
