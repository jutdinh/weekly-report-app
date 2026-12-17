import { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { AlertCircle, ArrowLeft, CheckCircle2 } from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@/context/AuthContext";
import {
  resetPasswordSchema,
  type ResetPasswordFormValues,
} from "@/schemas/authSchema";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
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

export function ResetPasswordPage() {
  const { resetPassword } = useAuth();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const token = searchParams.get("token") ?? "";

  const [serverError, setServerError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  const form = useForm<ResetPasswordFormValues>({
    resolver: zodResolver(resetPasswordSchema),
    defaultValues: { newPassword: "", confirmPassword: "" },
  });

  async function onSubmit(values: ResetPasswordFormValues) {
    if (!token) {
      setServerError("Liên kết đặt lại mật khẩu không hợp lệ.");
      return;
    }

    setServerError("");
    setSuccessMessage("");
    try {
      const res = await resetPassword(token, values.newPassword);
      setSuccessMessage(res.message);
      toast.success(res.message);
      form.reset();
      setTimeout(() => navigate("/login", { replace: true }), 1500);
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { message?: string } } })?.response?.data
          ?.message || "Không thể đặt lại mật khẩu";
      setServerError(msg);
    }
  }

  return (
    <div className="min-h-screen bg-slate-100 flex items-center justify-center p-4">
      <Card className="w-full max-w-md border-slate-200 shadow-sm">
        <CardHeader className="space-y-1 pb-3">
          <CardTitle className="text-xl font-bold text-slate-900">
            Đặt lại mật khẩu
          </CardTitle>
          <CardDescription className="text-xs text-slate-500">
            Mật khẩu mới tối thiểu 8 ký tự, gồm chữ hoa, chữ thường, số và ký tự
            đặc biệt.
          </CardDescription>
        </CardHeader>

        <CardContent className="space-y-4">
          {!token && (
            <Alert variant="destructive">
              <AlertCircle className="size-4" />
              <AlertDescription className="text-xs">
                Thiếu mã xác thực. Vui lòng mở lại liên kết từ email của bạn.
              </AlertDescription>
            </Alert>
          )}

          {successMessage && (
            <Alert>
              <CheckCircle2 className="size-4" />
              <AlertDescription className="text-xs">
                {successMessage}
              </AlertDescription>
            </Alert>
          )}

          {serverError && (
            <Alert variant="destructive">
              <AlertCircle className="size-4" />
              <AlertDescription className="text-xs">
                {serverError}
              </AlertDescription>
            </Alert>
          )}

          <form
            id="reset-password-form"
            onSubmit={form.handleSubmit(onSubmit)}
            noValidate
          >
            <FieldGroup className="gap-3">
              <Controller
                name="newPassword"
                control={form.control}
                render={({ field, fieldState }) => (
                  <Field data-invalid={fieldState.invalid}>
                    <FieldLabel htmlFor="reset-new-password">
                      Mật khẩu mới
                    </FieldLabel>
                    <Input
                      {...field}
                      id="reset-new-password"
                      type="password"
                      autoComplete="new-password"
                      disabled={!token}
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
                control={form.control}
                render={({ field, fieldState }) => (
                  <Field data-invalid={fieldState.invalid}>
                    <FieldLabel htmlFor="reset-confirm-password">
                      Nhập lại mật khẩu mới
                    </FieldLabel>
                    <Input
                      {...field}
                      id="reset-confirm-password"
                      type="password"
                      autoComplete="new-password"
                      disabled={!token}
                      aria-invalid={fieldState.invalid}
                    />
                    {fieldState.invalid && (
                      <FieldError errors={[fieldState.error]} />
                    )}
                  </Field>
                )}
              />

              <Button
                type="submit"
                form="reset-password-form"
                disabled={!token || form.formState.isSubmitting}
                className="w-full"
              >
                {form.formState.isSubmitting
                  ? "Đang cập nhật..."
                  : "Cập nhật mật khẩu"}
              </Button>
            </FieldGroup>
          </form>
        </CardContent>

        <CardFooter className="justify-center">
          <Button
            variant="ghost"
            size="sm"
            nativeButton={false}
            render={<Link to="/login" />}
          >
            <ArrowLeft className="size-4" />
            <span>Quay lại đăng nhập</span>
          </Button>
        </CardFooter>
      </Card>
    </div>
  );
}
