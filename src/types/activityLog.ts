import type { LogAction, LogEntityType } from "@/constants";
import type { PaginationQuery } from "./pagination";

export interface ActivityLogItem {
  _id: string;
  userId: string;
  entityType: LogEntityType;
  entityId: string | null;
  action: LogAction;
  summary: string;
  metadata?: Record<string, unknown>;
  createdAt: string;
}

export interface ActivityLogListQuery extends PaginationQuery {
  entityType?: LogEntityType | string;
  action?: LogAction | string;
  entityId?: string;
  fromDate?: string;
  toDate?: string;
}
