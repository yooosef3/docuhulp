import { z } from "zod";

const email = z.email("Enter a valid email address");

export const loginSchema = z.object({
  email,
  password: z.string().min(1, "Enter your password"),
});

// Same limits as the API (bcrypt only uses the first 72 characters)
export const registerSchema = z.object({
  email,
  password: z
    .string()
    .min(8, "Use at least 8 characters")
    .max(72, "Use at most 72 characters"),
});

export type AuthFormValues = z.infer<typeof registerSchema>;
