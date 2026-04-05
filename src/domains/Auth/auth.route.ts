import { Router } from "express";
import authController from "./auth.controller";
import validate from "../../middlewares/validation.middleware";
import authValidator from "./auth.validation";

const router = Router();

router.post(
  "/register",
  validate(authValidator.registerValidation),
  authController.register
);

router.post(
  "/login",
  validate(authValidator.loginValidation),
  authController.login
);

router.post("/logout", authController.logout);

export default router;
