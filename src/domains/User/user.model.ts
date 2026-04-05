import mongoose, { Schema, Document, Types } from "mongoose";
import validator from "validator";
import bcrypt from "bcryptjs";

export interface IUser extends Document {
  _id: Types.ObjectId;
  firstName: string;
  lastName: string;
  email: string;
  password: string;
  bio: string;
  workAt: string;
  position: string;
  currentCity: string;
  hometown: string;
  relationshipStatus: string;
  profilePicture: string;
  coverPicture: string;
  isDeleted: boolean;
  isPasswordMatch(password: string): Promise<boolean>;
}

const userSchema = new Schema<IUser>(
  {
    firstName: {
      type: String,
      required: true,
      trim: true,
      minlength: 2,
    },
    lastName: {
      type: String,
      required: true,
      trim: true,
      minlength: 2,
    },
    email: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      lowercase: true,
      validate(value: string) {
        if (!validator.isEmail(value)) {
          throw new Error("Invalid email");
        }
      },
    },
    password: {
      type: String,
      required: true,
      trim: true,
      minlength: 8,
      select: false,
      validate(value: string) {
        if (!value.match(/\d/) || !value.match(/[a-zA-Z]/)) {
          throw new Error(
            "Password must contain at least one letter and one number"
          );
        }
      },
    },
    bio: { type: String, default: "", maxlength: 500 },
    workAt: { type: String, default: "" },
    position: { type: String, default: "" },
    currentCity: { type: String, default: "" },
    hometown: { type: String, default: "" },
    relationshipStatus: {
      type: String,
      enum: [
        "",
        "single",
        "in_a_relationship",
        "engaged",
        "married",
        "divorced",
        "widowed",
        "complicated",
      ],
      default: "",
    },
    profilePicture: {
      type: String,
      default: "",
    },
    coverPicture: {
      type: String,
      default: "",
    },
    isDeleted: { type: Boolean, default: false },
  },
  { timestamps: true }
);

// Don't return deleted users in queries
userSchema.pre("find", function () {
  this.where({ isDeleted: false });
});
userSchema.pre("findOne", function () {
  this.where({ isDeleted: false });
});

userSchema.methods.isPasswordMatch = async function (password: string) {
  return bcrypt.compare(password, this.password);
};

userSchema.pre("save", async function (next) {
  if (this.isModified("password")) {
    this.password = await bcrypt.hash(this.password, 10);
  }
  next();
});

const User = mongoose.model<IUser>("User", userSchema);

export default User;
