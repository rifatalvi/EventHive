import { Router } from "express";
import { authMiddleware } from "../../middleware/auth.middleware.js";
import validateBody from "../../middleware/validate.middleware.js";
import { eventController } from "./event.controller.js";
import { eventValidation } from "./event.validation.js";

const router = Router();

router.post(
  "/",
  authMiddleware.verifyToken,
  authMiddleware.authorizeRoles("organizer"),
  validateBody(eventValidation.createEventSchema),
  eventController.createEvent,
);

export const eventRoute = router;
