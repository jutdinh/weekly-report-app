import { z } from "zod";

const USERNAME_REGEX = /^[a-zA-Z0-9._-]+$/;
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const optionalText = (max: number, label: string) =>
  z.string().trim().max(max, `${label} tối đa ${max} ký tự`).optional();

export const usernameSchema = z
  .string()
  .trim()
  .min(2, "Username tối thiểu 2 ký tự")
  .max(32, "Username tối đa 32 ký tự")
  .regex(USERNAME_REGEX, "Username chỉ gồm chữ, số và ký tự . _ -");

export const passwordSchema = z
  .string()
  .min(8, "Mật khẩu tối thiểu 8 ký tự")
  .max(255, "Mật khẩu tối đa 255 ký tự")
  .regex(/^\S+$/, "Mật khẩu không được chứa khoảng trắng")
  .regex(/[A-Z]/, "Mật khẩu phải có ít nhất 1 chữ hoa")
  .regex(/[a-z]/, "Mật khẩu phải có ít nhất 1 chữ thường")
  .regex(/\d/, "Mật khẩu phải có ít nhất 1 chữ số")
  .regex(/[^A-Za-z0-9]/, "Mật khẩu phải có ít nhất 1 ký tự đặc biệt");

export const optionalEmailSchema = z
  .string()
  .trim()
  .max(100, "Email tối đa 100 ký tự")
  .refine((val) => val === "" || EMAIL_REGEX.test(val), "Email không hợp lệ")
  .optional();

export const loginSchema = z.object({
  username: z
    .string()
    .trim()
    .min(1, "Vui lòng nhập tài khoản")
    .max(64, "Tài khoản không hợp lệ"),
  password: z
    .string()
    .min(1, "Vui lòng nhập mật khẩu")
    .max(255, "Mật khẩu không hợp lệ"),
  rememberMe: z.boolean(),
});

export const registerSchema = z
  .object({
    username: usernameSchema,
    password: passwordSchema,
    confirmPassword: z.string().min(1, "Vui lòng nhập lại mật khẩu"),
    name: optionalText(80, "Họ tên"),
    email: optionalEmailSchema,
    defaultGroup: optionalText(80, "Nhóm mặc định"),
    defaultRecipient: optionalText(80, "Người nhận mặc định"),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Mật khẩu nhập lại không khớp",
    path: ["confirmPassword"],
  });

export const forgotPasswordSchema = z.object({
  identifier: z
    .string()
    .trim()
    .min(1, "Vui lòng nhập tài khoản hoặc email")
    .max(100, "Thông tin không hợp lệ"),
});

export const resetPasswordSchema = z
  .object({
    newPassword: passwordSchema,
    confirmPassword: z.string().min(1, "Vui lòng nhập lại mật khẩu mới"),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    message: "Mật khẩu nhập lại không khớp",
    path: ["confirmPassword"],
  });

export type LoginFormValues = z.infer<typeof loginSchema>;
export type RegisterFormValues = z.infer<typeof registerSchema>;
export type ForgotPasswordFormValues = z.infer<typeof forgotPasswordSchema>;
export type ResetPasswordFormValues = z.infer<typeof resetPasswordSchema>;
