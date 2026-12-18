import { useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { ArrowLeft, CheckCircle2, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { ROUTES } from "@/constants";
import { useForgotPasswordMutation } from "@/hooks/useAuthQueries";
import {
  forgotPasswordSchema,
  type ForgotPasswordFormValues,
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

export function ForgotPasswordPage() {
  const { t } = useTranslation("auth");
  const forgotMutation = useForgotPasswordMutation();
  const [serverMessage, setServerMessage] = useState<string | null>(null);

  const form = useForm<ForgotPasswordFormValues>({
    resolver: zodResolver(forgotPasswordSchema),
    defaultValues: { identifier: "" },
  });

  async function onSubmit(values: ForgotPasswordFormValues) {
    try {
      const res = await forgotMutation.mutateAsync(values);
      setServerMessage(res.message);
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
          <CardTitle className="text-xl">{t("forgotTitle")}</CardTitle>
          <CardDescription>{t("forgotSubtitle")}</CardDescription>
        </CardHeader>

        <CardContent>
          {serverMessage ? (
            <div className="space-y-4">
              <div className="flex items-start gap-2.5 rounded-md border bg-muted/40 p-3 text-sm">
                <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-primary" />
                <div>
                  <p className="font-medium">{t("forgotSentTitle")}</p>
                  <p className="mt-1 text-muted-foreground">{serverMessage}</p>
                </div>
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
                  name="identifier"
                  control={form.control}
                  render={({ field, fieldState }) => (
                    <Field data-invalid={fieldState.invalid}>
                      <FormFieldLabel htmlFor="forgot-identifier" required>
                        {t("identifierLabel")}
                      </FormFieldLabel>
                      <Input
                        {...field}
                        id="forgot-identifier"
                        placeholder={t("identifierPlaceholder")}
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
                  disabled={forgotMutation.isPending}
                >
                  {forgotMutation.isPending && (
                    <Loader2 className="mr-1.5 size-4 animate-spin" />
                  )}
                  {forgotMutation.isPending
                    ? t("sendingForgot")
                    : t("submitForgot")}
                </Button>

                <Button
                  type="button"
                  variant="ghost"
                  className="w-full"
                  render={<Link to={ROUTES.LOGIN} />}
                >
                  <ArrowLeft className="mr-1.5 size-4" />
                  {t("backToLogin")}
                </Button>
              </FieldGroup>
            </form>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
