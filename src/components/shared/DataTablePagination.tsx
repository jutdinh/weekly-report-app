import { useTranslation } from "react-i18next";
import {
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
} from "lucide-react";
import { PAGINATION } from "@/constants";
import type { PaginationMeta } from "@/types";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface DataTablePaginationProps {
  pagination: PaginationMeta;
  itemLabel?: string;
  onPageChange: (page: number) => void;
  onPageSizeChange: (limit: number) => void;
  pageSizeOptions?: readonly number[];
  disabled?: boolean;
}

export function DataTablePagination({
  pagination,
  itemLabel = "",
  onPageChange,
  onPageSizeChange,
  pageSizeOptions = PAGINATION.PAGE_SIZE_OPTIONS,
  disabled = false,
}: DataTablePaginationProps) {
  const { t } = useTranslation("common");
  const { page, limit, total, totalPages, hasPrevPage, hasNextPage } =
    pagination;

  if (total === 0) return null;

  const from = (page - 1) * limit + 1;
  const to = Math.min(page * limit, total);

  return (
    <div className="flex flex-col items-center justify-between gap-3 pt-2 sm:flex-row">
      <p className="text-xs text-muted-foreground">
        {t("pagination.showing", { from, to, total, itemLabel }).trim()}
      </p>

      <div className="flex flex-wrap items-center gap-4">
        <div className="flex items-center gap-2">
          <span className="text-xs text-muted-foreground">
            {t("pagination.perPage")}
          </span>
          <Select
            value={String(limit)}
            onValueChange={(val) => {
              if (val) onPageSizeChange(Number(val));
            }}
            disabled={disabled}
          >
            <SelectTrigger className="h-8 w-[72px]">
              <SelectValue>{limit}</SelectValue>
            </SelectTrigger>
            <SelectContent>
              {pageSizeOptions.map((size) => (
                <SelectItem key={size} value={String(size)}>
                  {size}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="text-xs font-medium text-muted-foreground">
          {t("pagination.pageOf", { page, totalPages: Math.max(1, totalPages) })}
        </div>

        <div className="flex items-center gap-1">
          <Button
            type="button"
            variant="outline"
            size="icon"
            className="size-8"
            onClick={() => onPageChange(1)}
            disabled={disabled || !hasPrevPage}
            aria-label={t("pagination.firstPage")}
          >
            <ChevronsLeft className="size-4" />
          </Button>
          <Button
            type="button"
            variant="outline"
            size="icon"
            className="size-8"
            onClick={() => onPageChange(page - 1)}
            disabled={disabled || !hasPrevPage}
            aria-label={t("pagination.prevPage")}
          >
            <ChevronLeft className="size-4" />
          </Button>
          <Button
            type="button"
            variant="outline"
            size="icon"
            className="size-8"
            onClick={() => onPageChange(page + 1)}
            disabled={disabled || !hasNextPage}
            aria-label={t("pagination.nextPage")}
          >
            <ChevronRight className="size-4" />
          </Button>
          <Button
            type="button"
            variant="outline"
            size="icon"
            className="size-8"
            onClick={() => onPageChange(totalPages)}
            disabled={disabled || !hasNextPage}
            aria-label={t("pagination.lastPage")}
          >
            <ChevronsRight className="size-4" />
          </Button>
        </div>
      </div>
    </div>
  );
}
