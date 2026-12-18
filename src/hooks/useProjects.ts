import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { projectApi, type GetProjectsParams } from "@/api/projectApi";
import type { ProjectFormValues } from "@/schemas/projectSchema";

export const projectKeys = {
  all: ["projects"] as const,
  lists: () => [...projectKeys.all, "list"] as const,
  list: (params?: GetProjectsParams) =>
    [...projectKeys.lists(), params ?? {}] as const,
  options: (includeArchived = false) =>
    [...projectKeys.all, "options", includeArchived] as const,
  details: () => [...projectKeys.all, "detail"] as const,
  detail: (id: string) => [...projectKeys.details(), id] as const,
};

export function useProjects(params?: GetProjectsParams) {
  return useQuery({
    queryKey: projectKeys.list(params),
    queryFn: () => projectApi.getAll(params),
    placeholderData: keepPreviousData,
    staleTime: 60_000,
  });
}

export function useProjectOptions(includeArchived = false) {
  return useQuery({
    queryKey: projectKeys.options(includeArchived),
    queryFn: () => projectApi.getOptions(includeArchived),
    staleTime: 5 * 60_000,
  });
}

export function useCreateProject() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: ProjectFormValues) => projectApi.create(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: projectKeys.all });
    },
  });
}

export function useUpdateProject() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      id,
      payload,
    }: {
      id: string;
      payload: Partial<ProjectFormValues>;
    }) => projectApi.update(id, payload),
    onSuccess: (updated) => {
      queryClient.setQueryData(projectKeys.detail(updated._id), updated);
      queryClient.invalidateQueries({ queryKey: projectKeys.all });
    },
  });
}

export function useDeleteProject() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => projectApi.remove(id),
    onSuccess: (_res, deletedId) => {
      queryClient.removeQueries({ queryKey: projectKeys.detail(deletedId) });
      queryClient.invalidateQueries({ queryKey: projectKeys.all });
    },
  });
}
