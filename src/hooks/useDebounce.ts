import { useEffect, useState } from "react";
import { QUERY_CONFIG } from "@/constants";

export function useDebounce<T>(
  value: T,
  delay: number = QUERY_CONFIG.SEARCH_DEBOUNCE_MS,
): T {
  const [debouncedValue, setDebouncedValue] = useState<T>(value);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebouncedValue(value);
    }, delay);

    return () => window.clearTimeout(timer);
  }, [value, delay]);

  return debouncedValue;
}
