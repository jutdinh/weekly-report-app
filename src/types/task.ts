import type { TaskStatus } from "@/constants";
import type { PaginatedResponse, PaginationQuery } from "./pagination";
import type { ProjectItem } from "./project";

export interface WorkLogItem {
  _id?: string;
  date: string; // YYYY-MM-DD
  hours: number;
  note?: string;
  loggedAt?: string;
}

export type TaskProjectRef = Pick<
  ProjectItem,
  "_id" | "name" | "version" | "platforms" | "platformOtherText" | "isArchived"
>;

export interface TaskItem {
  _id: string;
  userId: string;
  projectId: TaskProjectRef | string;
  status: TaskStatus;
  order: number;
  code: string;
  title: string;
  details: string;
  docLink: string;
  fileName: string;
  startDate: string;
  endDate: string;
  logs: WorkLogItem[];
  progress: number;
  supportIssue: string;
  isPendingPreviousWeek: boolean;
  pendingStatus: string;
  nextStep: string;
  requiredEndDate: string;
  totalHours: number;
  periodHours: number;
  createdAt: string;
  updatedAt: string;
}

export interface TaskListSummary {
  totalTasks: number;
  totalPeriodHours: number;
  byStatus: Record<TaskStatus, number>;
}

export interface TaskListResponse extends PaginatedResponse<TaskItem> {
  summary: TaskListSummary;
}

export interface TaskListQuery extends PaginationQuery {
  fromDate?: string;
  toDate?: string;
  strictLogs?: "true" | "false";
  projectId?: string;
  status?: TaskStatus | string;
  pending?: "true" | "false";
}

export interface TaskPayload {
  projectId: string;
  status?: TaskStatus;
  order?: number;
  code?: string;
  title: string;
  details?: string;
  docLink?: string;
  fileName?: string;
  startDate?: string;
  endDate?: string;
  logs?: WorkLogItem[];
  progress?: number;
  supportIssue?: string;
  isPendingPreviousWeek?: boolean;
  pendingStatus?: string;
  nextStep?: string;
  requiredEndDate?: string;
}

export interface ReorderTaskItem {
  id: string;
  status: TaskStatus;
  order: number;
  progress?: number;
  isPendingPreviousWeek?: boolean;
}

export interface ReorderTasksPayload {
  items: ReorderTaskItem[];
  movedTaskId?: string;
}

export interface AddWorkLogPayload {
  date: string;
  hours: number;
  note?: string;
}

export interface UpsertWorkLogByDatePayload {
  date: string;
  hours: number;
  note?: string;
}
