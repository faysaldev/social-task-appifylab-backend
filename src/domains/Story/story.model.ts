import mongoose, { Schema, Document, Types } from "mongoose";

export interface IStory extends Document {
  _id: Types.ObjectId;
  author: Types.ObjectId;
  image: string;
  viewers: Types.ObjectId[];
  expiresAt: Date;
}

const storySchema = new Schema<IStory>(
  {
    author: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    image: {
      type: String,
      required: true,
    },
    viewers: [
      {
        type: Schema.Types.ObjectId,
        ref: "User",
      },
    ],
    expiresAt: {
      type: Date,
      required: true,
      default: () => new Date(Date.now() + 24 * 60 * 60 * 1000), // 24 hours from now
      index: { expires: 0 }, // TTL index — MongoDB auto-deletes when expired
    },
  },
  { timestamps: true }
);

const Story = mongoose.model<IStory>("Story", storySchema);

export default Story;
