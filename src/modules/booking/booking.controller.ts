import type { Request, Response } from "express";
import AppError from "../../utils/AppError.js";
import parseId from "../../utils/parseId.js";
import sendResponse from "../../utils/sendResponse.js";
import type { ICreateBookingPayload } from "./booking.interface.js";
import { bookingService } from "./booking.service.js";

const createBooking = async (req: Request, res: Response): Promise<void> => {
  if (!req.user) {
    throw new AppError(401, "Authentication token is missing");
  }

  const payload = req.body as ICreateBookingPayload;
  const booking = await bookingService.createBooking(req.user.id, payload);

  sendResponse(res, {
    statusCode: 201,
    success: true,
    message: "Tickets booked successfully",
    data: booking,
  });
};

const cancelBooking = async (req: Request, res: Response): Promise<void> => {
  if (!req.user) {
    throw new AppError(401, "Authentication token is missing");
  }

  const bookingId = parseId(req.params.id, "booking ID");
  const booking = await bookingService.cancelBooking(bookingId, req.user.id);

  sendResponse(res, {
    statusCode: 200,
    success: true,
    message: "Booking cancelled successfully",
    data: booking,
  });
};

const getUserBookings = async (req: Request, res: Response): Promise<void> => {
  if (!req.user) {
    throw new AppError(401, "Authentication token is missing");
  }

  const bookings = await bookingService.getUserBookings(req.user.id);

  sendResponse(res, {
    statusCode: 200,
    success: true,
    message: "Bookings retrieved successfully",
    data: bookings,
  });
};

export const bookingController = {
  createBooking,
  getUserBookings,
  cancelBooking,
};
