import bcrypt from "bcryptjs";
import jwt, { type SignOptions } from "jsonwebtoken";
import config from "../../config/index.js";
import { pool } from "../../config/db.js";
import AppError from "../../utils/AppError.js";
import type {
  ILoginPayload,
  ILoginResponse,
  ISignupPayload,
  IUserPublic,
  IUserRecord,
} from "./auth.interface.js";

const SALT_ROUNDS = 10;

const signup = async (payload: ISignupPayload): Promise<IUserPublic> => {
  const email = payload.email.trim().toLowerCase();
  const name = payload.name.trim();

  const existingUser = await pool.query<{ id: number }>(
    "SELECT id FROM users WHERE email = $1",
    [email],
  );

  if (existingUser.rows.length > 0) {
    throw new AppError(409, "Email already registered");
  }

  const hashedPassword = await bcrypt.hash(payload.password, SALT_ROUNDS);

  const result = await pool.query<IUserPublic>(
    `INSERT INTO users (name, email, password, role)
     VALUES ($1, $2, $3, $4)
     RETURNING id, name, email, role, created_at, updated_at`,
    [name, email, hashedPassword, payload.role],
  );

  const user = result.rows[0];
  if (!user) {
    throw new AppError(500, "Failed to register user");
  }

  return user;
};

const login = async (payload: ILoginPayload): Promise<ILoginResponse> => {
  const email = payload.email.trim().toLowerCase();

  const result = await pool.query<IUserRecord>(
    "SELECT id, name, email, password, role FROM users WHERE email = $1",
    [email],
  );

  const user = result.rows[0];
  if (!user) {
    throw new AppError(401, "Invalid email or password");
  }

  const isPasswordMatch = await bcrypt.compare(payload.password, user.password);
  if (!isPasswordMatch) {
    throw new AppError(401, "Invalid email or password");
  }

  if (!config.jwt_secret) {
    throw new AppError(500, "JWT secret is not configured");
  }

  const jwtPayload = {
    id: user.id,
    role: user.role,
  };

  const options: SignOptions = {
    expiresIn: config.jwt_expires_in as NonNullable<SignOptions["expiresIn"]>,
  };

  const token = jwt.sign(jwtPayload, config.jwt_secret, options);

  return {
    token,
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
    },
  };
};

export const authService = {
  signup,
  login,
};
