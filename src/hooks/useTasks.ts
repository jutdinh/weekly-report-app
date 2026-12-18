import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { taskApi } from "@/api/task.api";
import { QUERY_CONFIG } from "@/constants";
import type {
  AddWorkLogPayload,
  ReorderTasksPayload,
  TaskListQuery,
  TaskListResponse,
  TaskPayload,
  UpsertWorkLogByDatePayload,
} from "@/types";
import { activityLogKeys } from "./useActivityLogs";

export const taskKeys = {
  all: ["tasks"] as const,
  lists: () => [...taskKeys.all, "list"] as const,
  list: (query: TaskListQuery) => [...taskKeys.lists(), query] as const,
  details: () => [...taskKeys.all, "detail"] as const,
  detail: (id: string) => [...taskKeys.details(), id] as const,
};

export function useTasks(query: TaskListQuery) {
  return useQuery({
    queryKey: taskKeys.list(query),
    queryFn: () => taskApi.getAll(query),
    placeholderData: keepPreviousData,
    staleTime: QUERY_CONFIG.STALE_TIME_SHORT,
  });
}

export function useCreateTask() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: TaskPayload) => taskApi.create(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: taskKeys.all });
      queryClient.invalidateQueries({ queryKey: activityLogKeys.all });
    },
  });
}

export function useUpdateTask() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      id,
      payload,
    }: {
      id: string;
      payload: Partial<TaskPayload>;
    }) => taskApi.update(id, payload),
    onSuccess: (updated) => {
      queryClient.setQueryData(taskKeys.detail(updated._id), updated);
      queryClient.invalidateQueries({ queryKey: taskKeys.all });
      queryClient.invalidateQueries({ queryKey: activityLogKeys.all });
    },
  });
}

export function useReorderTasks() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: ReorderTasksPayload) => taskApi.reorder(payload),
    onMutate: async (payload) => {
      await queryClient.cancelQueries({ queryKey: taskKeys.lists() });
      const previousLists = queryClient.getQueriesData<TaskListResponse>({
        queryKey: taskKeys.lists(),
      });

      const patchMap = new Map(payload.items.map((item) => [item.id, item]));

      queryClient.setQueriesData<TaskListResponse>(
        { queryKey: taskKeys.lists() },
        (old) => {
          if (!old) return old;
          const nextItems = old.items.map((task) => {
            const patch = patchMap.get(task._id);
            if (!patch) return task;
            return {
              ...task,
              status: patch.status,
              order: patch.order,
              progress:
                patch.progress !== undefined
                  ? patch.progress
                  : patch.status === "done"
                    ? 100
                    : task.progress,
              isPendingPreviousWeek:
                patch.isPendingPreviousWeek !== undefined
                  ? patch.isPendingPreviousWeek
                  : patch.status === "pending"
                    ? true
                    : patch.status === "done"
                      ? false
                      : task.isPendingPreviousWeek,
            };
          });

          const byStatus = { todo: 0, in_progress: 0, pending: 0, done: 0 };
          nextItems.forEach((t) => {
            byStatus[t.status] += 1;
          });

          return {
            ...old,
            items: nextItems,
            summary: { ...old.summary, byStatus },
          };
        },
      );

      return { previousLists };
    },
    onError: (_err, _vars, ctx) => {
      ctx?.previousLists?.forEach(([queryKey, data]) => {
        queryClient.setQueryData(queryKey, data);
      });
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: taskKeys.all });
      queryClient.invalidateQueries({ queryKey: activityLogKeys.all });
    },
  });
}

export function useDeleteTask() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => taskApi.remove(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: taskKeys.all });
      queryClient.invalidateQueries({ queryKey: activityLogKeys.all });
    },
  });
}

export function useAddWorkLog() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: AddWorkLogPayload }) =>
      taskApi.addWorkLog(id, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: taskKeys.all });
      queryClient.invalidateQueries({ queryKey: activityLogKeys.all });
    },
  });
}

export function useUpsertWorkLogByDate() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      id,
      payload,
    }: {
      id: string;
      payload: UpsertWorkLogByDatePayload;
    }) => taskApi.upsertWorkLogByDate(id, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: taskKeys.all });
      queryClient.invalidateQueries({ queryKey: activityLogKeys.all });
    },
  });
}

export function useDeleteWorkLog() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, logId }: { id: string; logId: string }) =>
      taskApi.deleteWorkLog(id, logId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: taskKeys.all });
      queryClient.invalidateQueries({ queryKey: activityLogKeys.all });
    },
  });
}
