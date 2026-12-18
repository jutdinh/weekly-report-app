export const TASK_STATUSES = [
  "todo",
  "in_progress",
  "pending",
  "done",
] as const;
export type TaskStatus = (typeof TASK_STATUSES)[number];

export const TASK_VIEW_MODES = ["kanban", "timesheet", "table"] as const;
export type TaskViewMode = (typeof TASK_VIEW_MODES)[number];

export const PROGRESS_PRESETS = [0, 25, 50, 75, 100] as const;
export const QUICK_HOUR_PRESETS = [1, 2, 4, 8] as const;

export const TASK_SORT_OPTIONS = [
  { value: "order:asc", labelKey: "filters.sortOrderAsc" },
  { value: "updatedAt:desc", labelKey: "filters.sortUpdatedDesc" },
  { value: "progress:desc", labelKey: "filters.sortProgressDesc" },
  { value: "title:asc", labelKey: "filters.sortTitleAsc" },
] as const;

export type TaskSortValue = (typeof TASK_SORT_OPTIONS)[number]["value"];
