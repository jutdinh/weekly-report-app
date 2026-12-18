import { useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { Loader2, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { QUICK_HOUR_PRESETS } from "@/constants";
import { useUpsertWorkLogByDate } from "@/hooks/useTasks";
import type { TaskItem } from "@/types";
import { getApiErrorMessage } from "@/utils/error";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  Table,
  TableBody,
  TableCell,
  TableFooter,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { cn } from "@/lib/utils";
import { getTaskProject, getTimesheetDays } from "./taskHelpers";

interface TaskTimesheetViewProps {
  tasks: TaskItem[];
  anchorDate?: string;
  onOpenTask: (task: TaskItem) => void;
}

interface CellEditorProps {
  task: TaskItem;
  dateIso: string;
  initialHours: number;
  initialNote: string;
}

function TimesheetCellEditor({
  task,
  dateIso,
  initialHours,
  initialNote,
}: CellEditorProps) {
  const { t } = useTranslation(["task", "common"]);
  const upsertMutation = useUpsertWorkLogByDate();
  const [open, setOpen] = useState(false);
  const [hours, setHours] = useState(String(initialHours || ""));
  const [note, setNote] = useState(initialNote);

  function handleOpenChange(nextOpen: boolean) {
    setOpen(nextOpen);
    if (nextOpen) {
      setHours(initialHours > 0 ? String(initialHours) : "");
      setNote(initialNote);
    }
  }

  async function save(nextHours: number) {
    try {
      await upsertMutation.mutateAsync({
        id: task._id,
        payload: { date: dateIso, hours: nextHours, note: note.trim() },
      });
      if (nextHours <= 0) {
        toast.success(t("toast.logDeleted", { date: dateIso }));
      } else {
        toast.success(t("toast.logSaved", { hours: nextHours, date: dateIso }));
      }
      setOpen(false);
    } catch (err) {
      toast.error(getApiErrorMessage(err));
    }
  }

  return (
    <Popover open={open} onOpenChange={handleOpenChange}>
      <PopoverTrigger
        render={
          <button
            type="button"
            title={t("timesheet.clickToEdit")}
            className={cn(
              "flex h-9 w-full cursor-pointer items-center justify-center rounded-md border text-xs font-medium tabular-nums transition-colors",
              initialHours > 0
                ? "border-primary/30 bg-primary/10 text-primary hover:bg-primary/15"
                : "border-transparent bg-muted/40 text-muted-foreground hover:border-border hover:bg-muted",
            )}
          />
        }
      >
        {initialHours > 0 ? `${initialHours}h` : "—"}
      </PopoverTrigger>

      <PopoverContent align="center" className="w-64 space-y-3 p-3">
        <div className="space-y-1">
          <p className="truncate text-xs font-semibold">{task.title}</p>
          <p className="font-mono text-[11px] text-muted-foreground">
            {dateIso}
          </p>
        </div>

        <div className="space-y-1.5">
          <label className="text-xs font-medium">
            {t("timesheet.hoursLabel")}
          </label>
          <Input
            type="number"
            min={0}
            max={24}
            step={0.5}
            value={hours}
            onChange={(e) => setHours(e.target.value)}
            placeholder="0"
            className="h-8 text-sm"
            autoFocus
          />
          <div className="flex gap-1.5 pt-0.5">
            {QUICK_HOUR_PRESETS.map((preset) => (
              <Button
                key={preset}
                type="button"
                size="sm"
                variant={Number(hours) === preset ? "default" : "outline"}
                className="h-6 flex-1 px-0 text-[11px]"
                onClick={() => setHours(String(preset))}
              >
                {preset}h
              </Button>
            ))}
          </div>
        </div>

        <div className="space-y-1.5">
          <label className="text-xs font-medium">
            {t("timesheet.noteLabel")}
          </label>
          <Input
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder={t("timesheet.notePlaceholder")}
            className="h-8 text-xs"
          />
        </div>

        <div className="flex items-center justify-between gap-2 pt-1">
          {initialHours > 0 ? (
            <Button
              type="button"
              size="sm"
              variant="ghost"
              className="h-7 px-2 text-xs text-destructive hover:text-destructive"
              disabled={upsertMutation.isPending}
              onClick={() => save(0)}
            >
              <Trash2 className="mr-1 size-3.5" />
              {t("actions.clearHours")}
            </Button>
          ) : (
            <span />
          )}

          <Button
            type="button"
            size="sm"
            className="h-7 px-3 text-xs"
            disabled={upsertMutation.isPending}
            onClick={() => save(Math.max(0, Number(hours) || 0))}
          >
            {upsertMutation.isPending && (
              <Loader2 className="mr-1 size-3 animate-spin" />
            )}
            {t("common:actions.save")}
          </Button>
        </div>
      </PopoverContent>
    </Popover>
  );
}

export function TaskTimesheetView({
  tasks,
  anchorDate,
  onOpenTask,
}: TaskTimesheetViewProps) {
  const { t } = useTranslation("task");
  const days = useMemo(() => getTimesheetDays(anchorDate), [anchorDate]);

  const dailyTotals = useMemo(() => {
    const map: Record<string, number> = {};
    days.forEach((d) => {
      map[d.iso] = 0;
    });
    tasks.forEach((task) => {
      task.logs.forEach((log) => {
        if (map[log.date] !== undefined) {
          map[log.date] += Number(log.hours) || 0;
        }
      });
    });
    return map;
  }, [tasks, days]);

  const grandTotal = useMemo(
    () => Object.values(dailyTotals).reduce((sum, val) => sum + val, 0),
    [dailyTotals],
  );

  return (
    <div className="overflow-x-auto rounded-lg border">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead className="min-w-[260px]">
              {t("timesheet.taskColumn")}
            </TableHead>
            {days.map((day) => (
              <TableHead
                key={day.iso}
                className={cn(
                  "w-24 text-center",
                  day.isToday && "bg-primary/5 text-primary",
                )}
              >
                <div className="text-xs font-semibold capitalize">
                  {day.dayLabel}
                </div>
                <div className="text-[11px] font-normal text-muted-foreground">
                  {day.shortDate}
                </div>
              </TableHead>
            ))}
            <TableHead className="w-24 text-right">
              {t("timesheet.totalColumn")}
            </TableHead>
          </TableRow>
        </TableHeader>

        <TableBody>
          {tasks.map((task) => {
            const project = getTaskProject(task);
            const logMap = new Map(task.logs.map((l) => [l.date, l]));
            const rowTotal = days.reduce(
              (sum, d) => sum + (Number(logMap.get(d.iso)?.hours) || 0),
              0,
            );

            return (
              <TableRow key={task._id}>
                <TableCell>
                  <button
                    type="button"
                    onClick={() => onOpenTask(task)}
                    className="group block w-full cursor-pointer text-left"
                  >
                    <div className="flex items-center gap-1.5">
                      <span className="font-mono text-[11px] text-muted-foreground">
                        [{task.code}]
                      </span>
                      <span className="line-clamp-1 text-sm font-medium group-hover:text-primary group-hover:underline">
                        {task.title}
                      </span>
                    </div>
                    {project && (
                      <span className="text-xs text-muted-foreground">
                        {project.name} · v{project.version}
                      </span>
                    )}
                  </button>
                </TableCell>

                {days.map((day) => {
                  const matched = logMap.get(day.iso);
                  return (
                    <TableCell
                      key={day.iso}
                      className={cn("p-1.5", day.isToday && "bg-primary/5")}
                    >
                      <TimesheetCellEditor
                        task={task}
                        dateIso={day.iso}
                        initialHours={matched?.hours ?? 0}
                        initialNote={matched?.note ?? ""}
                      />
                    </TableCell>
                  );
                })}

                <TableCell className="text-right font-semibold tabular-nums">
                  {rowTotal}h
                </TableCell>
              </TableRow>
            );
          })}
        </TableBody>

        <TableFooter>
          <TableRow>
            <TableCell className="font-semibold">
              {t("timesheet.dailyTotal")}
            </TableCell>
            {days.map((day) => {
              const total = dailyTotals[day.iso] ?? 0;
              return (
                <TableCell key={day.iso} className="text-center">
                  <Badge
                    variant={total >= 8 ? "default" : "secondary"}
                    className="tabular-nums"
                  >
                    {total}h / 8h
                  </Badge>
                </TableCell>
              );
            })}
            <TableCell className="text-right font-bold tabular-nums">
              {grandTotal}h
            </TableCell>
          </TableRow>
        </TableFooter>
      </Table>
    </div>
  );
}
