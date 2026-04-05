import Story from "./story.model";
import Friend from "../Friend/friend.model";
import Notification from "../Notification/notification.model";

const createStory = async (userId: string, imageUrl: string) => {
  const story = new Story({
    author: userId,
    image: imageUrl,
  });
  await story.save();

  return await Story.findById(story._id).populate(
    "author",
    "firstName lastName profilePicture"
  );
};

const getStoriesFeed = async (userId: string) => {
  // Get user's friends
  const friendships = await Friend.find({
    $or: [
      { requester: userId, status: "accepted" },
      { recipient: userId, status: "accepted" },
    ],
  });

  const friendIds = friendships.map((f) =>
    f.requester.toString() === userId
      ? f.recipient.toString()
      : f.requester.toString()
  );

  // Include current user's stories + friends' stories
  const allUserIds = [userId, ...friendIds];

  const stories = await Story.find({
    author: { $in: allUserIds },
    expiresAt: { $gt: new Date() },
  })
    .populate("author", "firstName lastName profilePicture")
    .sort({ createdAt: -1 });

  // Group by author
  const groupedStories: Record<string, any> = {};
  for (const story of stories) {
    const authorId = (story.author as any)._id.toString();
    if (!groupedStories[authorId]) {
      groupedStories[authorId] = {
        author: story.author,
        stories: [],
        hasUnviewed: false,
      };
    }
    const viewed = story.viewers.some((v) => v.toString() === userId);
    if (!viewed) groupedStories[authorId].hasUnviewed = true;

    groupedStories[authorId].stories.push({
      _id: story._id,
      image: story.image,
      viewersCount: story.viewers.length,
      viewed,
      expiresAt: story.expiresAt,
      createdAt: (story as any).createdAt,
    });
  }

  // Sort: own stories first, then unviewed, then viewed
  const result = Object.values(groupedStories).sort((a: any, b: any) => {
    if (a.author._id.toString() === userId) return -1;
    if (b.author._id.toString() === userId) return 1;
    if (a.hasUnviewed && !b.hasUnviewed) return -1;
    if (!a.hasUnviewed && b.hasUnviewed) return 1;
    return 0;
  });

  return result;
};

const viewStory = async (storyId: string, userId: string) => {
  const story = await Story.findById(storyId);
  if (!story) throw new Error("Story not found");

  // Don't add self as viewer
  if (story.author.toString() === userId) return story;

  // Add viewer if not already viewed
  if (!story.viewers.some((v) => v.toString() === userId)) {
    story.viewers.push(userId as any);
    await story.save();
  }

  return story;
};

const deleteStory = async (storyId: string, userId: string) => {
  const story = await Story.findById(storyId);
  if (!story) throw new Error("Story not found");
  if (story.author.toString() !== userId) {
    throw new Error("You can only delete your own stories");
  }

  await Story.findByIdAndDelete(storyId);
  return { message: "Story deleted successfully" };
};

const getStoryViewers = async (storyId: string, userId: string) => {
  const story = await Story.findById(storyId).populate(
    "viewers",
    "firstName lastName profilePicture"
  );
  if (!story) throw new Error("Story not found");
  if (story.author.toString() !== userId) {
    throw new Error("Only the author can view story viewers");
  }

  return {
    viewers: story.viewers,
    viewersCount: story.viewers.length,
  };
};

const getMyStories = async (userId: string) => {
  return await Story.find({
    author: userId,
    expiresAt: { $gt: new Date() },
  })
    .populate("author", "firstName lastName profilePicture")
    .sort({ createdAt: -1 });
};

const storyService = {
  createStory,
  getStoriesFeed,
  viewStory,
  deleteStory,
  getStoryViewers,
  getMyStories,
};

export default storyService;
