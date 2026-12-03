import { z } from "zod";

export const loginSchema = z
  .object({
    username: z.string().trim().optional(),
    email: z
      .string()
      .trim()
      .email("Enter a valid email address")
      .optional()
      .or(z.literal("")),
    password: z.string().min(8, "Password must be at least 8 characters"),
  })
  .refine((v) => Boolean(v.username || v.email), {
    message: "Provide either a username or email",
    path: ["username"],
  });

export const registerSchema = z.object({
  username: z.string().trim().min(2, "Username is required"),
  firstName: z.string().trim().min(1, "First name is required"),
  lastName: z.string().trim().min(1, "Last name is required"),
  email: z.string().trim().email("Enter a valid email address"),
  password: z
    .string()
    .min(8, "Minimum 8 characters")
    .max(20, "Maximum 20 characters")
    .regex(/\d/, "Include at least one number")
    .regex(/[a-z]/, "Include at least one lowercase letter")
    .regex(/[A-Z]/, "Include at least one uppercase letter")
    .regex(/[^A-Za-z0-9]/, "Include at least one special character"),
  image: z
    .string()
    .trim()
    .url("Must be a valid image URL")
    .optional()
    .or(z.literal("")),
  biography: z.string().trim().max(300).optional().or(z.literal("")),
});

export const updateProfileSchema = registerSchema.partial().extend({
  password: z.string().min(8).max(20).optional().or(z.literal("")),
});

export const contactSchema = z.object({
  name: z.string().trim().min(3, "Name must be at least 3 characters"),
  email: z.string().trim().email("Invalid email address"),
  message: z.string().trim().min(10, "Message must be at least 10 characters"),
});

export const paymentSchema = z.object({
  fullName: z.string().trim().min(2, "Full name is required"),
  email: z.string().trim().email("Valid email is required"),
});

export type LoginInput = z.infer<typeof loginSchema>;
export type RegisterInput = z.infer<typeof registerSchema>;
export type UpdateProfileInput = z.infer<typeof updateProfileSchema>;
export type ContactInput = z.infer<typeof contactSchema>;
export type PaymentInput = z.infer<typeof paymentSchema>;