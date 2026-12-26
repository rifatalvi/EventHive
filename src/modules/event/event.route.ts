import { Router } from "express";
import { authMiddleware } from "../../middleware/auth.middleware.js";
import validateBody from "../../middleware/validate.middleware.js";
import { eventController } from "./event.controller.js";
import { eventValidation } from "./event.validation.js";

const router = Router();

router.get("/", eventController.getAllEvents);
router.get("/:id", eventController.getEventById);

router.post(
  "/",
  authMiddleware.verifyToken,
  authMiddleware.authorizeRoles("organizer"),
  validateBody(eventValidation.createEventSchema),
  eventController.createEvent,
);

router.patch(
  "/:id",
  authMiddleware.verifyToken,
  validateBody(eventValidation.updateEventSchema),
  eventController.updateEvent,
);

router.delete(
  "/:id",
  authMiddleware.verifyToken,
  eventController.deleteEvent,
);

export const eventRoute = router;
