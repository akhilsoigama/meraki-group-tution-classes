import React, { useState, useMemo } from "react";
import { Card, CardBody } from "@heroui/react";
import { InfoCircleIcon } from "@heroui/shared-icons";
import { StudentQueryItem, QueryFilterStatus } from "../queries.types";
import { StudentQueryCard } from "./StudentQueryCard";
import { StudentQueriesFilterBar } from "./StudentQueriesFilterBar";

interface StudentQueriesDataViewProps {
  doubts: StudentQueryItem[];
  isLoading: boolean;
}

export const StudentQueriesDataView: React.FC<StudentQueriesDataViewProps> = ({
  doubts,
  isLoading,
}) => {
  const [filter, setFilter] = useState<QueryFilterStatus>("ALL");

  const pendingCount = useMemo(
    () => doubts.filter((d) => d.status === "PENDING").length,
    [doubts]
  );
  const resolvedCount = useMemo(
    () => doubts.filter((d) => d.status === "RESOLVED").length,
    [doubts]
  );

  const filteredDoubts = useMemo(() => {
    if (filter === "ALL") return doubts;
    return doubts.filter((d) => d.status === filter);
  }, [doubts, filter]);

  return (
    <div className="space-y-4">
      {/* Filter tabs & counts */}
      <StudentQueriesFilterBar
        filter={filter}
        onFilterChange={setFilter}
        totalCount={doubts.length}
        pendingCount={pendingCount}
        resolvedCount={resolvedCount}
      />

      {/* Skeletons on loading */}
      {isLoading ? (
        <div className="space-y-4">
          {[1, 2].map((i) => (
            <Card
              key={i}
              className="p-5 bg-meraki-surface dark:bg-zinc-900 rounded-2xl border border-meraki-border"
            >
              <div className="animate-pulse space-y-3">
                <div className="h-4 bg-slate-200 dark:bg-zinc-800 rounded w-1/3" />
                <div className="h-12 bg-slate-100 dark:bg-zinc-800/60 rounded" />
              </div>
            </Card>
          ))}
        </div>
      ) : filteredDoubts.length === 0 ? (
        /* Empty State */
        <Card className="bg-meraki-surface dark:bg-zinc-900 rounded-2xl border border-meraki-border border-dashed p-8 text-center">
          <CardBody className="flex flex-col items-center justify-center space-y-2.5">
            <div className="w-12 h-12 rounded-2xl bg-meraki-teal/10 text-meraki-teal flex items-center justify-center">
              <InfoCircleIcon fill="currentColor" className="w-6 h-6" />
            </div>
            <h3 className="text-sm font-bold text-meraki-deep-teal dark:text-white font-heading">
              {filter === "ALL" ? "No Questions Yet" : `No ${filter === "RESOLVED" ? "Answered" : "Under Review"} Doubts`}
            </h3>
            <p className="text-xs text-meraki-muted dark:text-zinc-400 max-w-sm">
              {filter === "ALL"
                ? "Have a doubt from today's lecture or worksheet? Use the form on the left to ask your teachers!"
                : "There are currently no tickets matching this status filter."}
            </p>
          </CardBody>
        </Card>
      ) : (
        /* Render doubt cards */
        <div className="space-y-4">
          {filteredDoubts.map((doubt) => (
            <StudentQueryCard key={doubt.id} doubt={doubt} />
          ))}
        </div>
      )}
    </div>
  );
};
