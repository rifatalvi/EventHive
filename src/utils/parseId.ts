import AppError from "./AppError.js";

const parseId = (rawId: string | string[] | undefined, label = "ID"): number => {
  if (typeof rawId !== "string" || !/^\d+$/.test(rawId)) {
    throw new AppError(400, `Invalid ${label}`);
  }

  const parsed = Number(rawId);
  if (!Number.isSafeInteger(parsed) || parsed <= 0) {
    throw new AppError(400, `Invalid ${label}`);
  }

  return parsed;
};

export default parseId;
