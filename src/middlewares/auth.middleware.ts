import { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";
import { ProtectedRequest } from "../types/protected-request";

export const authMiddleware = (
  req: ProtectedRequest,
  res: Response,
  next: NextFunction
) => {
  const token = req.headers.authorization?.split(" ")[1];

  if (!token) {
    return res.status(401).json({ error: "Unauthorized — Access Denied" });
  }

  try {
    const decoded: any = jwt.verify(token, process.env.JWT_SECRET!);
    req.user = {
      _id: decoded.userId,
      firstName: decoded.firstName,
      lastName: decoded.lastName,
      email: decoded.email,
      profilePicture: decoded.profilePicture,
    };
    next();
  } catch (error) {
    res.status(401).json({ error: "Invalid or expired token" });
  }
};
