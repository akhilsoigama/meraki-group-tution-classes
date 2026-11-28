import React, { useState, useMemo } from "react";
import { InfoCircleIcon } from "@heroui/shared-icons";
import { toast } from "sonner";
import { useQueriesQuery, useResolveQueryMutation } from "./queries.queries";
import { AdminQueryFilterStatus } from "./queries.types";
import { AdminQueriesFilterBar, AdminQueriesDataView } from "./components";

export default function StudentQueriesPage() {
  const { data: dbQueries = [], isLoading } = useQueriesQuery();
  const resolveMutation = useResolveQueryMutation();

  const [filter, setFilter] = useState<AdminQueryFilterStatus>("ALL");

  const pendingCount = useMemo(
    () => dbQueries.filter((q) => q.status === "PENDING").length,
    [dbQueries]
  );

  const filteredQueries = useMemo(() => {
    if (filter === "ALL") return dbQueries;
    return dbQueries.filter((q) => q.status === filter);
  }, [dbQueries, filter]);

  const handleResolve = (queryId: number | string, reply: string) => {
    resolveMutation.mutate(
      { queryId: Number(queryId), reply },
      {
        onSuccess: () => {
          toast.success("Resolution reply sent to student!");
        },
      }
    );
  };

  return (
    <div className="space-y-6">
      {/* Header & Filter Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-200/80 dark:border-zinc-800">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-meraki-teal/10 dark:bg-teal-950/60 text-meraki-teal dark:text-teal-400 flex items-center justify-center shrink-0 shadow-2xs">
            <InfoCircleIcon fill="currentColor" width={20} height={20} />
          </div>
          <div>
            <h1 className="text-lg sm:text-2xl font-extrabold text-meraki-deep-teal dark:text-white tracking-tight font-heading">
              Student Query Resolution System (R.S.)
            </h1>
            <p className="text-xs sm:text-sm text-meraki-muted dark:text-zinc-400 mt-0.5">
              Resolve academic doubts, worksheet queries, and syllabus questions submitted by students.
            </p>
          </div>
        </div>

        <AdminQueriesFilterBar
          filter={filter}
          onFilterChange={setFilter}
          pendingCount={pendingCount}
          totalCount={dbQueries.length}
        />
      </div>

      {/* Doubts Data View */}
      <AdminQueriesDataView
        queries={filteredQueries}
        isLoading={isLoading}
        isResolving={resolveMutation.isPending}
        onResolve={handleResolve}
      />
    </div>
  );
}
