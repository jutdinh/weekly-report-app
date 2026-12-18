import dayjs from "dayjs";
import { DATE_FORMATS } from "@/constants";

export function formatDateVN(value?: string | Date | null): string {
  if (!value) return "—";
  const parsed = dayjs(value);
  return parsed.isValid() ? parsed.format(DATE_FORMATS.VN_DATE) : "—";
}

export function formatDateTimeVN(value?: string | Date | null): string {
  if (!value) return "—";
  const parsed = dayjs(value);
  return parsed.isValid() ? parsed.format(DATE_FORMATS.VN_DATETIME) : "—";
}
