import { z } from "zod";

const createEventSchema = z.object({
  title: z.string().trim().min(1, "Title is required"),
  description: z.string().trim().min(1, "Description is required"),
  category: z.string().trim().min(1, "Category is required"),
  date: z
    .string()
    .trim()
    .min(1, "Date is required")
    .refine((value) => !Number.isNaN(Date.parse(value)), {
      message: "Please provide a valid date",
    }),
  location: z.string().trim().min(1, "Location is required"),
  total_seats: z
    .number()
    .int("Total seats must be an integer")
    .min(1, "Total seats must be greater than 0"),
  price: z.number().min(0, "Price must be 0 or greater"),
});

const updateEventSchema = z
  .object({
    title: z.string().trim().min(1, "Title cannot be empty").optional(),
    description: z
      .string()
      .trim()
      .min(1, "Description cannot be empty")
      .optional(),
    category: z.string().trim().min(1, "Category cannot be empty").optional(),
    date: z
      .string()
      .trim()
      .min(1, "Date cannot be empty")
      .refine((value) => !Number.isNaN(Date.parse(value)), {
        message: "Please provide a valid date",
      })
      .optional(),
    location: z.string().trim().min(1, "Location cannot be empty").optional(),
    total_seats: z
      .number()
      .int("Total seats must be an integer")
      .min(1, "Total seats must be greater than 0")
      .optional(),
    price: z.number().min(0, "Price must be 0 or greater").optional(),
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: "At least one field is required to update",
  });

export const eventValidation = {
  createEventSchema,
  updateEventSchema,
};
