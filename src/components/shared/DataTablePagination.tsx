import {
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
} from "lucide-react";
import type { PaginationMeta } from "@/types/pagination";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";

interface DataTablePaginationProps {
  pagination: PaginationMeta;
  onPageChange: (page: number) => void;
  onLimitChange: (limit: number) => void;
  pageSizeOptions?: number[];
  isLoading?: boolean;
  itemLabel?: string;
}

function buildPageNumbers(
  current: number,
  totalPages: number,
): (number | "ellipsis")[] {
  if (totalPages <= 5) {
    return Array.from({ length: totalPages }, (_, i) => i + 1);
  }

  const pages: (number | "ellipsis")[] = [1];

  if (current > 3) {
    pages.push("ellipsis");
  }

  const start = Math.max(2, current - 1);
  const end = Math.min(totalPages - 1, current + 1);

  for (let p = start; p <= end; p += 1) {
    pages.push(p);
  }

  if (current < totalPages - 2) {
    pages.push("ellipsis");
  }

  pages.push(totalPages);
  return pages;
}

export function DataTablePagination({
  pagination,
  onPageChange,
  onLimitChange,
  pageSizeOptions = [5, 10, 20, 50],
  isLoading = false,
  itemLabel = "mục",
}: DataTablePaginationProps) {
  const { page, limit, total, totalPages, hasPrevPage, hasNextPage } =
    pagination;

  const from = total === 0 ? 0 : (page - 1) * limit + 1;
  const to = Math.min(page * limit, total);
  const pageNumbers = buildPageNumbers(page, totalPages);

  return (
    <div className="flex flex-col gap-3 pt-4 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex flex-wrap items-center gap-3 text-sm text-muted-foreground">
        <span>
          Hiển thị{" "}
          <span className="font-medium text-foreground">
            {from}–{to}
          </span>{" "}
          / <span className="font-medium text-foreground">{total}</span>{" "}
          {itemLabel}
        </span>

        <div className="flex items-center gap-2">
          <span className="text-xs">Hiển thị</span>
          <Select
            value={String(limit)}
            onValueChange={(value) => {
              if (value) onLimitChange(Number(value));
            }}
            disabled={isLoading}
          >
            <SelectTrigger className="h-8 w-18">
              <SelectValue />
            </SelectTrigger>
            <SelectContent align="start">
              {pageSizeOptions.map((size) => (
                <SelectItem key={size} value={String(size)}>
                  {size}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="flex items-center gap-1 self-end sm:self-auto">
        <Tooltip>
          <TooltipTrigger
            render={
              <Button
                type="button"
                variant="outline"
                size="icon"
                className="size-8"
                onClick={() => onPageChange(1)}
                disabled={!hasPrevPage || isLoading}
                aria-label="Trang đầu"
              />
            }
          >
            <ChevronsLeft className="size-4" />
          </TooltipTrigger>
          <TooltipContent>Trang đầu</TooltipContent>
        </Tooltip>

        <Tooltip>
          <TooltipTrigger
            render={
              <Button
                type="button"
                variant="outline"
                size="icon"
                className="size-8"
                onClick={() => onPageChange(page - 1)}
                disabled={!hasPrevPage || isLoading}
                aria-label="Trang trước"
              />
            }
          >
            <ChevronLeft className="size-4" />
          </TooltipTrigger>
          <TooltipContent>Trang trước</TooltipContent>
        </Tooltip>

        <div className="hidden items-center gap-1 sm:flex">
          {pageNumbers.map((item, idx) =>
            item === "ellipsis" ? (
              <span
                key={`ellipsis-${idx}`}
                className="px-2 text-sm text-muted-foreground select-none"
              >
                …
              </span>
            ) : (
              <Button
                key={item}
                type="button"
                variant={item === page ? "default" : "outline"}
                size="icon"
                className="size-8 text-xs tabular-nums"
                onClick={() => onPageChange(item)}
                disabled={isLoading}
                aria-current={item === page ? "page" : undefined}
              >
                {item}
              </Button>
            ),
          )}
        </div>

        <span className="px-2 text-xs text-muted-foreground sm:hidden tabular-nums">
          {page} / {totalPages}
        </span>

        <Tooltip>
          <TooltipTrigger
            render={
              <Button
                type="button"
                variant="outline"
                size="icon"
                className="size-8"
                onClick={() => onPageChange(page + 1)}
                disabled={!hasNextPage || isLoading}
                aria-label="Trang sau"
              />
            }
          >
            <ChevronRight className="size-4" />
          </TooltipTrigger>
          <TooltipContent>Trang sau</TooltipContent>
        </Tooltip>

        <Tooltip>
          <TooltipTrigger
            render={
              <Button
                type="button"
                variant="outline"
                size="icon"
                className="size-8"
                onClick={() => onPageChange(totalPages)}
                disabled={!hasNextPage || isLoading}
                aria-label="Trang cuối"
              />
            }
          >
            <ChevronsRight className="size-4" />
          </TooltipTrigger>
          <TooltipContent>Trang cuối</TooltipContent>
        </Tooltip>
      </div>
    </div>
  );
}
