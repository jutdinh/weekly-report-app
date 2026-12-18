import { useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import {
  AlertTriangle,
  Clock,
  Copy,
  GripVertical,
  MoreHorizontal,
  Pencil,
  Plus,
  Trash2,
} from "lucide-react";
import { TASK_STATUSES, type TaskStatus } from "@/constants";
import type { ReorderTaskItem, TaskItem } from "@/types";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";
import { getTaskProject, STATUS_STYLES } from "./taskHelpers";

interface TaskKanbanBoardProps {
  tasks: TaskItem[];
  onOpenTask: (task: TaskItem) => void;
  onQuickCreate: (status: TaskStatus) => void;
  onDuplicate: (task: TaskItem) => void;
  onDelete: (task: TaskItem) => void;
  onReorder: (
    items: ReorderTaskItem[],
    movedTaskId: string,
    targetStatus: TaskStatus,
  ) => void;
}

export function TaskKanbanBoard({
  tasks,
  onOpenTask,
  onQuickCreate,
  onDuplicate,
  onDelete,
  onReorder,
}: TaskKanbanBoardProps) {
  const { t } = useTranslation(["task", "common"]);
  const [draggingId, setDraggingId] = useState<string | null>(null);
  const [dragOverCol, setDragOverCol] = useState<TaskStatus | null>(null);
  const [dragOverTaskId, setDragOverTaskId] = useState<string | null>(null);

  const columns = useMemo(() => {
    const grouped: Record<TaskStatus, TaskItem[]> = {
      todo: [],
      in_progress: [],
      pending: [],
      done: [],
    };
    tasks.forEach((task) => {
      grouped[task.status]?.push(task);
    });
    TASK_STATUSES.forEach((status) => {
      grouped[status].sort((a, b) => a.order - b.order);
    });
    return grouped;
  }, [tasks]);

  function handleDrop(targetStatus: TaskStatus, beforeTaskId?: string) {
    if (!draggingId) return;
    const draggedTask = tasks.find((item) => item._id === draggingId);
    if (!draggedTask) return;

    const sourceStatus = draggedTask.status;
    if (sourceStatus === targetStatus && beforeTaskId === draggingId) {
      resetDrag();
      return;
    }

    const sourceList = columns[sourceStatus].filter(
      (item) => item._id !== draggingId,
    );
    const targetList =
      sourceStatus === targetStatus
        ? [...sourceList]
        : [...columns[targetStatus]];

    const insertIndex = beforeTaskId
      ? targetList.findIndex((item) => item._id === beforeTaskId)
      : targetList.length;

    const safeIndex = insertIndex === -1 ? targetList.length : insertIndex;
    targetList.splice(safeIndex, 0, { ...draggedTask, status: targetStatus });

    const payload: ReorderTaskItem[] = [];

    targetList.forEach((item, index) => {
      const isMoved = item._id === draggingId;
      payload.push({
        id: item._id,
        status: targetStatus,
        order: index,
        ...(isMoved && targetStatus === "done" ? { progress: 100 } : {}),
        ...(isMoved && targetStatus === "in_progress" && item.progress === 0
          ? { progress: 25 }
          : {}),
        ...(isMoved && targetStatus === "pending"
          ? { isPendingPreviousWeek: true }
          : {}),
        ...(isMoved && targetStatus === "done"
          ? { isPendingPreviousWeek: false }
          : {}),
      });
    });

    if (sourceStatus !== targetStatus) {
      sourceList.forEach((item, index) => {
        payload.push({
          id: item._id,
          status: sourceStatus,
          order: index,
        });
      });
    }

    onReorder(payload, draggingId, targetStatus);
    resetDrag();
  }

  function resetDrag() {
    setDraggingId(null);
    setDragOverCol(null);
    setDragOverTaskId(null);
  }

  return (
    <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
      {TASK_STATUSES.map((status) => {
        const colTasks = columns[status];
        const style = STATUS_STYLES[status];
        const isOver = dragOverCol === status;

        return (
          <div
            key={status}
            onDragOver={(e) => {
              e.preventDefault();
              setDragOverCol(status);
            }}
            onDragLeave={() => {
              if (dragOverCol === status) setDragOverCol(null);
            }}
            onDrop={(e) => {
              e.preventDefault();
              handleDrop(status);
            }}
            className={cn(
              "flex min-h-[420px] flex-col rounded-xl border p-3 transition-colors",
              style.columnTint,
              isOver && "border-primary/60 ring-2 ring-primary/15",
            )}
          >
            <div className="mb-3 flex items-center justify-between gap-2 px-1">
              <div className="flex items-center gap-2">
                <span className={cn("size-2.5 rounded-full", style.dot)} />
                <h2 className="text-sm font-semibold">
                  {t(`statuses.${status}`)}
                </h2>
                <Badge variant="secondary" className="h-5 px-1.5 text-[11px]">
                  {colTasks.length}
                </Badge>
              </div>

              <Button
                type="button"
                variant="ghost"
                size="icon"
                className="size-7"
                onClick={() => onQuickCreate(status)}
                aria-label={t("actions.quickAdd")}
              >
                <Plus className="size-4" />
              </Button>
            </div>

            <div className="flex flex-1 flex-col gap-2.5">
              {colTasks.length === 0 ? (
                <div className="flex flex-1 items-center justify-center rounded-lg border border-dashed px-3 py-8 text-center text-xs text-muted-foreground">
                  {t("empty.columnEmpty")}
                </div>
              ) : (
                colTasks.map((task) => {
                  const project = getTaskProject(task);
                  const isDragging = draggingId === task._id;
                  const isTarget = dragOverTaskId === task._id && !isDragging;

                  return (
                    <div
                      key={task._id}
                      draggable
                      onDragStart={(e) => {
                        setDraggingId(task._id);
                        e.dataTransfer.effectAllowed = "move";
                        e.dataTransfer.setData("text/plain", task._id);
                      }}
                      onDragEnd={resetDrag}
                      onDragOver={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        setDragOverCol(status);
                        setDragOverTaskId(task._id);
                      }}
                      onDrop={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        handleDrop(status, task._id);
                      }}
                      onClick={() => onOpenTask(task)}
                      className={cn(
                        "group cursor-pointer rounded-lg border bg-card p-3 shadow-xs transition-all hover:border-primary/40 hover:shadow-sm",
                        isDragging && "opacity-40",
                        isTarget && "border-t-2 border-t-primary",
                      )}
                    >
                      <div className="mb-1.5 flex items-start justify-between gap-2">
                        <div className="flex min-w-0 items-center gap-1.5">
                          <GripVertical className="size-3.5 shrink-0 cursor-grab text-muted-foreground/50 group-hover:text-muted-foreground" />
                          <span className="truncate font-mono text-[11px] font-medium text-muted-foreground">
                            {task.code}
                          </span>
                        </div>

                        <div
                          onClick={(e) => e.stopPropagation()}
                          className="shrink-0"
                        >
                          <DropdownMenu>
                            <DropdownMenuTrigger
                              render={
                                <Button
                                  type="button"
                                  variant="ghost"
                                  size="icon"
                                  className="size-6 opacity-70 hover:opacity-100"
                                  aria-label={t("table.actions")}
                                />
                              }
                            >
                              <MoreHorizontal className="size-3.5" />
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                              <DropdownMenuItem
                                onClick={() => onOpenTask(task)}
                              >
                                <Pencil className="mr-2 size-3.5" />
                                {t("common:actions.edit")}
                              </DropdownMenuItem>
                              <DropdownMenuItem
                                onClick={() => onDuplicate(task)}
                              >
                                <Copy className="mr-2 size-3.5" />
                                {t("actions.duplicate")}
                              </DropdownMenuItem>
                              <DropdownMenuSeparator />
                              <DropdownMenuItem
                                className="text-destructive focus:text-destructive"
                                onClick={() => onDelete(task)}
                              >
                                <Trash2 className="mr-2 size-3.5" />
                                {t("actions.delete")}
                              </DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </div>
                      </div>

                      <p className="line-clamp-2 text-sm font-medium leading-snug">
                        {task.title}
                      </p>

                      {project && (
                        <div className="mt-2 flex flex-wrap items-center gap-1">
                          <Badge
                            variant="outline"
                            className="max-w-full truncate text-[11px] font-normal"
                          >
                            {project.name}
                          </Badge>
                          <Badge
                            variant="secondary"
                            className="font-mono text-[10px]"
                          >
                            v{project.version}
                          </Badge>
                        </div>
                      )}

                      {task.supportIssue && (
                        <div className="mt-2 flex items-center gap-1 text-[11px] text-amber-700 dark:text-amber-400">
                          <AlertTriangle className="size-3 shrink-0" />
                          <span className="truncate">{task.supportIssue}</span>
                        </div>
                      )}

                      <div className="mt-3 space-y-1.5">
                        <div className="flex items-center justify-between text-[11px] text-muted-foreground">
                          <span className="inline-flex items-center gap-1 font-medium text-foreground">
                            <Clock className="size-3 text-muted-foreground" />
                            {task.periodHours}h
                          </span>
                          <span className="tabular-nums font-medium">
                            {task.progress}%
                          </span>
                        </div>
                        <div className="h-1.5 w-full overflow-hidden rounded-full bg-muted">
                          <div
                            className={cn(
                              "h-full rounded-full transition-all",
                              task.progress >= 100
                                ? "bg-emerald-500"
                                : "bg-primary",
                            )}
                            style={{ width: `${task.progress}%` }}
                          />
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
            </div>

            <Button
              type="button"
              variant="ghost"
              size="sm"
              className="mt-3 w-full justify-start text-xs text-muted-foreground hover:text-foreground"
              onClick={() => onQuickCreate(status)}
            >
              <Plus className="mr-1.5 size-3.5" />
              {t("actions.quickAdd")}
            </Button>
          </div>
        );
      })}
    </div>
  );
}
