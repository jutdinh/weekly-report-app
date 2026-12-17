import { z } from "zod";

export const loginSchema = z.object({
  username: z
    .string()
    .trim()
    .min(1, "Vui lòng nhập tài khoản")
    .max(64, "Tài khoản không hợp lệ"),
  password: z
    .string()
    .min(1, "Vui lòng nhập mật khẩu")
    .max(128, "Mật khẩu không hợp lệ"),
});

export const passwordSchema = z
  .string()
  .min(8, "Mật khẩu tối thiểu 8 ký tự")
  .max(64, "Mật khẩu tối đa 64 ký tự")
  .regex(/^\S+$/, "Mật khẩu không được chứa khoảng trắng")
  .regex(/[A-Z]/, "Mật khẩu phải có ít nhất 1 chữ hoa")
  .regex(/[a-z]/, "Mật khẩu phải có ít nhất 1 chữ thường")
  .regex(/[0-9]/, "Mật khẩu phải có ít nhất 1 chữ số")
  .regex(/[^A-Za-z0-9]/, "Mật khẩu phải có ít nhất 1 ký tự đặc biệt");

export const registerSchema = z.object({
  username: z
    .string()
    .trim()
    .min(2, "Username tối thiểu 2 ký tự")
    .max(32, "Username tối đa 32 ký tự")
    .regex(/^[a-zA-Z0-9._-]+$/, "Username chỉ gồm chữ, số và . _ -"),
  password: passwordSchema,
  name: z.string().trim().optional(),
  email: z
    .string()
    .trim()
    .email("Email không hợp lệ")
    .optional()
    .or(z.literal("")),
  defaultGroup: z.string().trim().optional(),
  defaultRecipient: z.string().trim().optional(),
});

export type LoginFormValues = z.infer<typeof loginSchema>;
export type RegisterFormValues = z.infer<typeof registerSchema>;
