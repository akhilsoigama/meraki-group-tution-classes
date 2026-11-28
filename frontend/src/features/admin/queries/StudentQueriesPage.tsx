import React, { useState, useMemo } from "react";
import { HelpCircle } from "lucide-react";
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
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-meraki-border dark:border-zinc-800">
        <div>
          <h1 className="text-xl sm:text-2xl font-extrabold text-meraki-deep-teal dark:text-white tracking-tight flex items-center gap-2.5 font-heading">
            <div className="w-9 h-9 rounded-xl bg-meraki-teal/10 text-meraki-teal flex items-center justify-center">
              <HelpCircle className="w-5 h-5" />
            </div>
            Student Query Resolution System (R.S.)
          </h1>
          <p className="text-xs sm:text-sm text-meraki-muted dark:text-zinc-400 mt-1">
            Resolve academic doubts, worksheet queries, and syllabus questions submitted by students.
          </p>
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
