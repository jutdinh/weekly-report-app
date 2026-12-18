import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { useInfiniteQuery, type QueryKey } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import {
  AlertCircle,
  Check,
  ChevronsUpDown,
  Loader2,
  RefreshCw,
  Search,
  X,
} from "lucide-react";
import { useDebounce } from "@/hooks/useDebounce";
import type { PaginatedResponse } from "@/types/pagination";
import { getApiErrorMessage } from "@/utils/error";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

export interface AsyncSelectFetchParams {
  page: number;
  limit: number;
  search: string;
}

export interface AsyncSelectProps<T> {
  /** Key cache của TanStack Query, VD: ["projects", "async-select", { archived: "false" }] */
  queryKey: QueryKey;
  /** Hàm gọi API trả về đúng chuẩn PaginatedResponse<T> từ server */
  fetchPage: (params: AsyncSelectFetchParams) => Promise<PaginatedResponse<T>>;
  value?: string | null;
  onChange: (value: string | null, option: T | null) => void;
  getOptionValue: (item: T) => string;
  getOptionLabel: (item: T) => string;
  /** Tùy biến giao diện từng dòng trong dropdown (VD: hiện thêm Badge version) */
  renderOption?: (item: T, isSelected: boolean) => ReactNode;
  /** Tùy biến hiển thị giá trị đã chọn trên nút Trigger */
  renderSelected?: (item: T) => ReactNode;
  /** Truyền object đã populate (khi Edit) để luôn hiện đúng nhãn dù chưa load tới trang chứa item đó */
  selectedOption?: T | null;
  fallbackLabel?: string;
  placeholder?: string;
  searchPlaceholder?: string;
  emptyText?: string;
  pageSize?: number;
  staleTime?: number;
  searchable?: boolean;
  clearable?: boolean;
  disabled?: boolean;
  invalid?: boolean;
  id?: string;
  className?: string;
  contentClassName?: string;
}

export function AsyncSelect<T>({
  queryKey,
  fetchPage,
  value,
  onChange,
  getOptionValue,
  getOptionLabel,
  renderOption,
  renderSelected,
  selectedOption,
  fallbackLabel,
  placeholder,
  searchPlaceholder,
  emptyText,
  pageSize = 15,
  staleTime = 60_000,
  searchable = true,
  clearable = false,
  disabled = false,
  invalid = false,
  id,
  className,
  contentClassName,
}: AsyncSelectProps<T>) {
  const { t } = useTranslation("common");

  const [open, setOpen] = useState(false);
  const [searchInput, setSearchInput] = useState("");
  const debouncedSearch = useDebounce(searchInput.trim(), 300);

  const [cachedSelected, setCachedSelected] = useState<T | null>(
    selectedOption ?? null,
  );

  const listRef = useRef<HTMLDivElement | null>(null);
  const sentinelRef = useRef<HTMLDivElement | null>(null);

  // Đồng bộ selectedOption truyền từ ngoài vào (VD: khi đổi bản ghi đang Edit)
  useEffect(() => {
    if (!value) {
      setCachedSelected(null);
      return;
    }
    if (selectedOption && getOptionValue(selectedOption) === value) {
      setCachedSelected(selectedOption);
    }
  }, [value, selectedOption, getOptionValue]);

  const {
    data,
    isLoading,
    isFetching,
    isFetchingNextPage,
    isError,
    error,
    hasNextPage,
    fetchNextPage,
    refetch,
  } = useInfiniteQuery({
    queryKey: [...queryKey, { search: debouncedSearch, pageSize }],
    queryFn: ({ pageParam }) =>
      fetchPage({
        page: pageParam,
        limit: pageSize,
        search: debouncedSearch,
      }),
    initialPageParam: 1,
    getNextPageParam: (lastPage) =>
      lastPage.pagination.hasNextPage
        ? lastPage.pagination.page + 1
        : undefined,
    enabled: open,
    staleTime,
  });

  // Gộp tất cả các trang đã tải và lọc trùng theo value
  const options = useMemo(() => {
    const flat = data?.pages.flatMap((page) => page.items) ?? [];
    const seen = new Set<string>();
    return flat.filter((item) => {
      const itemValue = getOptionValue(item);
      if (seen.has(itemValue)) return false;
      seen.add(itemValue);
      return true;
    });
  }, [data, getOptionValue]);

  const totalCount = data?.pages[0]?.pagination.total ?? 0;

  // Tự động tải trang tiếp theo khi cuộn tới sentinel cuối danh sách
  useEffect(() => {
    if (!open || !hasNextPage || isFetchingNextPage) return;

    const rootEl = listRef.current;
    const sentinelEl = sentinelRef.current;
    if (!rootEl || !sentinelEl) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          fetchNextPage();
        }
      },
      {
        root: rootEl,
        rootMargin: "48px",
        threshold: 0.1,
      },
    );

    observer.observe(sentinelEl);
    return () => observer.disconnect();
  }, [open, hasNextPage, isFetchingNextPage, fetchNextPage, options.length]);

  const resolvedSelected = useMemo(() => {
    if (!value) return null;
    const found = options.find((item) => getOptionValue(item) === value);
    if (found) return found;
    if (cachedSelected && getOptionValue(cachedSelected) === value) {
      return cachedSelected;
    }
    return null;
  }, [value, options, cachedSelected, getOptionValue]);

  function handleSelect(item: T) {
    const itemValue = getOptionValue(item);
    setCachedSelected(item);
    onChange(itemValue, item);
    setOpen(false);
  }

  function handleClear() {
    setCachedSelected(null);
    onChange(null, null);
  }

  function handleOpenChange(nextOpen: boolean) {
    setOpen(nextOpen);
    if (!nextOpen) {
      setSearchInput("");
    }
  }

  const triggerLabel = resolvedSelected
    ? renderSelected
      ? renderSelected(resolvedSelected)
      : getOptionLabel(resolvedSelected)
    : value && fallbackLabel
      ? fallbackLabel
      : null;

  return (
    <div className={cn("relative flex w-full items-center", className)}>
      <Popover open={open} onOpenChange={handleOpenChange}>
        <PopoverTrigger
          render={
            <Button
              id={id}
              type="button"
              variant="outline"
              role="combobox"
              aria-expanded={open}
              aria-invalid={invalid}
              disabled={disabled}
              className={cn(
                "w-full justify-between font-normal",
                clearable && value && !disabled && "pr-14",
                invalid && "border-destructive ring-destructive/20",
              )}
            />
          }
        >
          <span className="truncate text-left">
            {triggerLabel ?? (
              <span className="text-muted-foreground">
                {placeholder ?? t("asyncSelect.placeholder")}
              </span>
            )}
          </span>
          <ChevronsUpDown className="ml-2 size-4 shrink-0 opacity-50" />
        </PopoverTrigger>

        <PopoverContent
          align="start"
          className={cn(
            "w-(--anchor-width) min-w-[260px] p-0",
            contentClassName,
          )}
        >
          {searchable && (
            <>
              <div className="relative p-2">
                <Search className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  value={searchInput}
                  onChange={(e) => setSearchInput(e.target.value)}
                  placeholder={
                    searchPlaceholder ?? t("asyncSelect.searchPlaceholder")
                  }
                  className="h-8 pl-8 pr-8 text-sm"
                  autoFocus
                />
                {isFetching && !isFetchingNextPage && (
                  <Loader2 className="pointer-events-none absolute right-4 top-1/2 size-3.5 -translate-y-1/2 animate-spin text-muted-foreground" />
                )}
              </div>
              <Separator />
            </>
          )}

          <div
            ref={listRef}
            role="listbox"
            className="max-h-64 overflow-y-auto p-1"
          >
            {isError ? (
              <div className="flex flex-col items-center gap-2 px-3 py-6 text-center text-xs text-destructive">
                <AlertCircle className="size-4" />
                <span>{getApiErrorMessage(error)}</span>
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={() => refetch()}
                >
                  <RefreshCw className="size-3.5" />
                  <span>{t("actions.retry")}</span>
                </Button>
              </div>
            ) : isLoading ? (
              <div className="space-y-1.5 p-2">
                {Array.from({ length: 4 }).map((_, idx) => (
                  <Skeleton key={idx} className="h-8 w-full" />
                ))}
              </div>
            ) : options.length === 0 ? (
              <div className="px-3 py-6 text-center text-sm text-muted-foreground">
                {emptyText ?? t("asyncSelect.empty")}
              </div>
            ) : (
              <>
                {options.map((item) => {
                  const itemValue = getOptionValue(item);
                  const isSelected = itemValue === value;

                  return (
                    <button
                      key={itemValue}
                      type="button"
                      role="option"
                      aria-selected={isSelected}
                      onClick={() => handleSelect(item)}
                      className={cn(
                        "flex w-full cursor-pointer items-center justify-between gap-2 rounded-sm px-2 py-1.5 text-left text-sm transition-colors hover:bg-accent hover:text-accent-foreground",
                        isSelected && "bg-accent/70 font-medium",
                      )}
                    >
                      <div className="min-w-0 flex-1 truncate">
                        {renderOption
                          ? renderOption(item, isSelected)
                          : getOptionLabel(item)}
                      </div>
                      <Check
                        className={cn(
                          "size-4 shrink-0 text-primary",
                          isSelected ? "opacity-100" : "opacity-0",
                        )}
                      />
                    </button>
                  );
                })}

                {/* Sentinel kích hoạt tự động tải trang tiếp theo */}
                <div ref={sentinelRef} className="h-1" />

                {isFetchingNextPage && (
                  <div className="flex items-center justify-center gap-2 py-2 text-xs text-muted-foreground">
                    <Loader2 className="size-3.5 animate-spin" />
                    <span>{t("asyncSelect.loadingMore")}</span>
                  </div>
                )}

                {hasNextPage && !isFetchingNextPage && (
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    className="mt-1 w-full text-xs text-muted-foreground"
                    onClick={() => fetchNextPage()}
                  >
                    {t("asyncSelect.loadMore")}
                  </Button>
                )}
              </>
            )}
          </div>

          {!isLoading && !isError && totalCount > 0 && (
            <>
              <Separator />
              <div className="flex items-center justify-between px-3 py-1.5 text-[11px] text-muted-foreground">
                <span>
                  {t("asyncSelect.loadedCount", {
                    loaded: options.length,
                    total: totalCount,
                  })}
                </span>
                {clearable && value && (
                  <button
                    type="button"
                    onClick={() => {
                      handleClear();
                      setOpen(false);
                    }}
                    className="cursor-pointer font-medium text-foreground hover:underline"
                  >
                    {t("asyncSelect.clear")}
                  </button>
                )}
              </div>
            </>
          )}
        </PopoverContent>
      </Popover>

      {clearable && value && !disabled && (
        <button
          type="button"
          onClick={handleClear}
          aria-label={t("asyncSelect.clear")}
          className="absolute right-8 top-1/2 -translate-y-1/2 cursor-pointer rounded-sm p-0.5 text-muted-foreground hover:bg-muted hover:text-foreground"
        >
          <X className="size-3.5" />
        </button>
      )}
    </div>
  );
}
