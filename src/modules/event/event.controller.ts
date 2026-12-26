import type { Request, Response } from "express";
import AppError from "../../utils/AppError.js";
import parseId from "../../utils/parseId.js";
import sendResponse from "../../utils/sendResponse.js";
import type {
  ICreateEventPayload,
  IUpdateEventPayload,
} from "./event.interface.js";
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

const getAllEvents = async (req: Request, res: Response): Promise<void> => {
  const rawSearch = req.query.search;
  const search = typeof rawSearch === "string" ? rawSearch.trim() : undefined;
  const events = await eventService.getAllEvents(search || undefined);

  sendResponse(res, {
    statusCode: 200,
    success: true,
    message: "Events retrieved successfully",
    data: events,
  });
};

const getEventById = async (req: Request, res: Response): Promise<void> => {
  const eventId = parseId(req.params.id, "event ID");
  const event = await eventService.getEventById(eventId);

  sendResponse(res, {
    statusCode: 200,
    success: true,
    message: "Event retrieved successfully",
    data: event,
  });
};

const updateEvent = async (req: Request, res: Response): Promise<void> => {
  if (!req.user) {
    throw new AppError(401, "Authentication token is missing");
  }

  const eventId = parseId(req.params.id, "event ID");
  const payload = req.body as IUpdateEventPayload;
  const event = await eventService.updateEvent(eventId, req.user, payload);

  sendResponse(res, {
    statusCode: 200,
    success: true,
    message: "Event updated successfully",
    data: event,
  });
};

const deleteEvent = async (req: Request, res: Response): Promise<void> => {
  if (!req.user) {
    throw new AppError(401, "Authentication token is missing");
  }

  const eventId = parseId(req.params.id, "event ID");
  await eventService.deleteEvent(eventId, req.user);

  sendResponse(res, {
    statusCode: 200,
    success: true,
    message: "Event deleted successfully",
    data: null,
  });
};

export const eventController = {
  createEvent,
  getAllEvents,
  getEventById,
  updateEvent,
  deleteEvent,
};
