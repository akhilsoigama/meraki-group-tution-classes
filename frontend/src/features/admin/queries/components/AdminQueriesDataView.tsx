import React from "react";
import { Card, Skeleton } from "@heroui/react";
import { InfoCircleIcon } from "@heroui/shared-icons";
import { AdminQueryItem } from "../queries.types";
import { AdminQueryCard } from "./AdminQueryCard";

interface AdminQueriesDataViewProps {
  queries: AdminQueryItem[];
  isLoading: boolean;
  isResolving: boolean;
  onResolve: (queryId: number | string, reply: string) => void;
}

export const AdminQueriesDataView: React.FC<AdminQueriesDataViewProps> = ({
  queries,
  isLoading,
  isResolving,
  onResolve,
}) => {
  if (isLoading) {
    return (
      <div className="space-y-4">
        {[1, 2, 3].map((i) => (
          <Card
            key={i}
            className="p-6 bg-meraki-surface dark:bg-zinc-900 rounded-2xl border border-meraki-border"
          >
            <Skeleton className="rounded-xl h-24" />
          </Card>
        ))}
      </div>
    );
  }

  if (queries.length === 0) {
    return (
      <div className="p-12 text-center border border-dashed border-meraki-border dark:border-zinc-800 rounded-2xl bg-meraki-surface dark:bg-zinc-900">
        <InfoCircleIcon fill="currentColor" className="w-8 h-8 text-meraki-muted mx-auto mb-2" />
        <p className="text-sm font-bold text-meraki-text dark:text-zinc-300 font-heading">
          No doubts found
        </p>
        <p className="text-xs text-meraki-muted dark:text-zinc-500 mt-1">
          There are no queries matching this filter.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {queries.map((query) => (
        <AdminQueryCard
          key={query.id}
          query={query}
          isResolving={isResolving}
          onResolve={onResolve}
        />
      ))}
    </div>
  );
};
