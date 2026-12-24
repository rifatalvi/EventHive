import type { NextFunction, Request, Response } from "express";
import AppError from "../utils/AppError.js";

interface IPgError {
  code?: string;
}

const errorHandler = (
  err: unknown,
  _req: Request,
  res: Response,
  _next: NextFunction,
): void => {
  if (err instanceof AppError) {
    res.status(err.statusCode).json({
      success: false,
      message: err.message,
      ...(err.errors ? { errors: err.errors } : {}),
    });
    return;
  }

  if (err instanceof SyntaxError && "body" in err) {
    res.status(400).json({
      success: false,
      message: "Invalid JSON payload",
    });
    return;
  }

  const pgErr = err as IPgError;
  if (pgErr?.code === "23505") {
    res.status(409).json({
      success: false,
      message: "Email already registered",
    });
    return;
  }

  res.status(500).json({
    success: false,
    message: "Internal Server Error",
  });
};

export default errorHandler;
