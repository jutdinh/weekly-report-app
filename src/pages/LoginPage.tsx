import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { LogIn, UserPlus } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { tokenStorage } from "../utils/tokenStorage";
import {
  loginSchema,
  registerSchema,
  type LoginFormValues,
  type RegisterFormValues,
} from "../schemas/authSchema";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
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

  const [mode, setMode] = useState<"login" | "register">("login");
  const [sessionAlert, setSessionAlert] = useState<string | null>(null);
  const [serverError, setServerError] = useState("");

  const loginForm = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { username: "", password: "" },
  });

  const registerForm = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      username: "",
      password: "",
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
      navigate("/", { replace: true });
    }
  }, [isAuthenticated, navigate]);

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
      await login(values);
      navigate("/", { replace: true });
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
        name: values.name || values.username,
        email: values.email || undefined,
        defaultGroup: values.defaultGroup || undefined,
        defaultRecipient: values.defaultRecipient || undefined,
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
        <CardHeader className="space-y-1 pb-3">
          <CardTitle className="text-xl font-bold text-slate-900">
            Weekly Report
          </CardTitle>
          <CardDescription className="text-xs text-slate-500">
            Đăng nhập bằng username • Phiên có hiệu lực 1 ngày
          </CardDescription>
        </CardHeader>

        <CardContent className="space-y-4">
          {sessionAlert && (
            <div
              role="alert"
              className="rounded-lg bg-amber-50 border border-amber-200 px-3 py-2 text-xs text-amber-800"
            >
              {sessionAlert}
            </div>
          )}

          <Tabs value={mode} onValueChange={handleTabChange} className="w-full">
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="login" className="gap-1.5">
                <LogIn />
                <span>Đăng nhập</span>
              </TabsTrigger>
              <TabsTrigger value="register" className="gap-1.5">
                <UserPlus />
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
                        <FieldLabel htmlFor="login-password">
                          Mật khẩu
                        </FieldLabel>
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

                  {serverError && (
                    <p role="alert" className="text-xs text-rose-600">
                      {serverError}
                    </p>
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

                  <div className="grid grid-cols-2 gap-2">
                    <Controller
                      name="defaultGroup"
                      control={registerForm.control}
                      render={({ field, fieldState }) => (
                        <Field data-invalid={fieldState.invalid}>
                          <FieldLabel htmlFor="register-default-group">
                            Nhóm mặc định
                          </FieldLabel>
                          <Input
                            {...field}
                            id="register-default-group"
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
                      name="defaultRecipient"
                      control={registerForm.control}
                      render={({ field, fieldState }) => (
                        <Field data-invalid={fieldState.invalid}>
                          <FieldLabel htmlFor="register-default-recipient">
                            Người nhận mặc định
                          </FieldLabel>
                          <Input
                            {...field}
                            id="register-default-recipient"
                            type="text"
                            aria-invalid={fieldState.invalid}
                          />
                          {fieldState.invalid && (
                            <FieldError errors={[fieldState.error]} />
                          )}
                        </Field>
                      )}
                    />
                  </div>

                  <Controller
                    name="email"
                    control={registerForm.control}
                    render={({ field, fieldState }) => (
                      <Field data-invalid={fieldState.invalid}>
                        <FieldLabel htmlFor="register-email">
                          Email (tùy chọn)
                        </FieldLabel>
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

                  {serverError && (
                    <p role="alert" className="text-xs text-rose-600">
                      {serverError}
                    </p>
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
