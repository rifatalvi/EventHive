import { Router } from "express";
import validateBody from "../../middleware/validate.middleware.js";
import { authController } from "./auth.controller.js";
import { authValidation } from "./auth.validation.js";

const router = Router();

router.post(
  "/signup",
  validateBody(authValidation.signupSchema),
  authController.signup,
);

router.post(
  "/login",
  validateBody(authValidation.loginSchema),
  authController.login,
);

export const authRoute = router;
