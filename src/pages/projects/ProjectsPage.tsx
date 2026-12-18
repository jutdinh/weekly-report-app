import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
import {
  Archive,
  ArchiveRestore,
  ArrowUpDown,
  FolderKanban,
  MoreHorizontal,
  Pencil,
  Plus,
  RefreshCw,
  Search,
  Trash2,
} from "lucide-react";
import { toast } from "sonner";
import {
  PAGINATION,
  PLATFORM_OPTIONS,
  PROJECT_SORT_OPTIONS,
  type ProjectArchiveFilter,
  type ProjectSortValue,
} from "@/constants";
import { useDebounce } from "@/hooks/useDebounce";
import {
  useArchiveProject,
  useDeleteProject,
  useProjects,
} from "@/hooks/useProjects";
import type { ProjectItem } from "@/types";
import { formatDateTime } from "@/utils/date";
import { getApiErrorMessage } from "@/utils/error";
import { ConfirmDialog } from "@/components/shared/ConfirmDialog";
import { DataTablePagination } from "@/components/shared/DataTablePagination";
import { FilterSelect } from "@/components/shared/FilterSelect";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ProjectFormDialog } from "./ProjectFormDialog";
import { TableSkeleton } from "@/components/shared/TableSkeleton";

export function ProjectsPage() {
  const { t } = useTranslation(["project", "common"]);
  const [searchParams, setSearchParams] = useSearchParams();

  const tabParam =
    (searchParams.get("tab") as ProjectArchiveFilter) || "active";
  const platformParam = searchParams.get("platform") || "";
  const sortParam =
    (searchParams.get("sort") as ProjectSortValue) || "updatedAt:desc";
  const pageParam = Math.max(
    1,
    Number(searchParams.get("page")) || PAGINATION.DEFAULT_PAGE,
  );
  const limitParam =
    Number(searchParams.get("limit")) || PAGINATION.DEFAULT_LIMIT;
  const searchUrlParam = searchParams.get("search") || "";

  const [searchInput, setSearchInput] = useState(searchUrlParam);
  const debouncedSearch = useDebounce(searchInput.trim());

  const [formOpen, setFormOpen] = useState(false);
  const [editingProject, setEditingProject] = useState<ProjectItem | null>(
    null,
  );
  const [deletingProject, setDeletingProject] = useState<ProjectItem | null>(
    null,
  );

  function updateQueryParams(
    updates: Record<string, string | number | null | undefined>,
    resetPage = false,
  ) {
    const next = new URLSearchParams(searchParams);
    Object.entries(updates).forEach(([key, value]) => {
      if (value === null || value === undefined || value === "") {
        next.delete(key);
      } else {
        next.set(key, String(value));
      }
    });
    if (resetPage) {
      next.set("page", "1");
    }
    setSearchParams(next, { replace: true });
  }

  useEffect(() => {
    if (debouncedSearch !== searchUrlParam) {
      updateQueryParams({ search: debouncedSearch || null }, true);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debouncedSearch]);

  const [sortBy, sortOrder] = sortParam.split(":") as [string, "asc" | "desc"];

  const archivedQuery =
    tabParam === "active" ? "false" : tabParam === "archived" ? "true" : "all";

  const { data, isLoading, isError, error, refetch, isFetching } = useProjects({
    page: pageParam,
    limit: limitParam,
    search: searchUrlParam || undefined,
    platform: platformParam || undefined,
    archived: archivedQuery,
    sortBy,
    sortOrder,
  });

  const archiveMutation = useArchiveProject();
  const deleteMutation = useDeleteProject();

  const platformOptions = useMemo(
    () => PLATFORM_OPTIONS.map((p) => ({ value: p, label: p })),
    [],
  );

  const sortOptions = useMemo(
    () =>
      PROJECT_SORT_OPTIONS.map((opt) => ({
        value: opt.value,
        label: t(opt.labelKey),
      })),
    [t],
  );

  const hasActiveFilters = Boolean(searchUrlParam || platformParam);
  const items = data?.items ?? [];

  function handleOpenCreate() {
    setEditingProject(null);
    setFormOpen(true);
  }

  function handleOpenEdit(project: ProjectItem) {
    setEditingProject(project);
    setFormOpen(true);
  }

  async function handleToggleArchive(project: ProjectItem) {
    try {
      await archiveMutation.mutateAsync({
        id: project._id,
        isArchived: !project.isArchived,
      });
      toast.success(
        project.isArchived
          ? t("toast.unarchived", { name: project.name })
          : t("toast.archived", { name: project.name }),
      );
    } catch (err) {
      toast.error(getApiErrorMessage(err));
    }
  }

  async function handleConfirmDelete() {
    if (!deletingProject) return;
    try {
      await deleteMutation.mutateAsync(deletingProject._id);
      toast.success(t("toast.deleted", { name: deletingProject.name }));
      setDeletingProject(null);
    } catch (err) {
      toast.error(getApiErrorMessage(err));
    }
  }

  function handleResetFilters() {
    setSearchInput("");
    updateQueryParams({ search: null, platform: null }, true);
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">
            {t("title")}
          </h1>
          <p className="text-sm text-muted-foreground">{t("description")}</p>
        </div>
        <Button onClick={handleOpenCreate}>
          <Plus className="mr-1.5 size-4" />
          {t("actions.create")}
        </Button>
      </div>

      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <Tabs
          value={tabParam}
          onValueChange={(val) => updateQueryParams({ tab: val }, true)}
        >
          <TabsList>
            <TabsTrigger value="active">{t("tabs.active")}</TabsTrigger>
            <TabsTrigger value="archived">{t("tabs.archived")}</TabsTrigger>
            <TabsTrigger value="all">{t("tabs.all")}</TabsTrigger>
          </TabsList>
        </Tabs>

        <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
          <div className="relative w-full sm:w-64">
            <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder={t("filters.searchPlaceholder")}
              className="pl-9"
            />
          </div>

          <FilterSelect
            value={platformParam}
            onChange={(val) => updateQueryParams({ platform: val }, true)}
            options={platformOptions}
            allLabel={t("filters.allPlatforms")}
            className="sm:w-44"
          />

          <FilterSelect
            value={sortParam}
            onChange={(val) => {
              if (val) updateQueryParams({ sort: val }, true);
            }}
            options={sortOptions}
            icon={ArrowUpDown}
            className="sm:w-48"
          />

          {hasActiveFilters && (
            <Button variant="ghost" size="sm" onClick={handleResetFilters}>
              {t("common:actions.resetFilter")}
            </Button>
          )}
        </div>
      </div>

      {isError ? (
        <div className="flex flex-col items-center justify-center gap-3 rounded-lg border border-destructive/30 bg-destructive/5 py-12 text-center">
          <p className="font-medium text-destructive">
            {t("common:states.loadErrorTitle")}
          </p>
          <p className="text-sm text-muted-foreground">
            {getApiErrorMessage(error)}
          </p>
          <Button variant="outline" size="sm" onClick={() => refetch()}>
            <RefreshCw className="mr-1.5 size-4" />
            {t("common:actions.retry")}
          </Button>
        </div>
      ) : isLoading ? (
        <TableSkeleton columns={5} />
      ) : (
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>{t("table.name")}</TableHead>
              <TableHead>{t("table.platforms")}</TableHead>
              <TableHead>{t("table.version")}</TableHead>
              <TableHead>{t("table.updatedAt")}</TableHead>
              <TableHead className="w-16 text-right">
                {t("table.actions")}
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {items.length === 0 ? (
              <TableRow>
                <TableCell colSpan={5} className="py-12 text-center">
                  <div className="flex flex-col items-center gap-2">
                    <FolderKanban className="size-8 text-muted-foreground" />
                    <p className="font-medium">{t("empty.title")}</p>
                    <p className="text-sm text-muted-foreground">
                      {hasActiveFilters
                        ? t("empty.filtered")
                        : t("empty.default")}
                    </p>
                    {hasActiveFilters ? (
                      <Button
                        variant="outline"
                        size="sm"
                        className="mt-2"
                        onClick={handleResetFilters}
                      >
                        {t("common:actions.resetFilter")}
                      </Button>
                    ) : (
                      <Button
                        size="sm"
                        className="mt-2"
                        onClick={handleOpenCreate}
                      >
                        <Plus className="mr-1.5 size-4" />
                        {t("actions.createFirst")}
                      </Button>
                    )}
                  </div>
                </TableCell>
              </TableRow>
            ) : (
              items.map((project) => (
                <TableRow key={project._id}>
                  <TableCell className="font-medium">
                    <div className="flex items-center gap-2">
                      <span>{project.name}</span>
                      {project.isArchived && (
                        <Badge variant="outline" className="text-[11px]">
                          {t("table.archivedBadge")}
                        </Badge>
                      )}
                    </div>
                  </TableCell>

                  <TableCell>
                    <div className="flex flex-wrap gap-1">
                      {project.platforms.map((platform) => (
                        <Badge
                          key={platform}
                          variant="secondary"
                          className="text-xs font-normal"
                        >
                          {platform === "Other" && project.platformOtherText
                            ? `${platform}: ${project.platformOtherText}`
                            : platform}
                        </Badge>
                      ))}
                    </div>
                  </TableCell>

                  <TableCell>
                    <Badge variant="outline" className="font-mono text-xs">
                      v{project.version}
                    </Badge>
                  </TableCell>

                  <TableCell className="text-sm text-muted-foreground">
                    {formatDateTime(project.updatedAt)}
                  </TableCell>

                  <TableCell className="text-right">
                    <DropdownMenu>
                      <DropdownMenuTrigger
                        render={
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            className="size-8"
                            aria-label={t("table.actions")}
                          />
                        }
                      >
                        <MoreHorizontal className="size-4" />
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem
                          onClick={() => handleOpenEdit(project)}
                        >
                          <Pencil className="mr-2 size-4" />
                          {t("common:actions.edit")}
                        </DropdownMenuItem>
                        <DropdownMenuItem
                          onClick={() => handleToggleArchive(project)}
                        >
                          {project.isArchived ? (
                            <>
                              <ArchiveRestore className="mr-2 size-4" />
                              {t("actions.unarchive")}
                            </>
                          ) : (
                            <>
                              <Archive className="mr-2 size-4" />
                              {t("actions.archive")}
                            </>
                          )}
                        </DropdownMenuItem>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem
                          className="text-destructive focus:text-destructive"
                          onClick={() => setDeletingProject(project)}
                        >
                          <Trash2 className="mr-2 size-4" />
                          {t("actions.delete")}
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      )}

      {data?.pagination && (
        <DataTablePagination
          pagination={data.pagination}
          itemLabel={t("itemLabel")}
          onPageChange={(page) => updateQueryParams({ page })}
          onPageSizeChange={(limit) => updateQueryParams({ limit }, true)}
          disabled={isFetching}
        />
      )}

      <ProjectFormDialog
        open={formOpen}
        onOpenChange={setFormOpen}
        editingProject={editingProject}
      />

      <ConfirmDialog
        open={Boolean(deletingProject)}
        onOpenChange={(open) => {
          if (!open) setDeletingProject(null);
        }}
        title={t("confirmDelete.title")}
        description={t("confirmDelete.description", {
          name: deletingProject?.name ?? "",
          version: deletingProject?.version ?? "",
        })}
        confirmLabel={t("common:actions.delete")}
        isPending={deleteMutation.isPending}
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
}
