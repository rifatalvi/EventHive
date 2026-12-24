import type { NextFunction, Request, Response } from "express";
import type { ZodType } from "zod";
import AppError from "../utils/AppError.js";

const validateBody =
  <T>(schema: ZodType<T>) =>
  (req: Request, _res: Response, next: NextFunction): void => {
    const result = schema.safeParse(req.body ?? {});

    if (!result.success) {
      const errors = result.error.issues.map((issue) => ({
        field: issue.path.join(".") || "body",
        message: issue.message,
      }));
      next(new AppError(400, "Validation Error", errors));
      return;
    }

    req.body = result.data;
    next();
  };

export default validateBody;
