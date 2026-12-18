import { cn } from "@/lib/utils";

interface RequiredMarkProps {
  className?: string;
}

export function RequiredMark({ className }: RequiredMarkProps) {
  return (
    <span
      aria-hidden="true"
      className={cn("text-destructive select-none", className)}
    >
      *
    </span>
  );
}
