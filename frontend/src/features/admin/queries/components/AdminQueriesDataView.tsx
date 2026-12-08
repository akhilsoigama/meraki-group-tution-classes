import React from "react";
import { Card, CardBody, Skeleton, Button } from "@heroui/react";
import {
  HeroRefreshIcon as RotateCcw,
  HeroHelpCircleIcon as HelpCircle,
} from "../../../../components/common/HeroIcons";
import { CommonPagination, usePagination } from "../../../../components/common";
import { AdminQueryItem } from "../queries.types";
import { AdminQueryCard } from "./AdminQueryCard";

interface AdminQueriesDataViewProps {
  queries: AdminQueryItem[];
  isLoading: boolean;
  isResolving: boolean;
  hasActiveFilters?: boolean;
  resetKey?: string;
  onClearFilters?: () => void;
  onResolve: (
    queryId: number | string,
    reply?: string,
    replyAttachmentUrl?: string
  ) => Promise<void>;
}

export const AdminQueriesDataView: React.FC<AdminQueriesDataViewProps> = ({
  queries,
  isLoading,
  isResolving,
  hasActiveFilters = false,
  resetKey,
  onClearFilters,
  onResolve,
}) => {
  const {
    page,
    setPage,
    totalPages,
    pageSize,
    totalItems,
    paginatedItems,
  } = usePagination(queries, 6, resetKey);

  if (isLoading) {
    return (
      <div className="space-y-4">
        {[1, 2, 3].map((i) => (
          <Card
            key={i}
            shadow="sm"
            radius="lg"
            className="p-5 bg-meraki-surface dark:bg-zinc-900 border-none"
          >
            <div className="space-y-3">
              <div className="flex justify-between">
                <Skeleton className="h-5 w-40 rounded-full" />
                <Skeleton className="h-5 w-24 rounded-full" />
              </div>
              <Skeleton className="h-10 w-56 rounded-xl" />
              <Skeleton className="h-16 w-full rounded-xl" />
            </div>
          </Card>
        ))}
      </div>
    );
  }

  if (queries.length === 0) {
    return (
      <Card
        shadow="sm"
        radius="lg"
        className="p-8 text-center border-none bg-meraki-surface dark:bg-zinc-900"
      >
        <CardBody className="flex flex-col items-center justify-center space-y-3">
          <div className="w-12 h-12 rounded-2xl bg-meraki-teal/10 dark:bg-teal-950/60 text-meraki-teal flex items-center justify-center">
            <HelpCircle className="w-6 h-6" />
          </div>
          <div className="space-y-1">
            <p className="text-sm font-bold text-meraki-deep-teal dark:text-white font-heading">
              {hasActiveFilters ? "No matching doubts found" : "All caught up!"}
            </p>
            <p className="text-xs text-meraki-muted dark:text-zinc-400">
              {hasActiveFilters
                ? "Try clearing your search or switching subject/status filters."
                : "No student doubts have been submitted yet."}
            </p>
          </div>
          {hasActiveFilters && onClearFilters && (
            <Button
              size="sm"
              variant="flat"
              startContent={<RotateCcw className="w-3.5 h-3.5" />}
              onPress={onClearFilters}
              className="bg-meraki-teal/10 text-meraki-teal font-bold rounded-xl text-xs cursor-pointer font-heading"
            >
              Reset Filters
            </Button>
          )}
        </CardBody>
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      <div className="space-y-4">
        {paginatedItems.map((query) => (
          <AdminQueryCard
            key={query.id}
            query={query}
            isResolving={isResolving}
            onResolve={onResolve}
          />
        ))}
      </div>

      <CommonPagination
        page={page}
        totalPages={totalPages}
        totalItems={totalItems}
        pageSize={pageSize}
        itemLabel="doubts"
        onPageChange={setPage}
      />
    </div>
  );
};
