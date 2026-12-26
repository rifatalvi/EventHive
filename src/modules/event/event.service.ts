import { pool } from "../../config/db.js";
import AppError from "../../utils/AppError.js";
import type { UserRole } from "../auth/auth.interface.js";
import type {
  ICreateEventPayload,
  IEvent,
  IEventWithOrganizer,
  IUpdateEventPayload,
} from "./event.interface.js";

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

const getAllEvents = async (search?: string): Promise<IEvent[]> => {
  const columns =
    "id, title, description, category, date, location, total_seats, available_seats, price, organizer_id, created_at, updated_at";

  if (search) {
    const result = await pool.query<IEvent>(
      `SELECT ${columns}
       FROM events
       WHERE title ILIKE $1 OR description ILIKE $1
       ORDER BY created_at DESC`,
      [`%${search}%`],
    );
    return result.rows;
  }

  const result = await pool.query<IEvent>(
    `SELECT ${columns}
     FROM events
     ORDER BY created_at DESC`,
  );
  return result.rows;
};

interface IEventOrganizerRow extends IEvent {
  organizer_name: string;
  organizer_email: string;
}

const getEventById = async (eventId: number): Promise<IEventWithOrganizer> => {
  const result = await pool.query<IEventOrganizerRow>(
    `SELECT
       e.id,
       e.title,
       e.description,
       e.category,
       e.date,
       e.location,
       e.total_seats,
       e.available_seats,
       e.price,
       e.organizer_id,
       e.created_at,
       e.updated_at,
       u.name AS organizer_name,
       u.email AS organizer_email
     FROM events e
     INNER JOIN users u ON e.organizer_id = u.id
     WHERE e.id = $1`,
    [eventId],
  );

  const row = result.rows[0];
  if (!row) {
    throw new AppError(404, "Event not found");
  }

  return {
    id: row.id,
    title: row.title,
    description: row.description,
    category: row.category,
    date: row.date,
    location: row.location,
    total_seats: row.total_seats,
    available_seats: row.available_seats,
    price: row.price,
    organizer_id: row.organizer_id,
    organizer: {
      id: row.organizer_id,
      name: row.organizer_name,
      email: row.organizer_email,
    },
    created_at: row.created_at,
    updated_at: row.updated_at,
  };
};

const updateEvent = async (
  eventId: number,
  user: { id: number; role: UserRole },
  payload: IUpdateEventPayload,
): Promise<IEvent> => {
  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    const existingResult = await client.query<{
      id: number;
      organizer_id: number;
    }>("SELECT id, organizer_id FROM events WHERE id = $1 FOR UPDATE", [
      eventId,
    ]);

    const existingEvent = existingResult.rows[0];
    if (!existingEvent) {
      throw new AppError(404, "Event not found");
    }

    if (user.role !== "organizer" || existingEvent.organizer_id !== user.id) {
      throw new AppError(
        403,
        "Forbidden: You can only update your own events",
      );
    }

    const setClauses: string[] = [];
    const values: unknown[] = [];

    const addField = (column: string, value: unknown): void => {
      values.push(value);
      setClauses.push(`${column} = $${values.length}`);
    };

    if (payload.title !== undefined) {
      addField("title", payload.title);
    }
    if (payload.description !== undefined) {
      addField("description", payload.description);
    }
    if (payload.category !== undefined) {
      addField("category", payload.category);
    }
    if (payload.date !== undefined) {
      addField("date", new Date(payload.date).toISOString());
    }
    if (payload.location !== undefined) {
      addField("location", payload.location);
    }
    if (payload.price !== undefined) {
      addField("price", payload.price);
    }

    if (payload.total_seats !== undefined) {
      const soldResult = await client.query<{ sold: string }>(
        `SELECT COALESCE(SUM(tickets_booked), 0) AS sold
         FROM bookings
         WHERE event_id = $1 AND status = 'confirmed'`,
        [eventId],
      );
      const soldSeats = Number(soldResult.rows[0]?.sold ?? 0);
      const newAvailableSeats = payload.total_seats - soldSeats;

      if (newAvailableSeats < 0) {
        throw new AppError(
          400,
          "Total seats cannot be lower than tickets already sold",
        );
      }

      addField("total_seats", payload.total_seats);
      addField("available_seats", newAvailableSeats);
    }

    if (setClauses.length === 0) {
      throw new AppError(400, "At least one field is required to update");
    }

    setClauses.push("updated_at = NOW()");
    values.push(eventId);

    const updateResult = await client.query<IEvent>(
      `UPDATE events
       SET ${setClauses.join(", ")}
       WHERE id = $${values.length}
       RETURNING id, title, description, category, date, location, total_seats, available_seats, price, organizer_id, created_at, updated_at`,
      values,
    );

    const updatedEvent = updateResult.rows[0];
    if (!updatedEvent) {
      throw new AppError(500, "Failed to update event");
    }

    await client.query("COMMIT");
    return updatedEvent;
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
};

const deleteEvent = async (
  eventId: number,
  user: { id: number; role: UserRole },
): Promise<null> => {
  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    const existingResult = await client.query<{
      id: number;
      organizer_id: number;
    }>("SELECT id, organizer_id FROM events WHERE id = $1 FOR UPDATE", [
      eventId,
    ]);

    const existingEvent = existingResult.rows[0];
    if (!existingEvent) {
      throw new AppError(404, "Event not found");
    }

    if (user.role !== "organizer" || existingEvent.organizer_id !== user.id) {
      throw new AppError(
        403,
        "Forbidden: You can only delete your own events",
      );
    }

    const confirmedBookings = await client.query<{ exists: number }>(
      "SELECT 1 AS exists FROM bookings WHERE event_id = $1 AND status = 'confirmed' LIMIT 1",
      [eventId],
    );

    if (confirmedBookings.rows.length > 0) {
      throw new AppError(
        400,
        "Cannot delete event with confirmed bookings",
      );
    }

    await client.query("DELETE FROM events WHERE id = $1", [eventId]);

    await client.query("COMMIT");
    return null;
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
};

export const eventService = {
  createEvent,
  getAllEvents,
  getEventById,
  updateEvent,
  deleteEvent,
};
