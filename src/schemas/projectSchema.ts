import { z } from "zod";
import { PLATFORM_OPTIONS, REGEX } from "@/constants";

export const projectSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "project:validation.nameMin")
    .max(120, "project:validation.nameMax")
    .regex(REGEX.PROJECT_NAME, "project:validation.nameInvalid"),
  platforms: z
    .array(z.enum(PLATFORM_OPTIONS))
    .min(1, "project:validation.platformsMin"),
  platformOtherText: z
    .string()
    .trim()
    .max(80, "project:validation.platformOtherMax"),
  version: z
    .string()
    .trim()
    .min(1, "project:validation.versionRequired")
    .max(32, "project:validation.versionMax")
    .regex(REGEX.VERSION, "project:validation.versionInvalid"),
  isArchived: z.boolean(),
});

export type ProjectFormValues = z.infer<typeof projectSchema>;
