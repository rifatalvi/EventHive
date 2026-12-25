import { pool } from "../../config/db.js";
import AppError from "../../utils/AppError.js";
import type { ICreateEventPayload, IEvent } from "./event.interface.js";

const createEvent = async (
  organizerId: number,
  payload: ICreateEventPayload,
): Promise<IEvent> => {
  const result = await pool.query<IEvent>(
    `INSERT INTO events (
       title,
       description,
       category,
       date,
       location,
       total_seats,
       available_seats,
       price,
       organizer_id
     )
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
     RETURNING id, title, description, category, date, location, total_seats, available_seats, price, organizer_id, created_at, updated_at`,
    [
      payload.title,
      payload.description,
      payload.category,
      new Date(payload.date).toISOString(),
      payload.location,
      payload.total_seats,
      payload.total_seats,
      payload.price,
      organizerId,
    ],
  );

  const event = result.rows[0];
  if (!event) {
    throw new AppError(500, "Failed to create event");
  }

  return event;
};

export const eventService = {
  createEvent,
};
