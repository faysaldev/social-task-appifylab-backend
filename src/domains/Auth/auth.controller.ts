import { Request, Response } from "express";
import authService from "./auth.service";
import { handleError } from "../../lib/errorsHandle";
import httpStatus from "http-status";
import { response } from "../../lib/response";

const register = async (req: Request, res: Response) => {
  try {
    const user = await authService.register(req.body);
    res.status(httpStatus.CREATED).json(
      response({
        message: "User registered successfully",
        status: "OK",
        statusCode: httpStatus.CREATED,
        data: user,
      })
    );
  } catch (error) {
    const handledError = handleError(error);
    res.status(400).json({ error: handledError.message });
  }
};

const login = async (req: Request, res: Response) => {
  try {
    const { email, password } = req.body;
    const data = await authService.loginUser(email, password);
    res.status(httpStatus.OK).json(
      response({
        message: "Login successful",
        status: "OK",
        statusCode: httpStatus.OK,
        data,
      })
    );
  } catch (error) {
    const handledError = handleError(error);
    res.status(401).json({ error: handledError.message });
  }
};

const logout = async (req: Request, res: Response) => {
  try {
    const data = authService.logout();
    res.status(httpStatus.OK).json(
      response({
        message: "Logged out successfully",
        status: "OK",
        statusCode: httpStatus.OK,
        data,
      })
    );
  } catch (error) {
    const handledError = handleError(error);
    res.status(500).json({ error: handledError.message });
  }
};

const authController = {
  register,
  login,
  logout,
};

export default authController;
