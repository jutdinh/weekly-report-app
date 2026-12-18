import type { ComponentProps } from "react";
import { FieldLabel } from "@/components/ui/field";
import { RequiredMark } from "./RequiredMark";

interface FormFieldLabelProps extends ComponentProps<typeof FieldLabel> {
  required?: boolean;
}

export function FormFieldLabel({
  required = false,
  children,
  ...props
}: FormFieldLabelProps) {
  return (
    <FieldLabel {...props}>
      <span>
        {children}
        {required && <RequiredMark />}
      </span>
    </FieldLabel>
  );
}
