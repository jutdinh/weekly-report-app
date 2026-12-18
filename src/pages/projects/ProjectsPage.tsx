import { useEffect, useState, useTransition } from "react";
import { useSearchParams } from "react-router-dom";
import { toast } from "sonner";
import {
  Archive,
  ArchiveRestore,
  ArrowUpDown,
  FolderKanban,
  Loader2,
  MoreHorizontal,
  Pencil,
  Plus,
  RotateCcw,
  Search,
  Trash2,
} from "lucide-react";
import {
  useCreateProject,
  useDeleteProject,
  useProjects,
  useUpdateProject,
} from "@/hooks/useProjects";
import { useDebounce } from "@/hooks/useDebounce";
import {
  PLATFORM_OPTIONS,
  type PlatformType,
  type ProjectFormValues,
  type ProjectItem,
  type ProjectSortField,
} from "@/schemas/projectSchema";
import type { SortOrder } from "@/types/pagination";
import { getApiErrorMessage } from "@/utils/error";
import { formatDateTimeVN, formatDateVN } from "@/utils/formatDate";
import { ProjectFormDialog } from "@/components/projects/ProjectFormDialog";
import { ConfirmDialog } from "@/components/shared/ConfirmDialog";
import { DataTablePagination } from "@/components/shared/DataTablePagination";
import { EmptyState } from "@/components/shared/EmptyState";
import { ErrorState } from "@/components/shared/ErrorState";
import { PageHeader } from "@/components/shared/PageHeader";
import { TableSkeleton } from "@/components/shared/TableSkeleton";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";
import { FilterSelect } from "@/components/shared/FilterSelect";

type ArchiveFilter = "active" | "archived" | "all";
type SortOptionValue =
  | "updatedAt:desc"
  | "createdAt:desc"
  | "name:asc"
  | "name:desc"
  | "version:desc";

const SORT_OPTIONS: { value: SortOptionValue; label: string }[] = [
  { value: "updatedAt:desc", label: "Mới cập nhật" },
  { value: "createdAt:desc", label: "Mới tạo nhất" },
  { value: "name:asc", label: "Tên dự án (A → Z)" },
  { value: "name:desc", label: "Tên dự án (Z → A)" },
  { value: "version:desc", label: "Phiên bản (cao → thấp)" },
];

export function ProjectsPage() {
  const { t } = useTransition("common");
  const [searchParams, setSearchParams] = useSearchParams();

  const statusParam = (searchParams.get("status") as ArchiveFilter) || "active";
  const platformParam =
    (searchParams.get("platform") as PlatformType | "") || "";
  const sortParam =
    (searchParams.get("sort") as SortOptionValue) || "updatedAt:desc";
  const pageParam = Math.max(1, Number(searchParams.get("page")) || 1);
  const limitParam = Number(searchParams.get("limit")) || 10;
  const urlSearch = searchParams.get("q") || "";

  const [searchInput, setSearchInput] = useState(urlSearch);
  const debouncedSearch = useDebounce(searchInput.trim(), 300);

  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingProject, setEditingProject] = useState<ProjectItem | null>(
    null,
  );
  const [formServerError, setFormServerError] = useState("");
  const [deletingProject, setDeletingProject] = useState<ProjectItem | null>(
    null,
  );

  const platformOptions = PLATFORM_OPTIONS.map((p) => ({
    value: p,
    label: p,
  }));

  const sortOptions = [
    { value: "updatedAt:desc", label: t("filters.sortUpdatedDesc") },
    { value: "createdAt:desc", label: t("filters.sortCreatedDesc") },
    { value: "name:asc", label: t("filters.sortNameAsc") },
    { value: "name:desc", label: t("filters.sortNameDesc") },
    { value: "version:desc", label: t("filters.sortVersionDesc") },
  ] as const;

  // Đồng bộ từ khóa tìm kiếm sau debounce lên URL và đưa về trang 1
  useEffect(() => {
    if (debouncedSearch === urlSearch) return;
    setSearchParams(
      (prev) => {
        const next = new URLSearchParams(prev);
        if (debouncedSearch) next.set("q", debouncedSearch);
        else next.delete("q");
        next.set("page", "1");
        return next;
      },
      { replace: true },
    );
  }, [debouncedSearch, urlSearch, setSearchParams]);

  function updateQueryParams(
    updates: Record<string, string | null>,
    resetPage = false,
  ) {
    setSearchParams(
      (prev) => {
        const next = new URLSearchParams(prev);
        for (const [key, value] of Object.entries(updates)) {
          if (value === null || value === "") next.delete(key);
          else next.set(key, value);
        }
        if (resetPage) next.set("page", "1");
        return next;
      },
      { replace: true },
    );
  }

  const [sortBy, sortOrder] = sortParam.split(":") as [
    ProjectSortField,
    SortOrder,
  ];

  const archivedParam =
    statusParam === "active"
      ? "false"
      : statusParam === "archived"
        ? "true"
        : undefined;

  const { data, isLoading, isFetching, isError, error, refetch } = useProjects({
    page: pageParam,
    limit: limitParam,
    sortBy,
    sortOrder,
    archived: archivedParam,
    platform: platformParam,
    search: urlSearch,
  });

  const projects = data?.items ?? [];
  const pagination = data?.pagination ?? {
    page: pageParam,
    limit: limitParam,
    total: 0,
    totalPages: 1,
    hasPrevPage: false,
    hasNextPage: false,
  };

  const createProject = useCreateProject();
  const updateProject = useUpdateProject();
  const deleteProject = useDeleteProject();

  const hasActiveFilter = Boolean(urlSearch || platformParam);

  function handleResetFilters() {
    setSearchInput("");
    setSearchParams({
      status: statusParam,
      page: "1",
      limit: String(limitParam),
    });
  }

  function handleOpenCreate() {
    setEditingProject(null);
    setFormServerError("");
    setDialogOpen(true);
  }

  function handleOpenEdit(project: ProjectItem) {
    setEditingProject(project);
    setFormServerError("");
    setDialogOpen(true);
  }

  async function handleSubmitForm(values: ProjectFormValues) {
    setFormServerError("");
    try {
      if (editingProject) {
        const updated = await updateProject.mutateAsync({
          id: editingProject._id,
          payload: values,
        });
        toast.success(`Đã cập nhật dự án ${updated.name}`);
      } else {
        const created = await createProject.mutateAsync(values);
        toast.success(`Đã tạo dự án ${created.name} (v${created.version})`);
      }
      setDialogOpen(false);
    } catch (err) {
      setFormServerError(
        getApiErrorMessage(
          err,
          editingProject ? "Không thể cập nhật dự án" : "Không thể tạo dự án",
        ),
      );
    }
  }

  function handleToggleArchive(project: ProjectItem) {
    updateProject.mutate(
      {
        id: project._id,
        payload: { isArchived: !project.isArchived },
      },
      {
        onSuccess: (updated) => {
          toast.success(
            updated.isArchived
              ? `Đã lưu trữ dự án ${updated.name}`
              : `Đã khôi phục dự án ${updated.name}`,
          );
        },
        onError: (err) => {
          toast.error(
            getApiErrorMessage(err, "Không thể đổi trạng thái dự án"),
          );
        },
      },
    );
  }

  function handleConfirmDelete() {
    if (!deletingProject) return;

    deleteProject.mutate(deletingProject._id, {
      onSuccess: () => {
        toast.success(`Đã xóa dự án ${deletingProject.name}`);
        setDeletingProject(null);
      },
      onError: (err) => {
        toast.error(getApiErrorMessage(err, "Không thể xóa dự án"));
        setDeletingProject(null);
      },
    });
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Dự án cá nhân"
        description="Quản lý danh mục dự án, nền tảng và phiên bản để chọn nhanh khi ghi nhận công việc tuần."
        actions={
          <Button onClick={handleOpenCreate}>
            <Plus className="size-4" />
            <span>Tạo dự án</span>
          </Button>
        }
      />

      <Card>
        <CardHeader className="space-y-4">
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
            <Tabs
              value={statusParam}
              onValueChange={(value) =>
                updateQueryParams({ status: String(value) }, true)
              }
            >
              <TabsList>
                <TabsTrigger value="active">Đang hoạt động</TabsTrigger>
                <TabsTrigger value="archived">Đã lưu trữ</TabsTrigger>
                <TabsTrigger value="all">Tất cả</TabsTrigger>
              </TabsList>
            </Tabs>

            <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
              <div className="relative w-full sm:w-64">
                <Search className="pointer-events-none absolute left-2.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  value={searchInput}
                  onChange={(e) => setSearchInput(e.target.value)}
                  placeholder="Tìm tên dự án, version..."
                  className="pl-8 pr-8"
                />
                {isFetching && !isLoading && (
                  <Loader2 className="pointer-events-none absolute right-2.5 top-1/2 size-4 -translate-y-1/2 animate-spin text-muted-foreground" />
                )}
              </div>

              <FilterSelect
                value={platformParam}
                onChange={(val) => updateQueryParams({ platform: val }, true)}
                options={platformOptions}
                allLabel={t("filters.allPlatforms")}
                className="sm:w-40"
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

              {hasActiveFilter && (
                <Tooltip>
                  <TooltipTrigger
                    render={
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        className="size-9 shrink-0"
                        onClick={handleResetFilters}
                        aria-label="Xóa bộ lọc"
                      />
                    }
                  >
                    <RotateCcw className="size-4" />
                  </TooltipTrigger>
                  <TooltipContent>Xóa bộ lọc</TooltipContent>
                </Tooltip>
              )}
            </div>
          </div>

          <Separator />
        </CardHeader>

        <CardContent>
          {isError ? (
            <ErrorState
              message={getApiErrorMessage(
                error,
                "Không thể tải danh sách dự án.",
              )}
              onRetry={() => refetch()}
            />
          ) : isLoading ? (
            <TableSkeleton columns={5} rows={limitParam > 5 ? 6 : limitParam} />
          ) : projects.length === 0 ? (
            <EmptyState
              icon={FolderKanban}
              title="Chưa có dự án nào"
              description={
                hasActiveFilter
                  ? "Không tìm thấy dự án khớp với bộ lọc hiện tại."
                  : "Tạo dự án đầu tiên để bắt đầu nhập công việc và xuất báo cáo tuần."
              }
              action={
                hasActiveFilter ? (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={handleResetFilters}
                  >
                    <RotateCcw className="size-4" />
                    <span>Đặt lại bộ lọc</span>
                  </Button>
                ) : statusParam !== "archived" ? (
                  <Button size="sm" onClick={handleOpenCreate}>
                    <Plus className="size-4" />
                    <span>Tạo dự án đầu tiên</span>
                  </Button>
                ) : undefined
              }
            />
          ) : (
            <>
              <div
                className={cn(
                  "rounded-md border transition-opacity",
                  isFetching && "opacity-70",
                )}
              >
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Tên dự án</TableHead>
                      <TableHead>Nền tảng</TableHead>
                      <TableHead className="w-32">Phiên bản</TableHead>
                      <TableHead className="w-36">Cập nhật</TableHead>
                      <TableHead className="w-16 text-right">
                        Thao tác
                      </TableHead>
                    </TableRow>
                  </TableHeader>

                  <TableBody>
                    {projects.map((project) => (
                      <TableRow key={project._id}>
                        <TableCell className="font-medium">
                          <div className="flex items-center gap-2">
                            <span>{project.name}</span>
                            {project.isArchived && (
                              <Badge variant="secondary">Lưu trữ</Badge>
                            )}
                          </div>
                        </TableCell>

                        <TableCell>
                          <div className="flex flex-wrap gap-1">
                            {project.platforms.map((platform) => (
                              <Badge key={platform} variant="outline">
                                {platform === "Other" &&
                                project.platformOtherText
                                  ? `Other: ${project.platformOtherText}`
                                  : platform}
                              </Badge>
                            ))}
                          </div>
                        </TableCell>

                        <TableCell>
                          <Badge variant="secondary" className="font-mono">
                            v{project.version}
                          </Badge>
                        </TableCell>

                        <TableCell className="text-xs text-muted-foreground">
                          <Tooltip>
                            <TooltipTrigger
                              render={
                                <span className="cursor-default tabular-nums" />
                              }
                            >
                              {formatDateVN(project.updatedAt)}
                            </TooltipTrigger>
                            <TooltipContent>
                              Cập nhật: {formatDateTimeVN(project.updatedAt)}
                              <br />
                              Tạo lúc: {formatDateTimeVN(project.createdAt)}
                            </TooltipContent>
                          </Tooltip>
                        </TableCell>

                        <TableCell className="text-right">
                          <DropdownMenu>
                            <DropdownMenuTrigger
                              render={
                                <Button
                                  variant="ghost"
                                  size="icon"
                                  className="size-8"
                                  aria-label="Thao tác dự án"
                                />
                              }
                            >
                              <MoreHorizontal className="size-4" />
                            </DropdownMenuTrigger>

                            <DropdownMenuContent align="end" className="w-44">
                              <DropdownMenuItem
                                onClick={() => handleOpenEdit(project)}
                              >
                                <Pencil className="mr-2 size-4" />
                                <span>Chỉnh sửa</span>
                              </DropdownMenuItem>

                              <DropdownMenuItem
                                disabled={updateProject.isPending}
                                onClick={() => handleToggleArchive(project)}
                              >
                                {project.isArchived ? (
                                  <>
                                    <ArchiveRestore className="mr-2 size-4" />
                                    <span>Khôi phục</span>
                                  </>
                                ) : (
                                  <>
                                    <Archive className="mr-2 size-4" />
                                    <span>Lưu trữ</span>
                                  </>
                                )}
                              </DropdownMenuItem>

                              <DropdownMenuSeparator />

                              <DropdownMenuItem
                                onClick={() => setDeletingProject(project)}
                                className="text-destructive focus:text-destructive"
                              >
                                <Trash2 className="mr-2 size-4" />
                                <span>Xóa dự án</span>
                              </DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>

              <DataTablePagination
                pagination={pagination}
                isLoading={isFetching}
                itemLabel="dự án"
                onPageChange={(nextPage) =>
                  updateQueryParams({ page: String(nextPage) })
                }
                onLimitChange={(nextLimit) =>
                  updateQueryParams({ limit: String(nextLimit) }, true)
                }
              />
            </>
          )}
        </CardContent>
      </Card>

      <ProjectFormDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        editingProject={editingProject}
        onSubmit={handleSubmitForm}
        isSubmitting={createProject.isPending || updateProject.isPending}
        serverError={formServerError}
      />

      <ConfirmDialog
        open={Boolean(deletingProject)}
        onOpenChange={(open) => {
          if (!open) setDeletingProject(null);
        }}
        title="Xác nhận xóa dự án?"
        description={
          <>
            Bạn có chắc muốn xóa dự án{" "}
            <span className="font-semibold text-foreground">
              {deletingProject?.name} (v{deletingProject?.version})
            </span>
            ? Nếu dự án đã có công việc liên kết, hãy dùng chức năng{" "}
            <strong>Lưu trữ</strong> thay vì xóa.
          </>
        }
        confirmLabel="Xóa dự án"
        isLoading={deleteProject.isPending}
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
}
