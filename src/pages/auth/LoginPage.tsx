import { useEffect, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { Eye, EyeOff, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { ROUTES, STORAGE_KEYS } from "@/constants";
import { useAuth } from "@/contexts/AuthContext";
import { loginSchema, type LoginFormValues } from "@/schemas/authSchema";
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
import { Checkbox } from "@/components/ui/checkbox";
import { Field, FieldGroup } from "@/components/ui/field";
import { Input } from "@/components/ui/input";

export function LoginPage() {
  const { t } = useTranslation(["auth", "errors"]);
  const { login, isLoggingIn } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [showPassword, setShowPassword] = useState(false);

  const from =
    (location.state as { from?: string } | null)?.from || ROUTES.HOME;
  const savedUsername =
    localStorage.getItem(STORAGE_KEYS.REMEMBERED_USERNAME) || "";

  const form = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      username: savedUsername,
      password: "",
      rememberMe: Boolean(savedUsername),
    },
  });

  useEffect(() => {
    const reason = sessionStorage.getItem(STORAGE_KEYS.SESSION_REASON);
    if (reason) {
      sessionStorage.removeItem(STORAGE_KEYS.SESSION_REASON);
      toast.warning(
        t(`errors:${reason}` as never, {
          defaultValue: t("errors:TOKEN_EXPIRED"),
        }),
      );
    }
  }, [t]);

  const isBusy = isLoggingIn || form.formState.isSubmitting;

  async function onSubmit(values: LoginFormValues) {
    try {
      await login({
        username: values.username,
        password: values.password,
        rememberMe: values.rememberMe,
      });

      if (values.rememberMe) {
        localStorage.setItem(STORAGE_KEYS.REMEMBERED_USERNAME, values.username);
      } else {
        localStorage.removeItem(STORAGE_KEYS.REMEMBERED_USERNAME);
      }

      toast.success(t("loginSuccess"));
      navigate(from, { replace: true });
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
          <CardTitle className="text-xl">{t("loginTitle")}</CardTitle>
          <CardDescription>{t("loginSubtitle")}</CardDescription>
        </CardHeader>

        <CardContent>
          <form onSubmit={form.handleSubmit(onSubmit)} noValidate>
            <FieldGroup className="space-y-4">
              <Controller
                name="username"
                control={form.control}
                render={({ field, fieldState }) => (
                  <Field data-invalid={fieldState.invalid}>
                    <FormFieldLabel htmlFor="login-username" required>
                      {t("usernameLabel")}
                    </FormFieldLabel>
                    <Input
                      {...field}
                      id="login-username"
                      autoComplete="username"
                      placeholder={t("usernamePlaceholder")}
                      aria-invalid={fieldState.invalid}
                    />
                    {fieldState.invalid && (
                      <FormFieldError error={fieldState.error} />
                    )}
                  </Field>
                )}
              />

              <Controller
                name="password"
                control={form.control}
                render={({ field, fieldState }) => (
                  <Field data-invalid={fieldState.invalid}>
                    <div className="flex items-center justify-between gap-2">
                      <FormFieldLabel htmlFor="login-password" required>
                        {t("passwordLabel")}
                      </FormFieldLabel>
                      <Link
                        to={ROUTES.FORGOT_PASSWORD}
                        className="text-xs text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
                      >
                        {t("forgotPasswordLink")}
                      </Link>
                    </div>
                    <div className="relative">
                      <Input
                        {...field}
                        id="login-password"
                        type={showPassword ? "text" : "password"}
                        autoComplete="current-password"
                        placeholder={t("passwordPlaceholder")}
                        aria-invalid={fieldState.invalid}
                        className="pr-10"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword((prev) => !prev)}
                        aria-label={
                          showPassword ? t("hidePassword") : t("showPassword")
                        }
                        className="absolute right-2.5 top-1/2 -translate-y-1/2 cursor-pointer text-muted-foreground hover:text-foreground"
                      >
                        {showPassword ? (
                          <EyeOff className="size-4" />
                        ) : (
                          <Eye className="size-4" />
                        )}
                      </button>
                    </div>
                    {fieldState.invalid && (
                      <FormFieldError error={fieldState.error} />
                    )}
                  </Field>
                )}
              />

              <Controller
                name="rememberMe"
                control={form.control}
                render={({ field }) => (
                  <label className="flex cursor-pointer items-center gap-2 text-sm">
                    <Checkbox
                      checked={field.value}
                      onCheckedChange={(checked) =>
                        field.onChange(Boolean(checked))
                      }
                    />
                    <span>{t("rememberMe")}</span>
                  </label>
                )}
              />

              <Button type="submit" className="w-full" disabled={isBusy}>
                {isBusy && <Loader2 className="mr-1.5 size-4 animate-spin" />}
                {isBusy ? t("submitting") : t("submitLogin")}
              </Button>
            </FieldGroup>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
