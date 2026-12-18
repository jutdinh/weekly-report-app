import { useEffect } from "react";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useTranslation } from "react-i18next";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import {
  DEFAULT_PROJECT_VERSION,
  PLATFORM_OPTIONS,
  type PlatformType,
} from "@/constants";
import { useCreateProject, useUpdateProject } from "@/hooks/useProjects";
import { projectSchema, type ProjectFormValues } from "@/schemas/projectSchema";
import type { ProjectItem } from "@/types";
import { getApiErrorMessage } from "@/utils/error";
import { FormFieldError } from "@/components/shared/FormFieldError";
import { FormFieldLabel } from "@/components/shared/FormFieldLabel";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Field, FieldDescription, FieldGroup } from "@/components/ui/field";
import { Input } from "@/components/ui/input";

interface ProjectFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  editingProject: ProjectItem | null;
}

export function ProjectFormDialog({
  open,
  onOpenChange,
  editingProject,
}: ProjectFormDialogProps) {
  const { t } = useTranslation(["project", "common"]);
  const createMutation = useCreateProject();
  const updateMutation = useUpdateProject();
  const isEdit = Boolean(editingProject);
  const isSubmitting = createMutation.isPending || updateMutation.isPending;

  const form = useForm<ProjectFormValues>({
    resolver: zodResolver(projectSchema),
    defaultValues: {
      name: "",
      platforms: [],
      platformOtherText: "",
      version: DEFAULT_PROJECT_VERSION,
      isArchived: false,
    },
  });

  const selectedPlatforms = form.watch("platforms");
  const hasOtherPlatform = selectedPlatforms.includes("Other");

  useEffect(() => {
    if (!open) return;

    if (editingProject) {
      form.reset({
        name: editingProject.name,
        platforms: editingProject.platforms,
        platformOtherText: editingProject.platformOtherText ?? "",
        version: editingProject.version,
        isArchived: editingProject.isArchived,
      });
    } else {
      form.reset({
        name: "",
        platforms: [],
        platformOtherText: "",
        version: DEFAULT_PROJECT_VERSION,
        isArchived: false,
      });
    }
  }, [open, editingProject, form]);

  function togglePlatform(platform: PlatformType) {
    const current = form.getValues("platforms");
    const exists = current.includes(platform);
    const next = exists
      ? current.filter((p) => p !== platform)
      : [...current, platform];

    form.setValue("platforms", next, { shouldValidate: true });
    if (platform === "Other" && exists) {
      form.setValue("platformOtherText", "");
    }
  }

  async function onSubmit(values: ProjectFormValues) {
    const payload = {
      ...values,
      platformOtherText: values.platforms.includes("Other")
        ? values.platformOtherText
        : "",
    };

    try {
      if (editingProject) {
        const updated = await updateMutation.mutateAsync({
          id: editingProject._id,
          payload,
        });
        toast.success(t("toast.updated", { name: updated.name }));
      } else {
        const created = await createMutation.mutateAsync(payload);
        toast.success(
          t("toast.created", { name: created.name, version: created.version }),
        );
      }
      onOpenChange(false);
    } catch (err) {
      toast.error(getApiErrorMessage(err));
    }
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => !isSubmitting && onOpenChange(next)}
    >
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>
            {isEdit ? t("dialog.editTitle") : t("dialog.createTitle")}
          </DialogTitle>
          {/* <DialogDescription>{t("dialog.subtitle")}</DialogDescription> */}
        </DialogHeader>

        <form onSubmit={form.handleSubmit(onSubmit)} noValidate>
          <FieldGroup>
            <Controller
              name="name"
              control={form.control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FormFieldLabel htmlFor="project-name" required>
                    {t("dialog.nameLabel")}
                  </FormFieldLabel>
                  <Input
                    {...field}
                    id="project-name"
                    placeholder={t("dialog.namePlaceholder")}
                    aria-invalid={fieldState.invalid}
                  />
                  {fieldState.invalid && (
                    <FormFieldError error={fieldState.error} />
                  )}
                </Field>
              )}
            />

            <Controller
              name="version"
              control={form.control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FormFieldLabel htmlFor="project-version" required>
                    {t("dialog.versionLabel")}
                  </FormFieldLabel>
                  <Input
                    {...field}
                    id="project-version"
                    placeholder={t("dialog.versionPlaceholder")}
                    aria-invalid={fieldState.invalid}
                  />
                  {fieldState.invalid && (
                    <FormFieldError error={fieldState.error} />
                  )}
                </Field>
              )}
            />

            <Controller
              name="platforms"
              control={form.control}
              render={({ fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FormFieldLabel required>
                    {t("dialog.platformsLabel")}
                  </FormFieldLabel>
                  <div className="flex flex-wrap gap-2">
                    {PLATFORM_OPTIONS.map((platform) => {
                      const active = selectedPlatforms.includes(platform);
                      return (
                        <Button
                          key={platform}
                          type="button"
                          size="sm"
                          variant={active ? "default" : "outline"}
                          className="h-8"
                          onClick={() => togglePlatform(platform)}
                        >
                          {platform}
                        </Button>
                      );
                    })}
                  </div>
                  {fieldState.invalid && (
                    <FormFieldError error={fieldState.error} />
                  )}
                </Field>
              )}
            />

            <Controller
              name="platformOtherText"
              control={form.control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FormFieldLabel htmlFor="project-platform-other">
                    {t("dialog.platformOtherLabel")}
                  </FormFieldLabel>
                  <Input
                    {...field}
                    id="project-platform-other"
                    placeholder={t("dialog.platformOtherPlaceholder")}
                    aria-invalid={fieldState.invalid}
                    disabled={!hasOtherPlatform}
                  />
                  {fieldState.invalid && (
                    <FormFieldError error={fieldState.error} />
                  )}
                </Field>
              )}
            />
          </FieldGroup>

          <DialogFooter className="mt-4 gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={isSubmitting}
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
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
