import { http } from "./http";
import type { PaginatedResponse, PaginationParams } from "@/types/pagination";
import type {
  PlatformType,
  ProjectFormValues,
  ProjectItem,
  ProjectOption,
  ProjectSortField,
} from "@/schemas/projectSchema";

export interface GetProjectsParams extends PaginationParams {
  archived?: "true" | "false";
  platform?: PlatformType | "";
  sortBy?: ProjectSortField;
}

export const projectApi = {
  getAll: async (
    params?: GetProjectsParams,
  ): Promise<PaginatedResponse<ProjectItem>> => {
    const query: Record<string, string | number> = {};
    if (params?.page) query.page = params.page;
    if (params?.limit) query.limit = params.limit;
    if (params?.sortBy) query.sortBy = params.sortBy;
    if (params?.sortOrder) query.sortOrder = params.sortOrder;
    if (params?.archived) query.archived = params.archived;
    if (params?.platform) query.platform = params.platform;
    if (params?.search?.trim()) query.search = params.search.trim();

    const { data } = await http.get<PaginatedResponse<ProjectItem>>(
      "/projects",
      { params: query },
    );
    return data;
  },

  getOptions: async (includeArchived = false): Promise<ProjectOption[]> => {
    const { data } = await http.get<ProjectOption[]>("/projects/options", {
      params: includeArchived ? { includeArchived: "true" } : undefined,
    });
    return data;
  },

  getById: async (id: string): Promise<ProjectItem> => {
    const { data } = await http.get<ProjectItem>(`/projects/${id}`);
    return data;
  },

  create: async (payload: ProjectFormValues): Promise<ProjectItem> => {
    const { data } = await http.post<ProjectItem>("/projects", payload);
    return data;
  },

  update: async (
    id: string,
    payload: Partial<ProjectFormValues>,
  ): Promise<ProjectItem> => {
    const { data } = await http.put<ProjectItem>(`/projects/${id}`, payload);
    return data;
  },

  remove: async (id: string): Promise<{ message: string; id: string }> => {
    const { data } = await http.delete<{ message: string; id: string }>(
      `/projects/${id}`,
    );
    return data;
  },
};
