import { useEffect, useMemo } from "react";
import { Controller, useFieldArray, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useTranslation } from "react-i18next";
import dayjs from "dayjs";
import { Loader2, Plus, Trash2, X } from "lucide-react";
import { toast } from "sonner";
import { projectApi } from "@/api/project.api";
import {
  DEFAULT_TASK_CODE,
  PROGRESS_PRESETS,
  TASK_STATUSES,
  type TaskStatus,
} from "@/constants";
import { useCreateTask, useUpdateTask } from "@/hooks/useTasks";
import { taskSchema, type TaskFormValues } from "@/schemas/taskSchema";
import type { ProjectItem, TaskItem } from "@/types";
import { getApiErrorMessage } from "@/utils/error";
import { AsyncSelect } from "@/components/shared/AsyncSelect";
import { FilterSelect } from "@/components/shared/FilterSelect";
import { FormFieldError } from "@/components/shared/FormFieldError";
import { FormFieldLabel } from "@/components/shared/FormFieldLabel";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Field, FieldGroup } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import { cn } from "@/lib/utils";
import { getTaskProject, getTaskProjectId } from "./taskHelpers";

interface TaskDetailDrawerProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  editingTask: TaskItem | null;
  defaultStatus?: TaskStatus;
  defaultProjectId?: string;
}

const TEXTAREA_CLASS =
  "flex min-h-[84px] w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm shadow-xs placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50";

export function TaskDetailDrawer({
  open,
  onOpenChange,
  editingTask,
  defaultStatus = "todo",
  defaultProjectId = "",
}: TaskDetailDrawerProps) {
  const { t } = useTranslation(["task", "common"]);
  const createMutation = useCreateTask();
  const updateMutation = useUpdateTask();
  const isEdit = Boolean(editingTask);
  const isSubmitting = createMutation.isPending || updateMutation.isPending;

  const form = useForm<TaskFormValues>({
    resolver: zodResolver(taskSchema),
    defaultValues: {
      projectId: "",
      status: defaultStatus,
      code: DEFAULT_TASK_CODE,
      title: "",
      details: "",
      docLink: "",
      fileName: "",
      startDate: "",
      endDate: "",
      progress: 0,
      supportIssue: "",
      isPendingPreviousWeek: false,
      pendingStatus: "",
      nextStep: "",
      requiredEndDate: "",
      logs: [],
    },
  });

  const { fields, append, remove } = useFieldArray({
    control: form.control,
    name: "logs",
  });

  const isPending = form.watch("isPendingPreviousWeek");
  const currentProgress = form.watch("progress");

  const statusOptions = useMemo(
    () =>
      TASK_STATUSES.map((s) => ({
        value: s,
        label: t(`statuses.${s}`),
      })),
    [t],
  );

  useEffect(() => {
    if (!open) return;

    if (editingTask) {
      form.reset({
        projectId: getTaskProjectId(editingTask),
        status: editingTask.status,
        code: editingTask.code || DEFAULT_TASK_CODE,
        title: editingTask.title,
        details: editingTask.details || "",
        docLink: editingTask.docLink || "",
        fileName: editingTask.fileName || "",
        startDate: editingTask.startDate || "",
        endDate: editingTask.endDate || "",
        progress: editingTask.progress ?? 0,
        supportIssue: editingTask.supportIssue || "",
        isPendingPreviousWeek: Boolean(editingTask.isPendingPreviousWeek),
        pendingStatus: editingTask.pendingStatus || "",
        nextStep: editingTask.nextStep || "",
        requiredEndDate: editingTask.requiredEndDate || "",
        logs: (editingTask.logs ?? []).map((item) => ({
          _id: item._id,
          date: item.date,
          hours: item.hours,
          note: item.note || "",
        })),
      });
    } else {
      form.reset({
        projectId: defaultProjectId,
        status: defaultStatus,
        code: DEFAULT_TASK_CODE,
        title: "",
        details: "",
        docLink: "",
        fileName: "",
        startDate: dayjs().format("YYYY-MM-DD"),
        endDate: "",
        progress: defaultStatus === "done" ? 100 : 0,
        supportIssue: "",
        isPendingPreviousWeek: defaultStatus === "pending",
        pendingStatus: "",
        nextStep: "",
        requiredEndDate: "",
        logs: [],
      });
    }
  }, [open, editingTask, defaultStatus, defaultProjectId, form]);

  useEffect(() => {
    if (!open) return;
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape" && !isSubmitting) {
        onOpenChange(false);
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, isSubmitting, onOpenChange]);

  async function onSubmit(values: TaskFormValues) {
    const payload = {
      ...values,
      code: values.code.trim() || DEFAULT_TASK_CODE,
    };

    try {
      if (editingTask) {
        const updated = await updateMutation.mutateAsync({
          id: editingTask._id,
          payload,
        });
        toast.success(
          t("toast.updated", { code: updated.code, title: updated.title }),
        );
      } else {
        const created = await createMutation.mutateAsync(payload);
        toast.success(
          t("toast.created", { code: created.code, title: created.title }),
        );
      }
      onOpenChange(false);
    } catch (err) {
      toast.error(getApiErrorMessage(err));
    }
  }

  if (!open) return null;

  const selectedProject = editingTask ? getTaskProject(editingTask) : null;

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div
        className="fixed inset-0 bg-black/40 backdrop-blur-[1px]"
        onClick={() => !isSubmitting && onOpenChange(false)}
      />

      <div className="relative z-10 flex h-full w-full max-w-xl flex-col border-l bg-background shadow-2xl">
        <div className="flex items-start justify-between gap-3 border-b px-5 py-4">
          <div>
            <h2 className="text-lg font-semibold">
              {isEdit ? t("drawer.editTitle") : t("drawer.createTitle")}
            </h2>
            <p className="text-xs text-muted-foreground">
              {t("drawer.subtitle")}
            </p>
          </div>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="size-8 shrink-0"
            disabled={isSubmitting}
            onClick={() => onOpenChange(false)}
          >
            <X className="size-4" />
          </Button>
        </div>

        <form
          onSubmit={form.handleSubmit(onSubmit)}
          noValidate
          className="flex flex-1 flex-col overflow-hidden"
        >
          <div className="flex-1 space-y-5 overflow-y-auto px-5 py-4">
            <FieldGroup className="space-y-4">
              <Controller
                name="projectId"
                control={form.control}
                render={({ field, fieldState }) => (
                  <Field data-invalid={fieldState.invalid}>
                    <FormFieldLabel required>
                      {t("drawer.projectLabel")}
                    </FormFieldLabel>
                    <AsyncSelect<ProjectItem>
                      queryKey={["projects", "async-select", "active"]}
                      fetchPage={({ page, limit, search }) =>
                        projectApi.getAll({
                          page,
                          limit,
                          search: search || undefined,
                          archived: "false",
                        })
                      }
                      value={field.value}
                      onChange={(val) => field.onChange(val ?? "")}
                      getOptionValue={(p) => p._id}
                      getOptionLabel={(p) => `${p.name} (v${p.version})`}
                      selectedOption={selectedProject as ProjectItem | null}
                      placeholder={t("drawer.projectPlaceholder")}
                      invalid={fieldState.invalid}
                    />
                    {fieldState.invalid && (
                      <FormFieldError error={fieldState.error} />
                    )}
                  </Field>
                )}
              />

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <Controller
                  name="code"
                  control={form.control}
                  render={({ field, fieldState }) => (
                    <Field data-invalid={fieldState.invalid}>
                      <FormFieldLabel htmlFor="task-code">
                        {t("drawer.codeLabel")}
                      </FormFieldLabel>
                      <Input
                        {...field}
                        id="task-code"
                        placeholder={t("drawer.codePlaceholder")}
                        aria-invalid={fieldState.invalid}
                      />
                      {fieldState.invalid && (
                        <FormFieldError error={fieldState.error} />
                      )}
                    </Field>
                  )}
                />

                <Controller
                  name="status"
                  control={form.control}
                  render={({ field }) => (
                    <Field>
                      <FormFieldLabel>{t("drawer.statusLabel")}</FormFieldLabel>
                      <FilterSelect
                        value={field.value}
                        onChange={(val) => {
                          if (!val) return;
                          field.onChange(val);
                          if (val === "done") {
                            form.setValue("progress", 100);
                            form.setValue("isPendingPreviousWeek", false);
                          } else if (val === "pending") {
                            form.setValue("progress", 0);
                            form.setValue("isPendingPreviousWeek", true);
                          }
                        }}
                        options={statusOptions}
                      />
                    </Field>
                  )}
                />
              </div>

              <Controller
                name="title"
                control={form.control}
                render={({ field, fieldState }) => (
                  <Field data-invalid={fieldState.invalid}>
                    <FormFieldLabel htmlFor="task-title" required>
                      {t("drawer.titleLabel")}
                    </FormFieldLabel>
                    <Input
                      {...field}
                      id="task-title"
                      placeholder={t("drawer.titlePlaceholder")}
                      aria-invalid={fieldState.invalid}
                    />
                    {fieldState.invalid && (
                      <FormFieldError error={fieldState.error} />
                    )}
                  </Field>
                )}
              />

              <Controller
                name="details"
                control={form.control}
                render={({ field }) => (
                  <Field>
                    <FormFieldLabel htmlFor="task-details">
                      {t("drawer.detailsLabel")}
                    </FormFieldLabel>
                    <textarea
                      {...field}
                      id="task-details"
                      placeholder={t("drawer.detailsPlaceholder")}
                      className={TEXTAREA_CLASS}
                    />
                  </Field>
                )}
              />

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <Controller
                  name="docLink"
                  control={form.control}
                  render={({ field }) => (
                    <Field>
                      <FormFieldLabel htmlFor="task-doclink">
                        {t("drawer.docLinkLabel")}
                      </FormFieldLabel>
                      <Input
                        {...field}
                        id="task-doclink"
                        placeholder={t("drawer.docLinkPlaceholder")}
                      />
                    </Field>
                  )}
                />

                <Controller
                  name="fileName"
                  control={form.control}
                  render={({ field }) => (
                    <Field>
                      <FormFieldLabel htmlFor="task-filename">
                        {t("drawer.fileNameLabel")}
                      </FormFieldLabel>
                      <Input
                        {...field}
                        id="task-filename"
                        placeholder={t("drawer.fileNamePlaceholder")}
                      />
                    </Field>
                  )}
                />
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <Controller
                  name="startDate"
                  control={form.control}
                  render={({ field }) => (
                    <Field>
                      <FormFieldLabel htmlFor="task-start">
                        {t("drawer.startDateLabel")}
                      </FormFieldLabel>
                      <Input {...field} id="task-start" type="date" />
                    </Field>
                  )}
                />

                <Controller
                  name="endDate"
                  control={form.control}
                  render={({ field, fieldState }) => (
                    <Field data-invalid={fieldState.invalid}>
                      <FormFieldLabel htmlFor="task-end">
                        {t("drawer.endDateLabel")}
                      </FormFieldLabel>
                      <Input
                        {...field}
                        id="task-end"
                        type="date"
                        aria-invalid={fieldState.invalid}
                      />
                      {fieldState.invalid && (
                        <FormFieldError error={fieldState.error} />
                      )}
                    </Field>
                  )}
                />
              </div>

              <Controller
                name="progress"
                control={form.control}
                render={({ field, fieldState }) => (
                  <Field data-invalid={fieldState.invalid}>
                    <FormFieldLabel htmlFor="task-progress">
                      {t("drawer.progressLabel")}
                    </FormFieldLabel>
                    <div className="flex flex-wrap items-center gap-2">
                      <Input
                        id="task-progress"
                        type="number"
                        min={0}
                        max={100}
                        value={field.value}
                        onChange={(e) =>
                          field.onChange(Number(e.target.value) || 0)
                        }
                        className="w-24"
                      />
                      <div className="flex flex-wrap gap-1.5">
                        {PROGRESS_PRESETS.map((preset) => (
                          <Button
                            key={preset}
                            type="button"
                            size="sm"
                            variant={
                              currentProgress === preset ? "default" : "outline"
                            }
                            className="h-8 px-2.5 text-xs"
                            onClick={() => {
                              field.onChange(preset);
                              if (preset === 100) {
                                form.setValue("status", "done");
                              }
                            }}
                          >
                            {preset}%
                          </Button>
                        ))}
                      </div>
                    </div>
                    {fieldState.invalid && (
                      <FormFieldError error={fieldState.error} />
                    )}
                  </Field>
                )}
              />

              <Controller
                name="supportIssue"
                control={form.control}
                render={({ field }) => (
                  <Field>
                    <FormFieldLabel htmlFor="task-support">
                      {t("drawer.supportIssueLabel")}
                    </FormFieldLabel>
                    <Input
                      {...field}
                      id="task-support"
                      placeholder={t("drawer.supportIssuePlaceholder")}
                    />
                  </Field>
                )}
              />

              <Separator />

              {/* Work Logs */}
              <div className="space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-semibold">
                    {t("drawer.workLogsTitle")}
                  </span>
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    className="h-7 text-xs"
                    onClick={() =>
                      append({
                        date: dayjs().format("YYYY-MM-DD"),
                        hours: 4,
                        note: "",
                      })
                    }
                  >
                    <Plus className="mr-1 size-3.5" />
                    {t("actions.addLogRow")}
                  </Button>
                </div>

                {fields.length === 0 ? (
                  <p className="rounded-md border border-dashed py-4 text-center text-xs text-muted-foreground">
                    {t("drawer.workLogsEmpty")}
                  </p>
                ) : (
                  <div className="space-y-2">
                    {fields.map((item, idx) => (
                      <div
                        key={item.id}
                        className="grid grid-cols-12 items-start gap-2 rounded-md border bg-muted/20 p-2"
                      >
                        <div className="col-span-4">
                          <Input
                            type="date"
                            className="h-8 text-xs"
                            {...form.register(`logs.${idx}.date`)}
                          />
                        </div>
                        <div className="col-span-3">
                          <Input
                            type="number"
                            min={0.5}
                            max={24}
                            step={0.5}
                            className="h-8 text-xs"
                            placeholder={t("drawer.logHours")}
                            {...form.register(`logs.${idx}.hours`, {
                              valueAsNumber: true,
                            })}
                          />
                        </div>
                        <div className="col-span-4">
                          <Input
                            className="h-8 text-xs"
                            placeholder={t("drawer.logNote")}
                            {...form.register(`logs.${idx}.note`)}
                          />
                        </div>
                        <div className="col-span-1 flex justify-end">
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            className="size-8 text-destructive hover:text-destructive"
                            onClick={() => remove(idx)}
                          >
                            <Trash2 className="size-3.5" />
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <Separator />

              {/* Pending Section */}
              <div className="space-y-3">
                <Controller
                  name="isPendingPreviousWeek"
                  control={form.control}
                  render={({ field }) => (
                    <label className="flex cursor-pointer items-center gap-2 text-sm font-medium">
                      <Checkbox
                        checked={field.value}
                        onCheckedChange={(checked) => {
                          const next = Boolean(checked);
                          field.onChange(next);
                          if (next) form.setValue("status", "pending");
                        }}
                      />
                      <span>{t("drawer.pendingToggle")}</span>
                    </label>
                  )}
                />

                {isPending && (
                  <div
                    className={cn(
                      "space-y-3 rounded-lg border border-amber-200 bg-amber-50/40 p-3 dark:border-amber-900/40 dark:bg-amber-950/10",
                    )}
                  >
                    <Controller
                      name="pendingStatus"
                      control={form.control}
                      render={({ field }) => (
                        <Field>
                          <FormFieldLabel htmlFor="task-pending-status">
                            {t("drawer.pendingStatusLabel")}
                          </FormFieldLabel>
                          <Input
                            {...field}
                            id="task-pending-status"
                            placeholder={t("drawer.pendingStatusPlaceholder")}
                          />
                        </Field>
                      )}
                    />

                    <Controller
                      name="nextStep"
                      control={form.control}
                      render={({ field }) => (
                        <Field>
                          <FormFieldLabel htmlFor="task-next-step">
                            {t("drawer.nextStepLabel")}
                          </FormFieldLabel>
                          <Input
                            {...field}
                            id="task-next-step"
                            placeholder={t("drawer.nextStepPlaceholder")}
                          />
                        </Field>
                      )}
                    />

                    <Controller
                      name="requiredEndDate"
                      control={form.control}
                      render={({ field }) => (
                        <Field>
                          <FormFieldLabel htmlFor="task-req-end">
                            {t("drawer.requiredEndDateLabel")}
                          </FormFieldLabel>
                          <Input {...field} id="task-req-end" type="date" />
                        </Field>
                      )}
                    />
                  </div>
                )}
              </div>
            </FieldGroup>
          </div>

          <div className="flex items-center justify-end gap-2 border-t bg-muted/20 px-5 py-3">
            <Button
              type="button"
              variant="outline"
              disabled={isSubmitting}
              onClick={() => onOpenChange(false)}
            >
              {t("common:actions.cancel")}
            </Button>
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting && (
                <Loader2 className="mr-1.5 size-4 animate-spin" />
              )}
              {isSubmitting
                ? t("common:states.saving")
                : isEdit
                  ? t("common:actions.save")
                  : t("common:actions.create")}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
