import mongoose, { Schema, Document, Types } from "mongoose";

export type ReactionType = "thumbs_up" | "love" | "care" | "haha" | "angry";
export type TargetType = "post" | "comment";

export interface IReaction extends Document {
  _id: Types.ObjectId;
  user: Types.ObjectId;
  targetType: TargetType;
  targetId: Types.ObjectId;
  type: ReactionType;
}

const reactionSchema = new Schema<IReaction>(
  {
    user: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    targetType: {
      type: String,
      enum: ["post", "comment"],
      required: true,
    },
    targetId: {
      type: Schema.Types.ObjectId,
      required: true,
      index: true,
    },
    type: {
      type: String,
      enum: ["thumbs_up", "love", "care", "haha", "angry"],
      required: true,
    },
  },
  { timestamps: true }
);

// Each user can only react once per target
reactionSchema.index({ user: 1, targetType: 1, targetId: 1 }, { unique: true });
// For listing reactions on a target
reactionSchema.index({ targetType: 1, targetId: 1 });

const Reaction = mongoose.model<IReaction>("Reaction", reactionSchema);

export default Reaction;
