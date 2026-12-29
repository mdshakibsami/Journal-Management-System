import { z } from "zod";

export const objectIdSchema = z
  .string()
  .regex(/^[a-f\d]{24}$/i, "Invalid identifier");

const emailSchema = z.string().trim().email("A valid email address is required");
const captchaTokenSchema = z.string().min(1, "Captcha is required");

export const registerSchema = z
  .object({
    name: z.string().trim().min(1, "Name is required"),
    username: z.string().trim().min(1, "Username is required"),
    email: emailSchema,
    password: z.string().min(1, "Password is required"),
    captchaToken: captchaTokenSchema,
  })
  .passthrough();

export const loginSchema = z
  .object({
    email: z.string().trim().optional(),
    username: z.string().trim().optional(),
    password: z.string().min(1, "Password is required"),
    captchaToken: captchaTokenSchema,
  })
  .passthrough()
  .refine((data) => Boolean(data.email || data.username), {
    message: "Email or username is required",
    path: ["email"],
  });

export const forgotPasswordSchema = z
  .object({
    email: emailSchema,
    captchaToken: captchaTokenSchema,
  })
  .passthrough();

export const resetPasswordSchema = z
  .object({
    oldPassword: z.string().min(1, "Old password is required"),
    newPassword: z.string().min(1, "New password is required"),
  })
  .passthrough();

export const resetPasswordWithTokenSchema = z
  .object({
    newPassword: z.string().min(1, "New password is required"),
  })
  .passthrough();

export const refreshTokenSchema = z
  .object({
    refreshToken: z.string().min(1).optional(),
  })
  .passthrough();

export const tokenParamsSchema = z.object({
  token: z.string().min(1, "Token is required"),
});

export const idParamsSchema = z.object({
  id: objectIdSchema,
});

export const submitArticleSchema = z
  .object({
    title: z.string().trim().min(1, "Title is required"),
    abstract: z.string().trim().min(1, "Abstract is required"),
    keywords: z.string().trim().min(1, "Keywords are required"),
    authors: z.string().min(1, "Authors are required"),
  })
  .passthrough();

export const createIssueSchema = z
  .object({
    volume: z.coerce.number().int().positive("Volume must be positive"),
    number: z.coerce.number().int().positive("Issue number must be positive"),
    year: z.coerce
      .number()
      .int()
      .min(1900, "Year is invalid")
      .max(2200, "Year is invalid"),
    description: z.string().optional(),
  })
  .passthrough();

export const publishArticleSchema = z
  .object({
    issueId: objectIdSchema,
  })
  .passthrough();
