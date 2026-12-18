import dayjs from "dayjs";
import type { TaskStatus } from "@/constants";
import type { TaskItem, TaskProjectRef } from "@/types";

export const STATUS_STYLES: Record<
  TaskStatus,
  { dot: string; badge: string; columnTint: string }
> = {
  todo: {
    dot: "bg-slate-400",
    badge: "border-slate-200 bg-slate-100 text-slate-700",
    columnTint: "bg-muted/40",
  },
  in_progress: {
    dot: "bg-blue-500",
    badge: "border-blue-200 bg-blue-50 text-blue-700",
    columnTint: "bg-blue-50/40 dark:bg-blue-950/10",
  },
  pending: {
    dot: "bg-amber-500",
    badge: "border-amber-200 bg-amber-50 text-amber-700",
    columnTint: "bg-amber-50/40 dark:bg-amber-950/10",
  },
  done: {
    dot: "bg-emerald-500",
    badge: "border-emerald-200 bg-emerald-50 text-emerald-700",
    columnTint: "bg-emerald-50/40 dark:bg-emerald-950/10",
  },
};

export function getTaskProject(task: TaskItem): TaskProjectRef | null {
  if (task.projectId && typeof task.projectId === "object") {
    return task.projectId;
  }
  return null;
}

export function getTaskProjectId(task: TaskItem): string {
  return typeof task.projectId === "string"
    ? task.projectId
    : (task.projectId?._id ?? "");
}

/** Lấy ngày Thứ 2 của tuần chứa `baseDate` */
export function getMondayOfWeek(baseDate: string | Date = new Date()) {
  const d = dayjs(baseDate);
  const day = d.day(); // 0 = CN, 1 = T2 ... 6 = T7
  const diff = day === 0 ? -6 : 1 - day;
  return d.add(diff, "day").startOf("day");
}

export function getWeekRange(weekOffset = 0): {
  fromDate: string;
  toDate: string;
} {
  const monday = getMondayOfWeek().add(weekOffset * 7, "day");
  return {
    fromDate: monday.format("YYYY-MM-DD"),
    toDate: monday.add(6, "day").format("YYYY-MM-DD"),
  };
}

export function getTimesheetDays(anchorDate?: string) {
  const monday = getMondayOfWeek(anchorDate || new Date());
  return Array.from({ length: 6 }).map((_, index) => {
    const d = monday.add(index, "day");
    return {
      iso: d.format("YYYY-MM-DD"),
      shortDate: d.format("DD/MM"),
      dayLabel: d.format("ddd"),
      isToday: d.format("YYYY-MM-DD") === dayjs().format("YYYY-MM-DD"),
    };
  });
}
