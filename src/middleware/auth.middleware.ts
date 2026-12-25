import type { NextFunction, Request, Response } from "express";
import type { UserRole } from "../modules/auth/auth.interface.js";
import AppError from "../utils/AppError.js";
import { jwtHelper } from "../utils/jwt.js";

const extractToken = (header?: string): string | null => {
  if (!header) {
    return null;
  }

  const trimmed = header.trim();
  if (!trimmed) {
    return null;
  }

  if (trimmed.toLowerCase().startsWith("bearer ")) {
    const token = trimmed.slice(7).trim();
    return token || null;
  }

  return trimmed;
};

const verifyToken = (
  req: Request,
  _res: Response,
  next: NextFunction,
): void => {
  const token = extractToken(req.headers.authorization);
  if (!token) {
    next(new AppError(401, "Authentication token is missing"));
    return;
  }

  try {
    req.user = jwtHelper.verifyToken(token);
    next();
  } catch (err) {
    if (err instanceof AppError) {
      next(err);
      return;
    }
    next(new AppError(401, "Invalid or expired token"));
  }
};

const authorizeRoles =
  (...roles: UserRole[]) =>
  (req: Request, _res: Response, next: NextFunction): void => {
    if (!req.user) {
      next(new AppError(401, "Authentication token is missing"));
      return;
    }

    if (!roles.includes(req.user.role)) {
      next(
        new AppError(403, "Forbidden: You do not have permission for this action"),
      );
      return;
    }

    next();
  };

export const authMiddleware = {
  verifyToken,
  authorizeRoles,
};
