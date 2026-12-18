export const LOG_ENTITY_TYPES = [
  "project",
  "task",
  "work_log",
  "weekly_report",
  "auth",
] as const;

export type LogEntityType = (typeof LOG_ENTITY_TYPES)[number];

export const LOG_ACTIONS = [
  "CREATE",
  "UPDATE",
  "DELETE",
  "ARCHIVE",
  "UNARCHIVE",
  "ADD_LOG",
  "UPDATE_LOG",
  "DELETE_LOG",
  "EXPORT_DOCX",
] as const;

export type LogAction = (typeof LOG_ACTIONS)[number];

export const LOG_ACTION_BADGE_VARIANT: Record<
  LogAction,
  "default" | "secondary" | "destructive" | "outline"
> = {
  CREATE: "default",
  UPDATE: "secondary",
  DELETE: "destructive",
  ARCHIVE: "outline",
  UNARCHIVE: "outline",
  ADD_LOG: "default",
  UPDATE_LOG: "secondary",
  DELETE_LOG: "destructive",
  EXPORT_DOCX: "default",
};
