import type {
  AddWorkLogPayload,
  ReorderTasksPayload,
  TaskItem,
  TaskListQuery,
  TaskListResponse,
  TaskPayload,
  UpsertWorkLogByDatePayload,
} from "@/types";
import { http } from "./http";

export const taskApi = {
  async getAll(params: TaskListQuery = {}): Promise<TaskListResponse> {
    const { data } = await http.get<TaskListResponse>("/tasks", { params });
    return data;
  },

  async getById(id: string): Promise<TaskItem> {
    const { data } = await http.get<TaskItem>(`/tasks/${id}`);
    return data;
  },

  async create(payload: TaskPayload): Promise<TaskItem> {
    const { data } = await http.post<TaskItem>("/tasks", payload);
    return data;
  },

  async update(id: string, payload: Partial<TaskPayload>): Promise<TaskItem> {
    const { data } = await http.put<TaskItem>(`/tasks/${id}`, payload);
    return data;
  },

  async reorder(payload: ReorderTasksPayload): Promise<{ updated: number }> {
    const { data } = await http.patch<{ updated: number }>(
      "/tasks/reorder",
      payload,
    );
    return data;
  },

  async remove(id: string): Promise<{ message: string; id: string }> {
    const { data } = await http.delete<{ message: string; id: string }>(
      `/tasks/${id}`,
    );
    return data;
  },

  async addWorkLog(id: string, payload: AddWorkLogPayload): Promise<TaskItem> {
    const { data } = await http.post<TaskItem>(`/tasks/${id}/logs`, payload);
    return data;
  },

  async upsertWorkLogByDate(
    id: string,
    payload: UpsertWorkLogByDatePayload,
  ): Promise<TaskItem> {
    const { data } = await http.put<TaskItem>(
      `/tasks/${id}/logs/by-date`,
      payload,
    );
    return data;
  },

  async deleteWorkLog(id: string, logId: string): Promise<TaskItem> {
    const { data } = await http.delete<TaskItem>(`/tasks/${id}/logs/${logId}`);
    return data;
  },
};
