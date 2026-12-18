import type { LucideIcon } from "lucide-react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { cn } from "@/lib/utils";

const ALL_VALUE = "__ALL__";

export interface FilterOption<T extends string = string> {
  value: T;
  label: string;
}

interface FilterSelectProps<T extends string = string> {
  value: T | "" | null | undefined;
  onChange: (value: T | null) => void;
  options: readonly FilterOption<T>[];
  allLabel?: string;
  placeholder?: string;
  icon?: LucideIcon;
  className?: string;
  disabled?: boolean;
}

export function FilterSelect<T extends string = string>({
  value,
  onChange,
  options,
  allLabel,
  placeholder,
  icon: Icon,
  className,
  disabled = false,
}: FilterSelectProps<T>) {
  const selectValue = value || (allLabel ? ALL_VALUE : "");

  const selectedLabel =
    selectValue === ALL_VALUE
      ? allLabel
      : options.find((opt) => opt.value === selectValue)?.label;

  function handleValueChange(next: string | null) {
    if (!next || next === ALL_VALUE) {
      onChange(null);
      return;
    }
    onChange(next as T);
  }

  return (
    <Select
      value={selectValue}
      onValueChange={handleValueChange}
      disabled={disabled}
    >
      <SelectTrigger className={cn("w-full", className)}>
        {Icon && (
          <Icon className="mr-1.5 size-3.5 shrink-0 text-muted-foreground" />
        )}
        <SelectValue placeholder={placeholder ?? allLabel}>
          {selectedLabel}
        </SelectValue>
      </SelectTrigger>

      <SelectContent>
        {allLabel && <SelectItem value={ALL_VALUE}>{allLabel}</SelectItem>}
        {options.map((opt) => (
          <SelectItem key={opt.value} value={opt.value}>
            {opt.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
