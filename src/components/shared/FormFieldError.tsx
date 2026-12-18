import type { FieldError as RHFFieldError } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { FieldError } from "@/components/ui/field";

interface FormFieldErrorProps {
  error?: RHFFieldError;
}

export function FormFieldError({ error }: FormFieldErrorProps) {
  const { t } = useTranslation();

  if (!error?.message) return null;

  const translated = t(error.message as never, {
    defaultValue: error.message,
  });

  return <FieldError errors={[{ message: translated }]} />;
}
