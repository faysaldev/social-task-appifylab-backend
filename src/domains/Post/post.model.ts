import mongoose, { Schema, Document, Types } from "mongoose";

export interface IPost extends Document {
  _id: Types.ObjectId;
  author: Types.ObjectId;
  text: string;
  image: string;
  visibility: "public" | "private";
  sharedFrom: Types.ObjectId | null;
  reactionsCount: number;
  commentsCount: number;
  sharesCount: number;
}

const postSchema = new Schema<IPost>(
  {
    author: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    text: { type: String, default: "" },
    image: { type: String, default: "" },
    visibility: {
      type: String,
      enum: ["public", "private"],
      default: "public",
    },
    sharedFrom: {
      type: Schema.Types.ObjectId,
      ref: "Post",
      default: null,
    },
    reactionsCount: { type: Number, default: 0 },
    commentsCount: { type: Number, default: 0 },
    sharesCount: { type: Number, default: 0 },
  },
  { timestamps: true }
);

// Index for feed queries — newest first
postSchema.index({ createdAt: -1 });
postSchema.index({ author: 1, createdAt: -1 });

const Post = mongoose.model<IPost>("Post", postSchema);

export default Post;
