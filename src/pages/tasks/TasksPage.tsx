import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
import {
  CalendarClock,
  CalendarRange,
  CheckCircle2,
  Clock,
  FolderKanban,
  Kanban,
  ListChecks,
  Plus,
  RefreshCw,
  Search,
  Table2,
} from "lucide-react";
import { toast } from "sonner";
import { projectApi } from "@/api/project.api";
import {
  PAGINATION,
  TASK_STATUSES,
  type TaskStatus,
  type TaskViewMode,
} from "@/constants";
import { useDebounce } from "@/hooks/useDebounce";
import {
  useCreateTask,
  useDeleteTask,
  useReorderTasks,
  useTasks,
} from "@/hooks/useTasks";
import type { ProjectItem, ReorderTaskItem, TaskItem } from "@/types";
import { getApiErrorMessage } from "@/utils/error";
import { AsyncSelect } from "@/components/shared/AsyncSelect";
import { ConfirmDialog } from "@/components/shared/ConfirmDialog";
import { DataTablePagination } from "@/components/shared/DataTablePagination";
import { FilterSelect } from "@/components/shared/FilterSelect";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { TaskDetailDrawer } from "./TaskDetailDrawer";
import { getTaskProjectId, getWeekRange } from "./taskHelpers";
import { TaskKanbanBoard } from "./TaskKanbanBoard";
import { TaskTableView } from "./TaskTableView";
import { TaskTimesheetView } from "./TaskTimesheetView";

export function TasksPage() {
  const { t } = useTranslation(["task", "common"]);
  const [searchParams, setSearchParams] = useSearchParams();

  const defaultWeek = useMemo(() => getWeekRange(0), []);

  const viewParam = (searchParams.get("view") as TaskViewMode) || "kanban";
  const fromDateParam = searchParams.get("fromDate") ?? defaultWeek.fromDate;
  const toDateParam = searchParams.get("toDate") ?? defaultWeek.toDate;
  const projectIdParam = searchParams.get("projectId") || "";
  const statusParam = searchParams.get("status") || "";
  const searchUrlParam = searchParams.get("search") || "";
  const pageParam = Math.max(
    1,
    Number(searchParams.get("page")) || PAGINATION.DEFAULT_PAGE,
  );
  const limitParam =
    Number(searchParams.get("limit")) || (viewParam === "table" ? 10 : 50);

  const [searchInput, setSearchInput] = useState(searchUrlParam);
  const debouncedSearch = useDebounce(searchInput.trim());

  const [drawerOpen, setDrawerOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<TaskItem | null>(null);
  const [createDefaultStatus, setCreateDefaultStatus] =
    useState<TaskStatus>("todo");
  const [deletingTask, setDeletingTask] = useState<TaskItem | null>(null);

  function updateQueryParams(
    updates: Record<string, string | number | null | undefined>,
    resetPage = false,
  ) {
    const next = new URLSearchParams(searchParams);
    Object.entries(updates).forEach(([key, value]) => {
      if (value === null || value === undefined) {
        next.delete(key);
      } else {
        next.set(key, String(value));
      }
    });
    if (resetPage) next.set("page", "1");
    setSearchParams(next, { replace: true });
  }

  useEffect(() => {
    if (debouncedSearch !== searchUrlParam) {
      updateQueryParams({ search: debouncedSearch || null }, true);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debouncedSearch]);

  const { data, isLoading, isError, error, refetch, isFetching } = useTasks({
    page: viewParam === "table" ? pageParam : 1,
    limit: limitParam,
    fromDate: fromDateParam || undefined,
    toDate: toDateParam || undefined,
    projectId: projectIdParam || undefined,
    status: statusParam || undefined,
    search: searchUrlParam || undefined,
    sortBy: "order",
    sortOrder: "asc",
  });

  const createMutation = useCreateTask();
  const reorderMutation = useReorderTasks();
  const deleteMutation = useDeleteTask();

  const statusOptions = useMemo(
    () =>
      TASK_STATUSES.map((s) => ({
        value: s,
        label: t(`statuses.${s}`),
      })),
    [t],
  );

  const items = data?.items ?? [];
  const summary = data?.summary;
  const hasActiveFilters = Boolean(
    searchUrlParam || projectIdParam || statusParam,
  );

  function applyWeekPreset(offset: number | "all") {
    if (offset === "all") {
      updateQueryParams({ fromDate: "", toDate: "" }, true);
      return;
    }
    const range = getWeekRange(offset);
    updateQueryParams({ fromDate: range.fromDate, toDate: range.toDate }, true);
  }

  function handleOpenCreate(status: TaskStatus = "todo") {
    setEditingTask(null);
    setCreateDefaultStatus(status);
    setDrawerOpen(true);
  }

  function handleOpenEdit(task: TaskItem) {
    setEditingTask(task);
    setDrawerOpen(true);
  }

  async function handleDuplicate(task: TaskItem) {
    try {
      const created = await createMutation.mutateAsync({
        projectId: getTaskProjectId(task),
        status: task.status,
        code: task.code,
        title: `${task.title} (Copy)`,
        details: task.details,
        docLink: task.docLink,
        fileName: task.fileName,
        startDate: task.startDate,
        endDate: task.endDate,
        progress: 0,
        supportIssue: task.supportIssue,
        isPendingPreviousWeek: task.isPendingPreviousWeek,
        pendingStatus: task.pendingStatus,
        nextStep: task.nextStep,
        requiredEndDate: task.requiredEndDate,
        logs: [],
      });
      toast.success(t("toast.duplicated", { title: created.title }));
    } catch (err) {
      toast.error(getApiErrorMessage(err));
    }
  }

  async function handleReorder(
    reorderItems: ReorderTaskItem[],
    movedTaskId: string,
    targetStatus: TaskStatus,
  ) {
    try {
      await reorderMutation.mutateAsync({
        items: reorderItems,
        movedTaskId,
      });
      toast.success(
        t("toast.moved", { status: t(`statuses.${targetStatus}`) }),
      );
    } catch (err) {
      toast.error(getApiErrorMessage(err));
    }
  }

  async function handleConfirmDelete() {
    if (!deletingTask) return;
    try {
      await deleteMutation.mutateAsync(deletingTask._id);
      toast.success(
        t("toast.deleted", {
          code: deletingTask.code,
          title: deletingTask.title,
        }),
      );
      setDeletingTask(null);
    } catch (err) {
      toast.error(getApiErrorMessage(err));
    }
  }

  function handleResetFilters() {
    setSearchInput("");
    updateQueryParams({ search: null, projectId: null, status: null }, true);
  }

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">
            {t("title")}
          </h1>
          <p className="text-sm text-muted-foreground">{t("description")}</p>
        </div>
        <Button onClick={() => handleOpenCreate("todo")}>
          <Plus className="mr-1.5 size-4" />
          {t("actions.create")}
        </Button>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Card>
          <CardContent className="flex items-center justify-between p-4">
            <div>
              <p className="text-xs text-muted-foreground">
                {t("kpi.periodHours")}
              </p>
              <p className="mt-1 text-2xl font-bold tabular-nums">
                {summary?.totalPeriodHours ?? 0}h
              </p>
              <p className="text-[11px] text-muted-foreground">
                {t("kpi.targetHint")}
              </p>
            </div>
            <Clock className="size-5 text-primary" />
          </CardContent>
        </Card>

        <Card>
          <CardContent className="flex items-center justify-between p-4">
            <div>
              <p className="text-xs text-muted-foreground">
                {t("kpi.totalTasks")}
              </p>
              <p className="mt-1 text-2xl font-bold tabular-nums">
                {summary?.totalTasks ?? 0}
              </p>
            </div>
            <ListChecks className="size-5 text-muted-foreground" />
          </CardContent>
        </Card>

        <Card>
          <CardContent className="flex items-center justify-between p-4">
            <div>
              <p className="text-xs text-muted-foreground">
                {t("kpi.inProgress")} / {t("kpi.pending")}
              </p>
              <p className="mt-1 text-2xl font-bold tabular-nums">
                {summary?.byStatus.in_progress ?? 0}
                <span className="mx-1 text-base font-normal text-muted-foreground">
                  /
                </span>
                <span className="text-amber-600">
                  {summary?.byStatus.pending ?? 0}
                </span>
              </p>
            </div>
            <CalendarClock className="size-5 text-amber-500" />
          </CardContent>
        </Card>

        <Card>
          <CardContent className="flex items-center justify-between p-4">
            <div>
              <p className="text-xs text-muted-foreground">{t("kpi.done")}</p>
              <p className="mt-1 text-2xl font-bold tabular-nums text-emerald-600">
                {summary?.byStatus.done ?? 0}
              </p>
            </div>
            <CheckCircle2 className="size-5 text-emerald-500" />
          </CardContent>
        </Card>
      </div>

      {/* View Switcher + Date Presets */}
      <div className="flex flex-col gap-3 xl:flex-row xl:items-center xl:justify-between">
        <Tabs
          value={viewParam}
          onValueChange={(val) =>
            updateQueryParams(
              { view: val, limit: val === "table" ? 10 : 50 },
              true,
            )
          }
        >
          <TabsList>
            <TabsTrigger value="kanban" className="gap-1.5">
              <Kanban className="size-3.5" />
              {t("views.kanban")}
            </TabsTrigger>
            <TabsTrigger value="timesheet" className="gap-1.5">
              <CalendarRange className="size-3.5" />
              {t("views.timesheet")}
            </TabsTrigger>
            <TabsTrigger value="table" className="gap-1.5">
              <Table2 className="size-3.5" />
              {t("views.table")}
            </TabsTrigger>
          </TabsList>
        </Tabs>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-1">
            <Button
              type="button"
              size="sm"
              variant="outline"
              className="h-8 text-xs"
              onClick={() => applyWeekPreset(0)}
            >
              {t("datePresets.thisWeek")}
            </Button>
            <Button
              type="button"
              size="sm"
              variant="outline"
              className="h-8 text-xs"
              onClick={() => applyWeekPreset(-1)}
            >
              {t("datePresets.lastWeek")}
            </Button>
            <Button
              type="button"
              size="sm"
              variant="ghost"
              className="h-8 text-xs"
              onClick={() => applyWeekPreset("all")}
            >
              {t("datePresets.allTime")}
            </Button>
          </div>

          <div className="flex items-center gap-1.5">
            <Input
              type="date"
              value={fromDateParam}
              onChange={(e) =>
                updateQueryParams({ fromDate: e.target.value }, true)
              }
              aria-label={t("datePresets.from")}
              className="h-8 w-36 text-xs"
            />
            <span className="text-xs text-muted-foreground">→</span>
            <Input
              type="date"
              value={toDateParam}
              onChange={(e) =>
                updateQueryParams({ toDate: e.target.value }, true)
              }
              aria-label={t("datePresets.to")}
              className="h-8 w-36 text-xs"
            />
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
        <div className="relative w-full sm:w-72">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder={t("filters.searchPlaceholder")}
            className="pl-9"
          />
        </div>

        <AsyncSelect<ProjectItem>
          queryKey={["projects", "async-select", "filter"]}
          fetchPage={({ page, limit, search }) =>
            projectApi.getAll({
              page,
              limit,
              search: search || undefined,
              archived: "all",
            })
          }
          value={projectIdParam || null}
          onChange={(val) => updateQueryParams({ projectId: val }, true)}
          getOptionValue={(p) => p._id}
          getOptionLabel={(p) => `${p.name} (v${p.version})`}
          placeholder={t("filters.allProjects")}
          clearable
          className="sm:w-60"
        />

        {viewParam !== "kanban" && (
          <FilterSelect
            value={statusParam}
            onChange={(val) => updateQueryParams({ status: val }, true)}
            options={statusOptions}
            allLabel={t("filters.allStatuses")}
            className="sm:w-44"
          />
        )}

        {hasActiveFilters && (
          <Button variant="ghost" size="sm" onClick={handleResetFilters}>
            {t("common:actions.resetFilter")}
          </Button>
        )}
      </div>

      {/* Main Content */}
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
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-96 w-full rounded-xl" />
          ))}
        </div>
      ) : items.length === 0 && viewParam !== "kanban" ? (
        <div className="flex flex-col items-center justify-center gap-2 rounded-lg border border-dashed py-14 text-center">
          <FolderKanban className="size-8 text-muted-foreground" />
          <p className="font-medium">{t("empty.title")}</p>
          <p className="text-sm text-muted-foreground">
            {hasActiveFilters ? t("empty.filtered") : t("empty.default")}
          </p>
          <Button
            size="sm"
            className="mt-2"
            onClick={() => handleOpenCreate("todo")}
          >
            <Plus className="mr-1.5 size-4" />
            {t("actions.create")}
          </Button>
        </div>
      ) : viewParam === "kanban" ? (
        <TaskKanbanBoard
          tasks={items}
          onOpenTask={handleOpenEdit}
          onQuickCreate={handleOpenCreate}
          onDuplicate={handleDuplicate}
          onDelete={setDeletingTask}
          onReorder={handleReorder}
        />
      ) : viewParam === "timesheet" ? (
        <TaskTimesheetView
          tasks={items}
          anchorDate={fromDateParam || undefined}
          onOpenTask={handleOpenEdit}
        />
      ) : (
        <>
          <TaskTableView
            tasks={items}
            onOpenTask={handleOpenEdit}
            onDuplicate={handleDuplicate}
            onDelete={setDeletingTask}
          />
          {data?.pagination && (
            <DataTablePagination
              pagination={data.pagination}
              itemLabel={t("itemLabel")}
              onPageChange={(page) => updateQueryParams({ page })}
              onPageSizeChange={(limit) => updateQueryParams({ limit }, true)}
              disabled={isFetching}
            />
          )}
        </>
      )}

      <TaskDetailDrawer
        open={drawerOpen}
        onOpenChange={setDrawerOpen}
        editingTask={editingTask}
        defaultStatus={createDefaultStatus}
        defaultProjectId={projectIdParam}
      />

      <ConfirmDialog
        open={Boolean(deletingTask)}
        onOpenChange={(open) => {
          if (!open) setDeletingTask(null);
        }}
        title={t("confirmDelete.title")}
        description={t("confirmDelete.description", {
          code: deletingTask?.code ?? "",
          title: deletingTask?.title ?? "",
        })}
        confirmLabel={t("common:actions.delete")}
        isPending={deleteMutation.isPending}
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
}
