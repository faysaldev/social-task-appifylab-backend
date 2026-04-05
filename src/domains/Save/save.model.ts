import mongoose, { Schema, Document, Types } from "mongoose";

export interface ISave extends Document {
  _id: Types.ObjectId;
  user: Types.ObjectId;
  post: Types.ObjectId;
}

const saveSchema = new Schema<ISave>(
  {
    user: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    post: {
      type: Schema.Types.ObjectId,
      ref: "Post",
      required: true,
    },
  },
  { timestamps: true }
);

// Each user can only save a post once
saveSchema.index({ user: 1, post: 1 }, { unique: true });

const Save = mongoose.model<ISave>("Save", saveSchema);

export default Save;
