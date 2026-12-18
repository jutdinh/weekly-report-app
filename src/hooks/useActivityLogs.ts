import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { activityLogApi } from "@/api/activityLog.api";
import { QUERY_CONFIG } from "@/constants";
import type { ActivityLogListQuery } from "@/types";

export const activityLogKeys = {
  all: ["activity-logs"] as const,
  lists: () => [...activityLogKeys.all, "list"] as const,
  list: (query: ActivityLogListQuery) =>
    [...activityLogKeys.lists(), query] as const,
};

export function useActivityLogs(query: ActivityLogListQuery) {
  return useQuery({
    queryKey: activityLogKeys.list(query),
    queryFn: () => activityLogApi.getAll(query),
    placeholderData: keepPreviousData,
    staleTime: QUERY_CONFIG.STALE_TIME_SHORT,
  });
}
