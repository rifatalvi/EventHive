import type { Request, Response } from "express";
import sendResponse from "../../utils/sendResponse.js";
import type { ILoginPayload, ISignupPayload } from "./auth.interface.js";
import { authService } from "./auth.service.js";

const signup = async (req: Request, res: Response): Promise<void> => {
  const payload = req.body as ISignupPayload;
  const user = await authService.signup(payload);

  sendResponse(res, {
    statusCode: 201,
    success: true,
    message: "User registered successfully",
    data: user,
  });
};

const login = async (req: Request, res: Response): Promise<void> => {
  const payload = req.body as ILoginPayload;
  const result = await authService.login(payload);

  sendResponse(res, {
    statusCode: 200,
    success: true,
    message: "Login successful",
    data: result,
  });
};

export const authController = {
  signup,
  login,
};
