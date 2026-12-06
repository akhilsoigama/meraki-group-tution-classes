import React, { useState, useEffect, useMemo } from "react";
import { Card, CardBody, Pagination } from "@heroui/react";

export function usePagination<T>(
  items: T[],
  pageSize: number = 6,
  resetKey?: string | number
) {
  const [page, setPage] = useState(1);
  const totalPages = Math.max(1, Math.ceil(items.length / pageSize));

  useEffect(() => {
    setPage(1);
  }, [resetKey]);

  const safePage = Math.min(page, totalPages);

  const paginatedItems = useMemo(() => {
    const start = (safePage - 1) * pageSize;
    return items.slice(start, start + pageSize);
  }, [items, safePage, pageSize]);

  return {
    page: safePage,
    setPage,
    totalPages,
    pageSize,
    totalItems: items.length,
    paginatedItems,
  };
}

interface CommonPaginationProps {
  page: number;
  totalPages: number;
  totalItems: number;
  pageSize: number;
  itemLabel?: string;
  onPageChange: (page: number) => void;
  alwaysShow?: boolean;
}

/**
 * Shared borderless HeroUI pagination bar with range summary.
 */
export const CommonPagination: React.FC<CommonPaginationProps> = ({
  page,
  totalPages,
  totalItems,
  pageSize,
  itemLabel = "items",
  onPageChange,
  alwaysShow = false,
}) => {
  if (totalItems === 0 || (!alwaysShow && (totalItems <= pageSize || totalPages <= 1))) return null;

  const startItem = (page - 1) * pageSize + 1;
  const endItem = Math.min(page * pageSize, totalItems);

  const handleChange = (nextPage: number) => {
    onPageChange(nextPage);
    if (typeof window !== "undefined") {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  return (
    <Card shadow="sm" radius="lg" className="bg-meraki-surface dark:bg-zinc-900 border-none">
      <CardBody className="px-4 py-3 flex flex-col sm:flex-row items-center justify-between gap-3">
        <p className="text-xs text-meraki-muted dark:text-zinc-400 font-mono">
          Showing <span className="font-bold text-meraki-deep-teal dark:text-zinc-200">{startItem}-{endItem}</span> of{" "}
          <span className="font-bold text-meraki-deep-teal dark:text-zinc-200">{totalItems}</span> {itemLabel}
        </p>

        <Pagination
          showControls
          isCompact
          size="sm"
          radius="lg"
          total={totalPages}
          page={page}
          onChange={handleChange}
          classNames={{
            wrapper: "gap-1",
            item: "bg-slate-100 dark:bg-zinc-800 text-meraki-deep-teal dark:text-zinc-200 font-mono text-xs border-none shadow-none cursor-pointer",
            cursor: "bg-meraki-teal text-white font-bold shadow-xs",
            prev: "bg-slate-100 dark:bg-zinc-800 text-meraki-deep-teal dark:text-zinc-200 cursor-pointer",
            next: "bg-slate-100 dark:bg-zinc-800 text-meraki-deep-teal dark:text-zinc-200 cursor-pointer",
          }}
        />
      </CardBody>
    </Card>
  );
};
