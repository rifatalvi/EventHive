import type { Request, Response } from "express";
import AppError from "../../utils/AppError.js";
import sendResponse from "../../utils/sendResponse.js";
import type { ICreateEventPayload } from "./event.interface.js";
import { eventService } from "./event.service.js";

const createEvent = async (req: Request, res: Response): Promise<void> => {
  if (!req.user) {
    throw new AppError(401, "Authentication token is missing");
  }

  const payload = req.body as ICreateEventPayload;
  const event = await eventService.createEvent(req.user.id, payload);

  sendResponse(res, {
    statusCode: 201,
    success: true,
    message: "Event created successfully",
    data: event,
  });
};

export const eventController = {
  createEvent,
};
