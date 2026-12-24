import jwt, { type SignOptions } from "jsonwebtoken";
import config from "../config/index.js";
import type { UserRole } from "../modules/auth/auth.interface.js";
import AppError from "./AppError.js";

export interface IJwtPayload {
  id: number;
  role: UserRole;
}

const getSecret = (): string => {
  if (!config.jwt_secret) {
    throw new AppError(500, "JWT secret is not configured");
  }
  return config.jwt_secret;
};

const signToken = (payload: IJwtPayload): string => {
  const options: SignOptions = {
    expiresIn: config.jwt_expires_in as NonNullable<SignOptions["expiresIn"]>,
  };
  return jwt.sign({ id: payload.id, role: payload.role }, getSecret(), options);
};

const verifyToken = (token: string): IJwtPayload => {
  const decoded = jwt.verify(token, getSecret());
  if (
    typeof decoded !== "object" ||
    decoded === null ||
    typeof decoded.id !== "number" ||
    (decoded.role !== "attendee" && decoded.role !== "organizer")
  ) {
    throw new AppError(401, "Invalid or expired token");
  }
  return { id: decoded.id, role: decoded.role };
};

export const jwtHelper = {
  signToken,
  verifyToken,
};
