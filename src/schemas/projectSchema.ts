import { z } from "zod";

export const PLATFORM_OPTIONS = [
  "SaaS",
  "Desktop",
  "Mobile",
  "R-Link",
  "Other",
] as const;

export type PlatformType = (typeof PLATFORM_OPTIONS)[number];

export type ProjectSortField = "updatedAt" | "createdAt" | "name" | "version";

export interface ProjectItem {
  _id: string;
  userId: string;
  name: string;
  platforms: PlatformType[];
  platformOtherText: string;
  version: string;
  isArchived: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface ProjectOption {
  _id: string;
  name: string;
  version: string;
  platforms: PlatformType[];
  platformOtherText: string;
  isArchived: boolean;
}

const PROJECT_NAME_REGEX = /^[\p{L}\p{N}._\-\s/()]+$/u;
const VERSION_REGEX = /^[a-zA-Z0-9._-]+$/;

export const projectSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Tên dự án tối thiểu 2 ký tự")
    .max(120, "Tên dự án tối đa 120 ký tự")
    .regex(
      PROJECT_NAME_REGEX,
      "Tên dự án chỉ gồm chữ, số, khoảng trắng và ký tự . _ - / ( )",
    ),
  platforms: z
    .array(z.enum(PLATFORM_OPTIONS))
    .min(1, "Vui lòng chọn ít nhất 1 nền tảng"),
  platformOtherText: z
    .string()
    .trim()
    .max(80, "Mô tả nền tảng khác tối đa 80 ký tự"),
  version: z
    .string()
    .trim()
    .min(1, "Vui lòng nhập phiên bản")
    .max(32, "Phiên bản tối đa 32 ký tự")
    .regex(
      VERSION_REGEX,
      "Phiên bản chỉ gồm chữ, số và ký tự . _ - (VD: 1.0.2.7)",
    ),
  isArchived: z.boolean(),
});

export type ProjectFormValues = z.infer<typeof projectSchema>;
