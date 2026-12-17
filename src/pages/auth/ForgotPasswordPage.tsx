import { useState } from "react";
import { Link } from "react-router-dom";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { AlertCircle, ArrowLeft, MailCheck } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import {
  forgotPasswordSchema,
  type ForgotPasswordFormValues,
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

export function ForgotPasswordPage() {
  const { forgotPassword } = useAuth();
  const [serverError, setServerError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  const form = useForm<ForgotPasswordFormValues>({
    resolver: zodResolver(forgotPasswordSchema),
    defaultValues: { identifier: "" },
  });

  async function onSubmit(values: ForgotPasswordFormValues) {
    setServerError("");
    setSuccessMessage("");
    try {
      const res = await forgotPassword(values.identifier);
      setSuccessMessage(res.message);
      form.reset();
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { message?: string } } })?.response?.data
          ?.message || "Không thể gửi yêu cầu đặt lại mật khẩu";
      setServerError(msg);
    }
  }

  return (
    <div className="min-h-screen bg-slate-100 flex items-center justify-center p-4">
      <Card className="w-full max-w-md border-slate-200 shadow-sm">
        <CardHeader className="space-y-1 pb-3">
          <CardTitle className="text-xl font-bold text-slate-900">
            Quên mật khẩu
          </CardTitle>
          <CardDescription className="text-xs text-slate-500">
            Nhập username hoặc email đã gắn với tài khoản để nhận liên kết đặt
            lại mật khẩu.
          </CardDescription>
        </CardHeader>

        <CardContent className="space-y-4">
          {successMessage && (
            <Alert>
              <MailCheck className="size-4" />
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
            id="forgot-password-form"
            onSubmit={form.handleSubmit(onSubmit)}
            noValidate
          >
            <FieldGroup className="gap-3">
              <Controller
                name="identifier"
                control={form.control}
                render={({ field, fieldState }) => (
                  <Field data-invalid={fieldState.invalid}>
                    <FieldLabel htmlFor="forgot-identifier">
                      Username hoặc Email
                    </FieldLabel>
                    <Input
                      {...field}
                      id="forgot-identifier"
                      type="text"
                      placeholder="vd: nguyenvana hoặc a@company.com"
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
                form="forgot-password-form"
                disabled={form.formState.isSubmitting}
                className="w-full"
              >
                {form.formState.isSubmitting
                  ? "Đang gửi yêu cầu..."
                  : "Gửi liên kết đặt lại mật khẩu"}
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
