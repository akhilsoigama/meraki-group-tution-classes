import React, { useState } from "react";
import {
  Card,
  Input,
  Skeleton,
  Table,
  TableHeader,
  TableColumn as HeroColumn,
  TableBody,
  TableRow,
  TableCell,
} from "@heroui/react";
import {
  SearchIcon,
  CloseIcon,
  AlignHorizontallyBoldIcon,
  AlignLeftBoldIcon,
  CopyDocumentBulkIcon,
} from "@heroui/shared-icons";
import { TableColumn, ViewMode, FilterOption } from "@meraki/shared";

export interface DataViewContainerProps<T> {
  // Optional Header Toolbar
  title?: string;
  subtitle?: string;
  badge?: string | number;
  actionButton?: React.ReactNode;

  // Search Controls
  searchPlaceholder?: string;
  searchTerm?: string;
  searchQuery?: string;
  onSearchChange?: (term: string) => void;

  // Filter Pills & Custom Slots
  filters?: React.ReactNode;
  filterOptions?: FilterOption[];
  activeFilter?: string;
  onFilterChange?: (filterKey: string) => void;

  // Data / Items
  items?: T[];
  data?: T[];
  itemCountLabel?: string;
  isLoading?: boolean;

  // Views & Table Definition
  columns: TableColumn<T>[];
  renderCard: (item: T, index: number) => React.ReactNode;
  keyExtractor?: (item: T, index?: number) => string | number;
  defaultView?: ViewMode;

  // Empty State Customization
  emptyTitle?: string;
  emptyDescription?: string;
}

export default function DataViewContainer<T>({
  title,
  subtitle,
  badge,
  actionButton,
  searchPlaceholder = "Search records...",
  searchTerm,
  searchQuery,
  onSearchChange,
  filters,
  filterOptions,
  activeFilter,
  onFilterChange,
  items,
  data,
  itemCountLabel,
  isLoading = false,
  columns,
  renderCard,
  keyExtractor,
  defaultView = "card",
  emptyTitle = "No records found",
  emptyDescription = "No data matches your current search or filter criteria.",
}: DataViewContainerProps<T>) {
  const [viewMode, setViewMode] = useState<ViewMode>(defaultView);

  // Normalize data and search inputs
  const records = items ?? data ?? [];
  const currentSearch = searchTerm ?? searchQuery ?? "";
  const getKey =
    keyExtractor ??
    ((item: any, idx?: number) => item?.id ?? idx ?? Math.random().toString());

  return (
    <div className="space-y-5 animate-in fade-in duration-200">
      {/* 1. Header Toolbar (Only rendered if title or actionButton provided) */}
      {(title || actionButton) && (
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            {title && (
              <div className="flex items-center gap-2.5">
                <h1 className="text-xl sm:text-2xl font-bold text-meraki-deep-teal dark:text-white tracking-tight font-heading">
                  {title}
                </h1>
                {badge !== undefined && (
                  <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-meraki-teal/15 text-meraki-teal dark:bg-teal-950/60 dark:text-teal-300">
                    {badge}
                  </span>
                )}
              </div>
            )}
            {subtitle && (
              <p className="text-xs sm:text-sm text-meraki-muted dark:text-zinc-400 mt-1">
                {subtitle}
              </p>
            )}
          </div>

          {actionButton && <div className="shrink-0">{actionButton}</div>}
        </div>
      )}

      {/* 2. Control Bar (Search, Filter Pills, Item Count, Card vs Table Switcher) */}
      <div className="bg-meraki-surface dark:bg-zinc-900 rounded-2xl p-3 sm:p-4 shadow-xs dark:shadow-none space-y-3">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          {/* Search Box */}
          {onSearchChange ? (
            <div className="flex-1 max-w-md">
              <Input
                size="sm"
                radius="lg"
                variant="flat"
                value={currentSearch}
                onValueChange={onSearchChange}
                placeholder={searchPlaceholder}
                startContent={<SearchIcon className="w-4 h-4 text-meraki-muted shrink-0" />}
                endContent={
                  currentSearch ? (
                    <button
                      onClick={() => onSearchChange("")}
                      className="text-meraki-muted hover:text-meraki-deep-teal p-0.5 rounded-full cursor-pointer"
                    >
                      <CloseIcon className="w-3.5 h-3.5" />
                    </button>
                  ) : null
                }
                classNames={{
                  inputWrapper:
                    "bg-slate-100/80 hover:bg-slate-200/60 dark:bg-zinc-800/80 dark:hover:bg-zinc-800 h-10 border-none",
                  input: "text-xs font-medium",
                }}
              />
            </div>
          ) : (
            <div />
          )}

          {/* Right Toolbar: Item Count Badge + View Mode Switcher */}
          <div className="flex items-center gap-3 self-end md:self-auto">
            {itemCountLabel && (
              <span className="text-xs text-meraki-muted dark:text-zinc-400 font-medium shrink-0">
                {itemCountLabel}
              </span>
            )}

            {/* View Mode Toggle Button Group */}
            <div className="flex items-center gap-1.5 bg-slate-100 dark:bg-zinc-800 p-1 rounded-xl shrink-0">
              <button
                onClick={() => setViewMode("card")}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                  viewMode === "card"
                    ? "bg-meraki-surface dark:bg-zinc-900 text-meraki-teal dark:text-teal-300 shadow-2xs font-heading"
                    : "text-meraki-muted hover:text-meraki-deep-teal dark:text-zinc-400"
                }`}
                title="Card View"
              >
                <AlignHorizontallyBoldIcon width={15} height={15} />
                <span className="hidden sm:inline">Cards</span>
              </button>
              <button
                onClick={() => setViewMode("table")}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                  viewMode === "table"
                    ? "bg-meraki-surface dark:bg-zinc-900 text-meraki-teal dark:text-teal-300 shadow-2xs font-heading"
                    : "text-meraki-muted hover:text-meraki-deep-teal dark:text-zinc-400"
                }`}
                title="Table View"
              >
                <AlignLeftBoldIcon width={15} height={15} />
                <span className="hidden sm:inline">Table</span>
              </button>
            </div>
          </div>
        </div>

        {/* Filter Pills */}
        {filterOptions && filterOptions.length > 0 && (
          <div className="pt-2 border-t border-slate-100 dark:border-zinc-800/80 flex flex-wrap items-center gap-1.5">
            {filterOptions.map((opt) => (
              <button
                key={opt.key}
                onClick={() => onFilterChange?.(opt.key)}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all font-heading cursor-pointer ${
                  activeFilter === opt.key
                    ? "bg-meraki-teal text-white shadow-xs"
                    : "bg-slate-100 dark:bg-zinc-800 text-meraki-muted dark:text-zinc-400 hover:text-meraki-deep-teal dark:hover:text-white"
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        )}

        {/* Custom Filter Slot */}
        {filters && (
          <div className="pt-2 border-t border-slate-100 dark:border-zinc-800/80">
            {filters}
          </div>
        )}
      </div>

      {/* 3. Main Data Content (Loading / Empty / Cards / Table) */}
      {isLoading ? (
        // Loading Skeletons
        viewMode === "card" ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <Card
                key={i}
                className="p-4 rounded-2xl border-none shadow-xs dark:shadow-none bg-meraki-surface dark:bg-zinc-900"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <Skeleton className="h-5 w-20 rounded-lg" />
                    <Skeleton className="h-4 w-12 rounded-lg" />
                  </div>
                  <Skeleton className="h-6 w-3/4 rounded-lg" />
                  <Skeleton className="h-4 w-1/2 rounded-lg" />
                  <div className="pt-3 border-t border-slate-100 dark:border-zinc-800 flex gap-2">
                    <Skeleton className="h-9 w-full rounded-xl" />
                  </div>
                </div>
              </Card>
            ))}
          </div>
        ) : (
          <div className="bg-meraki-surface dark:bg-zinc-900 rounded-2xl p-4 shadow-xs space-y-3">
            {[1, 2, 3, 4, 5].map((i) => (
              <Skeleton key={i} className="h-11 w-full rounded-xl" />
            ))}
          </div>
        )
      ) : records.length === 0 ? (
        // Empty State
        <div className="bg-meraki-surface dark:bg-zinc-900 rounded-2xl p-10 text-center shadow-xs dark:shadow-none">
          <div className="w-12 h-12 rounded-2xl bg-slate-100 dark:bg-zinc-800 flex items-center justify-center mx-auto text-meraki-muted mb-3">
            <CopyDocumentBulkIcon width={24} height={24} />
          </div>
          <h3 className="text-base font-bold text-meraki-deep-teal dark:text-white font-heading">
            {emptyTitle}
          </h3>
          <p className="text-xs text-meraki-muted dark:text-zinc-400 max-w-sm mx-auto mt-1">
            {emptyDescription}
          </p>
        </div>
      ) : viewMode === "card" ? (
        // Responsive Card Grid
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {records.map((item, idx) => (
            <React.Fragment key={getKey(item, idx)}>
              {renderCard(item, idx)}
            </React.Fragment>
          ))}
        </div>
      ) : (
        // Clean Responsive Table View
        <div className="bg-meraki-surface dark:bg-zinc-900 rounded-2xl overflow-hidden shadow-xs dark:shadow-none border-none">
          <div className="overflow-x-auto">
            <Table
              aria-label={title || "Data Table"}
              removeWrapper
              className="min-w-full text-xs"
              classNames={{
                th: "bg-slate-50 dark:bg-zinc-800/60 text-meraki-muted dark:text-zinc-400 font-bold uppercase tracking-wider text-[11px] py-3.5 px-4 border-b border-slate-100 dark:border-zinc-800",
                td: "py-3.5 px-4 border-b border-slate-100 dark:border-zinc-800/60 text-meraki-deep-teal dark:text-zinc-200 font-medium",
                tr: "hover:bg-slate-50/70 dark:hover:bg-zinc-800/40 transition-colors",
              }}
            >
              <TableHeader>
                {columns.map((col) => {
                  const heroAlign: "start" | "center" | "end" =
                    col.align === "center"
                      ? "center"
                      : col.align === "right"
                      ? "end"
                      : "start";
                  return (
                    <HeroColumn
                      key={col.key}
                      align={heroAlign}
                      className={
                        col.align === "center"
                          ? "text-center"
                          : col.align === "right"
                          ? "text-right"
                          : "text-left"
                      }
                    >
                      {col.label}
                    </HeroColumn>
                  );
                })}
              </TableHeader>
              <TableBody>
                {records.map((item, idx) => (
                  <TableRow key={getKey(item, idx)}>
                    {columns.map((col) => (
                      <TableCell
                        key={col.key}
                        className={
                          col.align === "center"
                            ? "text-center"
                            : col.align === "right"
                            ? "text-right"
                            : "text-left"
                        }
                      >
                        {col.render
                          ? col.render(item)
                          : String((item as any)[col.key] || "—")}
                      </TableCell>
                    ))}
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </div>
      )}
    </div>
  );
}
