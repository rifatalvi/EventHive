import { z } from "zod";

const signupSchema = z.object({
  name: z.string().trim().min(1, "Name is required"),
  email: z.string().trim().email("Please provide a valid email address"),
  password: z.string().min(6, "Password must be at least 6 characters"),
  role: z
    .enum(["attendee", "organizer"], {
      message: "Role must be either attendee or organizer",
    })
    .optional()
    .default("attendee"),
});

const loginSchema = z.object({
  email: z.string().trim().email("Please provide a valid email address"),
  password: z.string().min(1, "Password is required"),
});

export const authValidation = {
  signupSchema,
  loginSchema,
};
