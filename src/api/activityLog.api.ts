import type {
  ActivityLogItem,
  ActivityLogListQuery,
  PaginatedResponse,
} from "@/types";
import { http } from "./http";

export const activityLogApi = {
  async getAll(
    params: ActivityLogListQuery = {},
  ): Promise<PaginatedResponse<ActivityLogItem>> {
    const { data } = await http.get<PaginatedResponse<ActivityLogItem>>(
      "/logs",
      { params },
    );
    return data;
  },
};
