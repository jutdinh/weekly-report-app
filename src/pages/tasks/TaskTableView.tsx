import { useTranslation } from "react-i18next";
import { Clock, Copy, MoreHorizontal, Pencil, Trash2 } from "lucide-react";
import type { TaskItem } from "@/types";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { cn } from "@/lib/utils";
import { getTaskProject, STATUS_STYLES } from "./taskHelpers";

interface TaskTableViewProps {
  tasks: TaskItem[];
  onOpenTask: (task: TaskItem) => void;
  onDuplicate: (task: TaskItem) => void;
  onDelete: (task: TaskItem) => void;
}

export function TaskTableView({
  tasks,
  onOpenTask,
  onDuplicate,
  onDelete,
}: TaskTableViewProps) {
  const { t } = useTranslation(["task", "common"]);

  return (
    <div className="rounded-lg border">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>{t("table.project")}</TableHead>
            <TableHead>{t("table.task")}</TableHead>
            <TableHead className="w-40">{t("table.status")}</TableHead>
            <TableHead className="w-28">{t("table.hours")}</TableHead>
            <TableHead className="w-36">{t("table.progress")}</TableHead>
            <TableHead className="w-16 text-right">
              {t("table.actions")}
            </TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {tasks.map((task) => {
            const project = getTaskProject(task);
            const style = STATUS_STYLES[task.status];

            return (
              <TableRow
                key={task._id}
                className="cursor-pointer"
                onClick={() => onOpenTask(task)}
              >
                <TableCell className="whitespace-nowrap">
                  {project ? (
                    <div className="flex items-center gap-1.5">
                      <span className="font-medium">{project.name}</span>
                      <Badge
                        variant="outline"
                        className="font-mono text-[11px]"
                      >
                        v{project.version}
                      </Badge>
                    </div>
                  ) : (
                    <span className="text-muted-foreground">—</span>
                  )}
                </TableCell>

                <TableCell>
                  <div className="space-y-0.5">
                    <div className="flex items-center gap-1.5">
                      <Badge
                        variant="secondary"
                        className="font-mono text-[11px]"
                      >
                        {task.code}
                      </Badge>
                      <span className="font-medium">{task.title}</span>
                    </div>
                    {task.details && (
                      <p className="line-clamp-1 text-xs text-muted-foreground">
                        {task.details}
                      </p>
                    )}
                  </div>
                </TableCell>

                <TableCell>
                  <span
                    className={cn(
                      "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium",
                      style.badge,
                    )}
                  >
                    <span className={cn("size-1.5 rounded-full", style.dot)} />
                    {t(`statuses.${task.status}`)}
                  </span>
                </TableCell>

                <TableCell className="tabular-nums">
                  <span className="inline-flex items-center gap-1 text-sm font-medium">
                    <Clock className="size-3.5 text-muted-foreground" />
                    {task.periodHours}h
                  </span>
                </TableCell>

                <TableCell>
                  <div className="flex items-center gap-2">
                    <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-muted">
                      <div
                        className={cn(
                          "h-full rounded-full",
                          task.progress >= 100
                            ? "bg-emerald-500"
                            : "bg-primary",
                        )}
                        style={{ width: `${task.progress}%` }}
                      />
                    </div>
                    <span className="w-9 text-right text-xs font-medium tabular-nums">
                      {task.progress}%
                    </span>
                  </div>
                </TableCell>

                <TableCell
                  className="text-right"
                  onClick={(e) => e.stopPropagation()}
                >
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
                      <DropdownMenuItem onClick={() => onOpenTask(task)}>
                        <Pencil className="mr-2 size-4" />
                        {t("common:actions.edit")}
                      </DropdownMenuItem>
                      <DropdownMenuItem onClick={() => onDuplicate(task)}>
                        <Copy className="mr-2 size-4" />
                        {t("actions.duplicate")}
                      </DropdownMenuItem>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem
                        className="text-destructive focus:text-destructive"
                        onClick={() => onDelete(task)}
                      >
                        <Trash2 className="mr-2 size-4" />
                        {t("actions.delete")}
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </TableCell>
              </TableRow>
            );
          })}
        </TableBody>
      </Table>
    </div>
  );
}
