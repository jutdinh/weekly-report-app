import { z } from "zod";
import { REGEX } from "@/constants";

export const loginSchema = z.object({
  username: z
    .string()
    .trim()
    .min(1, "auth:validation.usernameRequired")
    .regex(REGEX.USERNAME, "auth:validation.usernameInvalid"),
  password: z.string().min(1, "auth:validation.passwordRequired"),
  rememberMe: z.boolean(),
});

export type LoginFormValues = z.infer<typeof loginSchema>;

export const forgotPasswordSchema = z.object({
  identifier: z.string().trim().min(1, "auth:validation.identifierRequired"),
});

export type ForgotPasswordFormValues = z.infer<typeof forgotPasswordSchema>;

export const resetPasswordSchema = z
  .object({
    newPassword: z.string().min(6, "auth:validation.passwordMin"),
    confirmPassword: z.string().min(1, "auth:validation.passwordRequired"),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    path: ["confirmPassword"],
    message: "auth:validation.confirmPasswordMismatch",
  });

export type ResetPasswordFormValues = z.infer<typeof resetPasswordSchema>;
