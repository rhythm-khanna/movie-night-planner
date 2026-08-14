import { z } from "zod";

export const StatusEnum = z.enum(["PLANNED", "COMPLETED"]);
export type Status = z.infer<typeof StatusEnum>;

export const registerSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Name must be at least 2 characters.")
    .max(50, "Name must be 50 characters or fewer."),
  email: z
    .string()
    .trim()
    .toLowerCase()
    .pipe(z.email("Please enter a valid email address.")),
  password: z
    .string()
    .min(8, "Password must be at least 8 characters.")
    .max(72, "Password must be 72 characters or fewer."),
});

export const loginSchema = z.object({
  email: z.string().trim().toLowerCase().pipe(z.email("Please enter a valid email address.")),
  password: z.string().min(1, "Please enter your password."),
});

export const movieNightSchema = z.object({
  title: z
    .string()
    .trim()
    .min(1, "Title is required.")
    .max(100, "Title must be 100 characters or fewer."),
  date: z.coerce.date({ error: "Please choose a valid date." }),
  description: z
    .string()
    .trim()
    .max(500, "Description must be 500 characters or fewer.")
    .optional()
    .transform((value) => (value ? value : null)),
});

const currentYear = new Date().getFullYear();

export const movieSchema = z.object({
  title: z
    .string()
    .trim()
    .min(1, "Movie title is required.")
    .max(100, "Title must be 100 characters or fewer."),
  year: z
    .union([z.literal(""), z.coerce.number()])
    .optional()
    .transform((value) => (value === "" || value === undefined ? null : value))
    .refine(
      (value) =>
        value === null ||
        (Number.isInteger(value) && value >= 1888 && value <= currentYear + 5),
      { message: `Year must be between 1888 and ${currentYear + 5}.` },
    ),
  description: z
    .string()
    .trim()
    .max(300, "Description must be 300 characters or fewer.")
    .optional()
    .transform((value) => (value ? value : null)),
  posterUrl: z
    .union([z.literal(""), z.url("Poster URL must be a valid URL.")])
    .optional()
    .transform((value) => (value ? value : null))
    .refine((value) => value === null || /^https?:\/\//i.test(value), {
      message: "Poster URL must start with http:// or https://.",
    }),
});

export const voteSchema = z.object({
  movieId: z.string().min(1, "Invalid movie."),
});
