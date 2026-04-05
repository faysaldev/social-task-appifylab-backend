import mongoose, { Schema, Document, Types } from "mongoose";

export type NotificationType =
  | "reaction"
  | "comment"
  | "reply"
  | "friend_request"
  | "friend_accept"
  | "share"
  | "story";

export interface INotification extends Document {
  _id: Types.ObjectId;
  recipient: Types.ObjectId;
  sender: Types.ObjectId;
  type: NotificationType;
  referenceId: Types.ObjectId;
  referenceModel: string;
  message: string;
  isRead: boolean;
}

const notificationSchema = new Schema<INotification>(
  {
    recipient: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    sender: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    type: {
      type: String,
      enum: [
        "reaction",
        "comment",
        "reply",
        "friend_request",
        "friend_accept",
        "share",
        "story",
      ],
      required: true,
    },
    referenceId: {
      type: Schema.Types.ObjectId,
      required: true,
    },
    referenceModel: {
      type: String,
      required: true,
      enum: ["Post", "Comment", "Friend", "Story"],
    },
    message: {
      type: String,
      required: true,
    },
    isRead: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true }
);

// For fetching user's notifications newest first
notificationSchema.index({ recipient: 1, createdAt: -1 });

const Notification = mongoose.model<INotification>(
  "Notification",
  notificationSchema
);

export default Notification;
