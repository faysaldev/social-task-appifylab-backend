import mongoose, { Schema, Document, Types } from "mongoose";

export type FriendStatus = "pending" | "accepted" | "rejected";

export interface IFriend extends Document {
  _id: Types.ObjectId;
  requester: Types.ObjectId;
  recipient: Types.ObjectId;
  status: FriendStatus;
}

const friendSchema = new Schema<IFriend>(
  {
    requester: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    recipient: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    status: {
      type: String,
      enum: ["pending", "accepted", "rejected"],
      default: "pending",
    },
  },
  { timestamps: true }
);

// Unique friendship pair
friendSchema.index({ requester: 1, recipient: 1 }, { unique: true });
// For looking up a user's friends/requests
friendSchema.index({ recipient: 1, status: 1 });
friendSchema.index({ requester: 1, status: 1 });

const Friend = mongoose.model<IFriend>("Friend", friendSchema);

export default Friend;
