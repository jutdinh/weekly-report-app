import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { AlertCircle, LogIn, UserPlus } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { tokenStorage } from "@/utils/tokenStorage";
import {
  loginSchema,
  registerSchema,
  type LoginFormValues,
  type RegisterFormValues,
} from "@/schemas/authSchema";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

export function LoginPage() {
  const { login, register, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const redirectTo =
    (location.state as { from?: { pathname?: string } } | null)?.from
      ?.pathname || "/";

  const [mode, setMode] = useState<"login" | "register">("login");
  const [sessionAlert, setSessionAlert] = useState<string | null>(null);
  const [serverError, setServerError] = useState("");

  const savedUsername = tokenStorage.getRememberedUsername();

  const loginForm = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      username: savedUsername,
      password: "",
      rememberMe: Boolean(savedUsername),
    },
  });

  const registerForm = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      username: "",
      password: "",
      confirmPassword: "",
      name: "",
      email: "",
      defaultGroup: "",
      defaultRecipient: "",
    },
  });

  useEffect(() => {
    const reason = tokenStorage.consumeSessionReason();
    if (reason) setSessionAlert(reason);
  }, []);

  useEffect(() => {
    if (isAuthenticated) {
      navigate(redirectTo, { replace: true });
    }
  }, [isAuthenticated, navigate, redirectTo]);

  function handleTabChange(value: string) {
    if (value === "login" || value === "register") {
      setMode(value);
      setServerError("");
    }
  }

  async function onLoginSubmit(values: LoginFormValues) {
    setServerError("");
    setSessionAlert(null);
    try {
      tokenStorage.setRememberedUsername(
        values.rememberMe ? values.username : null,
      );
      await login({
        username: values.username,
        password: values.password,
        rememberMe: values.rememberMe,
      });
      navigate(redirectTo, { replace: true });
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { message?: string } } })?.response?.data
          ?.message || "Đăng nhập không thành công";
      setServerError(msg);
    }
  }

  async function onRegisterSubmit(values: RegisterFormValues) {
    setServerError("");
    setSessionAlert(null);
    try {
      await register({
        username: values.username,
        password: values.password,
        name: values.name,
        email: values.email,
        defaultGroup: values.defaultGroup,
        defaultRecipient: values.defaultRecipient,
      });
      navigate("/", { replace: true });
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { message?: string } } })?.response?.data
          ?.message || "Đăng ký không thành công";
      setServerError(msg);
    }
  }

  return (
    <div className="min-h-screen bg-slate-100 flex items-center justify-center p-4">
      <Card className="w-full max-w-md border-slate-200 shadow-sm">
        <CardHeader>
          <CardTitle className="text-xl font-bold text-slate-900">
            Weekly Report
          </CardTitle>
        </CardHeader>

        <CardContent className="space-y-4">
          {sessionAlert && (
            <Alert className="border-amber-200 bg-amber-50 text-amber-800">
              <AlertCircle className="size-4" />
              <AlertDescription className="text-xs text-amber-800">
                {sessionAlert}
              </AlertDescription>
            </Alert>
          )}

          <Tabs value={mode} onValueChange={handleTabChange} className="w-full">
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="login" className="gap-1.5">
                <LogIn className="w-4 h-4" />
                <span>Đăng nhập</span>
              </TabsTrigger>
              <TabsTrigger value="register" className="gap-1.5">
                <UserPlus className="w-4 h-4" />
                <span>Đăng ký</span>
              </TabsTrigger>
            </TabsList>

            <TabsContent value="login" className="mt-4">
              <form
                id="login-form"
                onSubmit={loginForm.handleSubmit(onLoginSubmit)}
                noValidate
              >
                <FieldGroup className="gap-3">
                  <Controller
                    name="username"
                    control={loginForm.control}
                    render={({ field, fieldState }) => (
                      <Field data-invalid={fieldState.invalid}>
                        <FieldLabel htmlFor="login-username">
                          Username
                        </FieldLabel>
                        <Input
                          {...field}
                          id="login-username"
                          type="text"
                          autoComplete="username"
                          aria-invalid={fieldState.invalid}
                        />
                        {fieldState.invalid && (
                          <FieldError errors={[fieldState.error]} />
                        )}
                      </Field>
                    )}
                  />

                  <Controller
                    name="password"
                    control={loginForm.control}
                    render={({ field, fieldState }) => (
                      <Field data-invalid={fieldState.invalid}>
                        <div className="flex items-center justify-between">
                          <FieldLabel htmlFor="login-password">
                            Mật khẩu
                          </FieldLabel>
                          <Link
                            to="/forgot-password"
                            className="text-xs text-primary hover:underline"
                          >
                            Quên mật khẩu?
                          </Link>
                        </div>
                        <Input
                          {...field}
                          id="login-password"
                          type="password"
                          autoComplete="current-password"
                          aria-invalid={fieldState.invalid}
                        />
                        {fieldState.invalid && (
                          <FieldError errors={[fieldState.error]} />
                        )}
                      </Field>
                    )}
                  />

                  <Controller
                    name="rememberMe"
                    control={loginForm.control}
                    render={({ field }) => (
                      <Field
                        orientation="horizontal"
                        className="items-center gap-2"
                      >
                        <Checkbox
                          id="login-remember-me"
                          checked={field.value}
                          onCheckedChange={(checked) =>
                            field.onChange(Boolean(checked))
                          }
                        />
                        <FieldLabel
                          htmlFor="login-remember-me"
                          className="text-xs font-normal text-muted-foreground cursor-pointer"
                        >
                          Ghi nhớ đăng nhập
                        </FieldLabel>
                      </Field>
                    )}
                  />

                  {serverError && (
                    <Alert variant="destructive">
                      <AlertCircle className="size-4" />
                      <AlertDescription className="text-xs">
                        {serverError}
                      </AlertDescription>
                    </Alert>
                  )}

                  <Button
                    type="submit"
                    form="login-form"
                    disabled={loginForm.formState.isSubmitting}
                    className="w-full"
                  >
                    {loginForm.formState.isSubmitting
                      ? "Đang đăng nhập..."
                      : "Đăng nhập"}
                  </Button>
                </FieldGroup>
              </form>
            </TabsContent>

            <TabsContent value="register" className="mt-4">
              <form
                id="register-form"
                onSubmit={registerForm.handleSubmit(onRegisterSubmit)}
                noValidate
              >
                <FieldGroup className="gap-3">
                  <Controller
                    name="username"
                    control={registerForm.control}
                    render={({ field, fieldState }) => (
                      <Field data-invalid={fieldState.invalid}>
                        <FieldLabel htmlFor="register-username">
                          Tài khoản
                        </FieldLabel>
                        <Input
                          {...field}
                          id="register-username"
                          type="text"
                          autoComplete="username"
                          aria-invalid={fieldState.invalid}
                        />
                        {fieldState.invalid && (
                          <FieldError errors={[fieldState.error]} />
                        )}
                      </Field>
                    )}
                  />

                  <Controller
                    name="name"
                    control={registerForm.control}
                    render={({ field, fieldState }) => (
                      <Field data-invalid={fieldState.invalid}>
                        <FieldLabel htmlFor="register-name">
                          Họ tên hiển thị
                        </FieldLabel>
                        <Input
                          {...field}
                          id="register-name"
                          type="text"
                          aria-invalid={fieldState.invalid}
                        />
                        {fieldState.invalid && (
                          <FieldError errors={[fieldState.error]} />
                        )}
                      </Field>
                    )}
                  />

                  <Controller
                    name="email"
                    control={registerForm.control}
                    render={({ field, fieldState }) => (
                      <Field data-invalid={fieldState.invalid}>
                        <FieldLabel htmlFor="register-email">Email</FieldLabel>
                        <Input
                          {...field}
                          id="register-email"
                          type="email"
                          aria-invalid={fieldState.invalid}
                        />
                        {fieldState.invalid && (
                          <FieldError errors={[fieldState.error]} />
                        )}
                      </Field>
                    )}
                  />

                  <Controller
                    name="password"
                    control={registerForm.control}
                    render={({ field, fieldState }) => (
                      <Field data-invalid={fieldState.invalid}>
                        <FieldLabel htmlFor="register-password">
                          Mật khẩu
                        </FieldLabel>
                        <Input
                          {...field}
                          id="register-password"
                          type="password"
                          autoComplete="new-password"
                          aria-invalid={fieldState.invalid}
                        />
                        {fieldState.invalid && (
                          <FieldError errors={[fieldState.error]} />
                        )}
                      </Field>
                    )}
                  />
                  <Controller
                    name="confirmPassword"
                    control={registerForm.control}
                    render={({ field, fieldState }) => (
                      <Field data-invalid={fieldState.invalid}>
                        <FieldLabel htmlFor="register-confirm-password">
                          Nhập lại mật khẩu
                        </FieldLabel>
                        <Input
                          {...field}
                          id="register-confirm-password"
                          type="password"
                          autoComplete="new-password"
                          aria-invalid={fieldState.invalid}
                        />
                        {fieldState.invalid && (
                          <FieldError errors={[fieldState.error]} />
                        )}
                      </Field>
                    )}
                  />

                  {serverError && (
                    <Alert variant="destructive">
                      <AlertCircle className="size-4" />
                      <AlertDescription className="text-xs">
                        {serverError}
                      </AlertDescription>
                    </Alert>
                  )}

                  <Button
                    type="submit"
                    form="register-form"
                    disabled={registerForm.formState.isSubmitting}
                    className="w-full"
                  >
                    {registerForm.formState.isSubmitting
                      ? "Đang tạo tài khoản..."
                      : "Đăng ký"}
                  </Button>
                </FieldGroup>
              </form>
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>
    </div>
  );
}
