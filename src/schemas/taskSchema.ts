import { z } from "zod";
import { DEFAULT_TASK_CODE, TASK_STATUSES } from "@/constants";

export const workLogSchema = z.object({
  _id: z.string().optional(),
  date: z.string().trim().min(1, "task:validation.logDateRequired"),
  hours: z
    .number()
    .gt(0, "task:validation.logHoursRange")
    .max(24, "task:validation.logHoursRange"),
  note: z.string().trim(),
});

export const taskSchema = z
  .object({
    projectId: z.string().trim().min(1, "task:validation.projectRequired"),
    status: z.enum(TASK_STATUSES),
    code: z
      .string()
      .trim()
      .max(60, "task:validation.codeMax")
      .transform((val) => val || DEFAULT_TASK_CODE),
    title: z
      .string()
      .trim()
      .min(2, "task:validation.titleMin")
      .max(200, "task:validation.titleMax"),
    details: z.string().trim(),
    docLink: z.string().trim(),
    fileName: z.string().trim(),
    startDate: z.string().trim(),
    endDate: z.string().trim(),
    progress: z
      .number()
      .min(0, "task:validation.progressRange")
      .max(100, "task:validation.progressRange"),
    supportIssue: z.string().trim(),
    isPendingPreviousWeek: z.boolean(),
    pendingStatus: z.string().trim(),
    nextStep: z.string().trim(),
    requiredEndDate: z.string().trim(),
    logs: z.array(workLogSchema),
  })
  .superRefine((data, ctx) => {
    if (data.startDate && data.endDate && data.endDate < data.startDate) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["endDate"],
        message: "task:validation.dateOrderInvalid",
      });
    }
  });

export type TaskFormValues = z.input<typeof taskSchema>;
