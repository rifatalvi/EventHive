import { z } from "zod";

const createBookingSchema = z.object({
  event_id: z
    .number()
    .int("Event ID must be an integer")
    .min(1, "Event ID must be greater than 0"),
  tickets_booked: z
    .number()
    .int("Tickets booked must be an integer")
    .min(1, "Must be at least 1"),
});

export const bookingValidation = {
  createBookingSchema,
};
