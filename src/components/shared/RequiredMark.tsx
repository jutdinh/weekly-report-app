import { cn } from "@/lib/utils";

interface RequiredMarkProps {
  className?: string;
}

export function RequiredMark({ className }: RequiredMarkProps) {
  return (
    <span
      aria-hidden="true"
      className={cn("ml-0.5 text-destructive select-none", className)}
    >
      *
    </span>
  );
}
