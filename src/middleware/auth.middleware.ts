import type { NextFunction, Request, Response } from "express";
import jwt from "jsonwebtoken";
import config from "../config/index.js";
import { pool } from "../config/db.js";
import type { UserRole } from "../modules/auth/auth.interface.js";
import AppError from "../utils/AppError.js";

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

const verifyToken = async (
  req: Request,
  _res: Response,
  next: NextFunction,
): Promise<void> => {
  const token = extractToken(req.headers.authorization);
  if (!token) {
    next(new AppError(401, "Authentication token is missing"));
    return;
  }

  if (!config.jwt_secret) {
    next(new AppError(500, "JWT secret is not configured"));
    return;
  }

  let decoded: { id: number; role: UserRole };
  try {
    const raw = jwt.verify(token, config.jwt_secret);
    if (
      typeof raw !== "object" ||
      raw === null ||
      typeof raw.id !== "number" ||
      (raw.role !== "attendee" && raw.role !== "organizer")
    ) {
      next(new AppError(401, "Invalid or expired token"));
      return;
    }
    decoded = { id: raw.id, role: raw.role };
  } catch {
    next(new AppError(401, "Invalid or expired token"));
    return;
  }

  const result = await pool.query<{ id: number; role: UserRole }>(
    "SELECT id, role FROM users WHERE id = $1",
    [decoded.id],
  );

  const user = result.rows[0];
  if (!user) {
    next(new AppError(401, "Invalid or expired token"));
    return;
  }

  req.user = { id: user.id, role: user.role };
  next();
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
