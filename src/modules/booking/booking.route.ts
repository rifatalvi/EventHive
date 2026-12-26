import { Router } from "express";
import { authMiddleware } from "../../middleware/auth.middleware.js";
import validateBody from "../../middleware/validate.middleware.js";
import { bookingController } from "./booking.controller.js";
import { bookingValidation } from "./booking.validation.js";

const router = Router();

router.get("/", authMiddleware.verifyToken, bookingController.getUserBookings);

router.post(
  "/",
  authMiddleware.verifyToken,
  validateBody(bookingValidation.createBookingSchema),
  bookingController.createBooking,
);

router.patch(
  "/:id/cancel",
  authMiddleware.verifyToken,
  bookingController.cancelBooking,
);

export const bookingRoute = router;
