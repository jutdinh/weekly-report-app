import { useEffect } from "react";
import { Controller, useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { AlertCircle, Loader2 } from "lucide-react";
import {
  PLATFORM_OPTIONS,
  projectSchema,
  type PlatformType,
  type ProjectFormValues,
  type ProjectItem,
} from "@/schemas/projectSchema";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Field,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { RequiredMark } from "../shared/RequiredMark";

interface ProjectFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  editingProject: ProjectItem | null;
  onSubmit: (values: ProjectFormValues) => Promise<void>;
  isSubmitting: boolean;
  serverError: string;
}

const DEFAULT_VALUES: ProjectFormValues = {
  name: "",
  platforms: [],
  platformOtherText: "",
  version: "1.0.0.0",
  isArchived: false,
};

export function ProjectFormDialog({
  open,
  onOpenChange,
  editingProject,
  onSubmit,
  isSubmitting,
  serverError,
}: ProjectFormDialogProps) {
  const isEdit = Boolean(editingProject);

  const { control, reset, handleSubmit } = useForm<ProjectFormValues>({
    resolver: zodResolver(projectSchema),
    defaultValues: DEFAULT_VALUES,
  });

  const selectedPlatforms = useWatch({
    control,
    name: "platforms",
  });
  const hasOther = selectedPlatforms.includes("Other");

  useEffect(() => {
    if (!open) return;

    if (editingProject) {
      reset({
        name: editingProject.name,
        platforms: editingProject.platforms ?? [],
        platformOtherText: editingProject.platformOtherText ?? "",
        version: editingProject.version ?? "1.0.0.0",
        isArchived: Boolean(editingProject.isArchived),
      });
    } else {
      reset(DEFAULT_VALUES);
    }
  }, [open, editingProject]);

  async function handleFormSubmit(values: ProjectFormValues) {
    await onSubmit({
      ...values,
      platformOtherText: values.platforms.includes("Other")
        ? values.platformOtherText
        : "",
    });
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(nextOpen) => {
        if (!isSubmitting) onOpenChange(nextOpen);
      }}
    >
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>
            {isEdit ? "Chỉnh sửa dự án" : "Tạo dự án mới"}
          </DialogTitle>
          <DialogDescription>
            Thông tin này hiển thị ở thanh tiêu đề khối dự án khi xuất file Word
            báo cáo tuần.
          </DialogDescription>
        </DialogHeader>

        <form
          id="project-form"
          onSubmit={handleSubmit(handleFormSubmit)}
          noValidate
        >
          <FieldGroup className="gap-4">
            {serverError && (
              <Alert variant="destructive">
                <AlertCircle className="size-4" />
                <AlertDescription>{serverError}</AlertDescription>
              </Alert>
            )}

            <Controller
              name="name"
              control={control}
              render={({ field, fieldState }) => (
                <Field>
                  <FieldLabel htmlFor="project-name">
                    Tên dự án
                    <RequiredMark />
                  </FieldLabel>
                  <Input
                    {...field}
                    id="project-name"
                    placeholder="VD: DA-JVF-01-25 hoặc DA-SANGTAO-06-26_DKPHARMA"
                    autoComplete="off"
                    aria-invalid={fieldState.invalid}
                  />
                  {fieldState.invalid && (
                    <FieldError errors={[fieldState.error]} />
                  )}
                </Field>
              )}
            />

            <Controller
              name="version"
              control={control}
              render={({ field, fieldState }) => (
                <Field>
                  <FieldLabel htmlFor="project-version">
                    Phiên bản
                    <RequiredMark />
                  </FieldLabel>
                  <Input
                    {...field}
                    id="project-version"
                    placeholder="VD: 1.0.2.7"
                    autoComplete="off"
                    aria-invalid={fieldState.invalid}
                  />
                  <FieldDescription>
                    Các báo cáo tuần đã xuất trước đó giữ nguyên snapshot cũ khi
                    bạn nâng phiên bản.
                  </FieldDescription>
                  {fieldState.invalid && (
                    <FieldError errors={[fieldState.error]} />
                  )}
                </Field>
              )}
            />

            <Controller
              name="platforms"
              control={control}
              render={({ field, fieldState }) => {
                const togglePlatform = (
                  platform: PlatformType,
                  checked: boolean,
                ) => {
                  const current = field.value ?? [];
                  const next = checked
                    ? [...new Set([...current, platform])]
                    : current.filter((item) => item !== platform);
                  field.onChange(next);
                };

                return (
                  <Field>
                    <FieldLabel>
                      Nền tảng
                      <RequiredMark />
                    </FieldLabel>
                    <div className="grid grid-cols-2 gap-2.5 pt-1 sm:grid-cols-3">
                      {PLATFORM_OPTIONS.map((platform) => {
                        const checkboxId = `platform-${platform.toLowerCase().replace(/\s+/g, "-")}`;
                        const isChecked = (field.value ?? []).includes(
                          platform,
                        );

                        return (
                          <label
                            key={platform}
                            htmlFor={checkboxId}
                            className="flex cursor-pointer items-center gap-2 rounded-md border px-3 py-2 text-sm transition-colors hover:bg-muted/50 has-data-checked:border-primary has-[[data-checked]]:bg-primary/5"
                          >
                            <Checkbox
                              id={checkboxId}
                              checked={isChecked}
                              onCheckedChange={(checked) =>
                                togglePlatform(platform, Boolean(checked))
                              }
                            />
                            <span className="select-none">{platform}</span>
                          </label>
                        );
                      })}
                    </div>
                    {fieldState.invalid && (
                      <FieldError errors={[fieldState.error]} />
                    )}
                  </Field>
                );
              }}
            />

            <Controller
              name="platformOtherText"
              control={control}
              render={({ field, fieldState }) => (
                <Field>
                  <FieldLabel htmlFor="project-platform-other">
                    Ghi chú nền tảng Other
                  </FieldLabel>
                  <Input
                    {...field}
                    id="project-platform-other"
                    placeholder="VD: Web API, Firmware... (để trống nếu chỉ tích Other)"
                    autoComplete="off"
                    aria-invalid={fieldState.invalid}
                    disabled={!hasOther}
                  />
                  {fieldState.invalid && (
                    <FieldError errors={[fieldState.error]} />
                  )}
                </Field>
              )}
            />
          </FieldGroup>
        </form>

        <DialogFooter>
          <Button
            type="button"
            variant="outline"
            onClick={() => onOpenChange(false)}
            disabled={isSubmitting}
          >
            Hủy
          </Button>
          <Button type="submit" form="project-form" disabled={isSubmitting}>
            {isSubmitting && <Loader2 className="size-4 animate-spin" />}
            <span>{isEdit ? "Lưu thay đổi" : "Tạo dự án"}</span>
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
