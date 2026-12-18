import type {
  PaginatedResponse,
  ProjectItem,
  ProjectListQuery,
  ProjectOptionItem,
  ProjectPayload,
} from "@/types";
import { http } from "./http";

export const projectApi = {
  async getAll(
    params: ProjectListQuery = {},
  ): Promise<PaginatedResponse<ProjectItem>> {
    const { data } = await http.get<PaginatedResponse<ProjectItem>>(
      "/projects",
      { params },
    );
    return data;
  },

  async getOptions(includeArchived = false): Promise<ProjectOptionItem[]> {
    const { data } = await http.get<ProjectOptionItem[]>("/projects/options", {
      params: { includeArchived: String(includeArchived) },
    });
    return data;
  },

  async getById(id: string): Promise<ProjectItem> {
    const { data } = await http.get<ProjectItem>(`/projects/${id}`);
    return data;
  },

  async create(payload: ProjectPayload): Promise<ProjectItem> {
    const { data } = await http.post<ProjectItem>("/projects", payload);
    return data;
  },

  async update(
    id: string,
    payload: Partial<ProjectPayload>,
  ): Promise<ProjectItem> {
    const { data } = await http.put<ProjectItem>(`/projects/${id}`, payload);
    return data;
  },

  // Server xử lý archive/unarchive ngay trên PUT /api/projects/:id
  async toggleArchive(id: string, isArchived: boolean): Promise<ProjectItem> {
    const { data } = await http.put<ProjectItem>(`/projects/${id}`, {
      isArchived,
    });
    return data;
  },

  async remove(id: string): Promise<{ message: string; id: string }> {
    const { data } = await http.delete<{ message: string; id: string }>(
      `/projects/${id}`,
    );
    return data;
  },
};
