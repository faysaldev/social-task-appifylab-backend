import User from "../User/user.model";
import { createRefreshToken, createToken } from "./auth.token.services";

// Register User
const register = async (userData: {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
}) => {
  const { firstName, lastName, email, password } = userData;

  // Check if email already exists
  const existingUser = await User.findOne({ email });
  if (existingUser) throw new Error("Email is already taken");

  const newUser = new User({
    firstName,
    lastName,
    email,
    password,
  });

  await newUser.save();

  // Return user without password
  const userObj = newUser.toObject();
  const { password: _, ...userWithoutPassword } = userObj;

  return userWithoutPassword;
};

// Login User
const loginUser = async (email: string, password: string) => {
  const user = await User.findOne({ email }).select(
    "firstName lastName email password profilePicture"
  );

  if (!user) throw new Error("Invalid email or password");

  const isMatch = await user.isPasswordMatch(password);
  if (!isMatch) throw new Error("Invalid email or password");

  const userDetails = {
    userId: user._id.toString(),
    firstName: user.firstName,
    lastName: user.lastName,
    email: user.email,
    profilePicture: user.profilePicture,
  };

  // Generate JWT tokens
  const accessToken = createToken(
    userDetails,
    process.env.JWT_SECRET!,
    process.env.JWT_EXPIRE_TIME!
  );

  const refreshToken = createRefreshToken(userDetails);

  // Return user without password
  const userObj = user.toObject();
  const { password: _, ...userWithoutPassword } = userObj;

  return { user: userWithoutPassword, accessToken, refreshToken };
};

// Logout
const logout = () => {
  return { message: "User logged out successfully" };
};

const authService = {
  register,
  loginUser,
  logout,
};

export default authService;
