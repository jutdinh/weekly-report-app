import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { AlertCircle, ArrowLeft, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { ROUTES } from "@/constants";
import { useResetPasswordMutation } from "@/hooks/useAuthQueries";
import {
  resetPasswordSchema,
  type ResetPasswordFormValues,
} from "@/schemas/authSchema";
import { getApiErrorMessage } from "@/utils/error";
import { FormFieldError } from "@/components/shared/FormFieldError";
import { FormFieldLabel } from "@/components/shared/FormFieldLabel";
import { LanguageSwitcher } from "@/components/shared/LanguageSwitcher";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Field, FieldGroup } from "@/components/ui/field";
import { Input } from "@/components/ui/input";

export function ResetPasswordPage() {
  const { t } = useTranslation("auth");
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const token = searchParams.get("token")?.trim() || "";
  const resetMutation = useResetPasswordMutation();

  const form = useForm<ResetPasswordFormValues>({
    resolver: zodResolver(resetPasswordSchema),
    defaultValues: {
      newPassword: "",
      confirmPassword: "",
    },
  });

  async function onSubmit(values: ResetPasswordFormValues) {
    try {
      const res = await resetMutation.mutateAsync({
        token,
        newPassword: values.newPassword,
      });
      toast.success(res.message);
      navigate(ROUTES.LOGIN, { replace: true });
    } catch (err) {
      toast.error(getApiErrorMessage(err));
    }
  }

  return (
    <div className="relative flex min-h-screen items-center justify-center bg-muted/30 p-4">
      <div className="absolute right-4 top-4">
        <LanguageSwitcher />
      </div>

      <Card className="w-full max-w-sm">
        <CardHeader>
          <CardTitle className="text-xl">{t("resetTitle")}</CardTitle>
          <CardDescription>{t("resetSubtitle")}</CardDescription>
        </CardHeader>

        <CardContent>
          {!token ? (
            <div className="space-y-4">
              <div className="flex items-start gap-2.5 rounded-md border border-destructive/30 bg-destructive/5 p-3 text-sm text-destructive">
                <AlertCircle className="mt-0.5 size-4 shrink-0" />
                <span>{t("missingResetToken")}</span>
              </div>
              <Button
                variant="outline"
                className="w-full"
                render={<Link to={ROUTES.LOGIN} />}
              >
                <ArrowLeft className="mr-1.5 size-4" />
                {t("backToLogin")}
              </Button>
            </div>
          ) : (
            <form onSubmit={form.handleSubmit(onSubmit)} noValidate>
              <FieldGroup className="space-y-4">
                <Controller
                  name="newPassword"
                  control={form.control}
                  render={({ field, fieldState }) => (
                    <Field data-invalid={fieldState.invalid}>
                      <FormFieldLabel htmlFor="reset-password" required>
                        {t("newPasswordLabel")}
                      </FormFieldLabel>
                      <Input
                        {...field}
                        id="reset-password"
                        type="password"
                        autoComplete="new-password"
                        placeholder={t("newPasswordPlaceholder")}
                        aria-invalid={fieldState.invalid}
                      />
                      {fieldState.invalid && (
                        <FormFieldError error={fieldState.error} />
                      )}
                    </Field>
                  )}
                />

                <Controller
                  name="confirmPassword"
                  control={form.control}
                  render={({ field, fieldState }) => (
                    <Field data-invalid={fieldState.invalid}>
                      <FormFieldLabel htmlFor="reset-confirm" required>
                        {t("confirmPasswordLabel")}
                      </FormFieldLabel>
                      <Input
                        {...field}
                        id="reset-confirm"
                        type="password"
                        autoComplete="new-password"
                        placeholder={t("confirmPasswordPlaceholder")}
                        aria-invalid={fieldState.invalid}
                      />
                      {fieldState.invalid && (
                        <FormFieldError error={fieldState.error} />
                      )}
                    </Field>
                  )}
                />

                <Button
                  type="submit"
                  className="w-full"
                  disabled={resetMutation.isPending}
                >
                  {resetMutation.isPending && (
                    <Loader2 className="mr-1.5 size-4 animate-spin" />
                  )}
                  {resetMutation.isPending ? t("resetting") : t("submitReset")}
                </Button>
              </FieldGroup>
            </form>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
