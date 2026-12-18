import dayjs from "dayjs";
import { DATE_FORMATS } from "@/constants";

export function formatDate(
  value?: string | Date | null,
  format: string = DATE_FORMATS.VN_DATE,
): string {
  if (!value) return "—";
  const parsed = dayjs(value);
  return parsed.isValid() ? parsed.format(format) : "—";
}

export function formatDateTime(value?: string | Date | null): string {
  return formatDate(value, DATE_FORMATS.VN_DATETIME);
}

export function formatRelativeTime(value?: string | Date | null): string {
  if (!value) return "—";
  const parsed = dayjs(value);
  return parsed.isValid() ? parsed.fromNow() : "—";
}
