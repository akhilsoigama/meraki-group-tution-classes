import React from "react";
import { QueryFilterStatus } from "../queries.types";

interface StudentQueriesFilterBarProps {
  filter: QueryFilterStatus;
  onFilterChange: (filter: QueryFilterStatus) => void;
  totalCount: number;
  pendingCount: number;
  resolvedCount: number;
}

export const StudentQueriesFilterBar: React.FC<StudentQueriesFilterBarProps> = ({
  filter,
  onFilterChange,
  totalCount,
  pendingCount,
  resolvedCount,
}) => {
  const tabs: { key: QueryFilterStatus; label: string; count: number }[] = [
    { key: "ALL", label: "All Doubts", count: totalCount },
    { key: "PENDING", label: "Under Review", count: pendingCount },
    { key: "RESOLVED", label: "Answered", count: resolvedCount },
  ];

  return (
    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-1">
      <h2 className="text-sm font-bold text-meraki-deep-teal dark:text-white font-heading">
        Your Questions & Faculty Answers
      </h2>

      <div className="flex items-center gap-1.5 bg-meraki-bg dark:bg-zinc-800/60 p-1 rounded-xl border border-meraki-border dark:border-zinc-800">
        {tabs.map((tab) => {
          const isActive = filter === tab.key;
          return (
            <button
              key={tab.key}
              type="button"
              onClick={() => onFilterChange(tab.key)}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 ${
                isActive
                  ? "bg-meraki-teal text-white shadow-xs"
                  : "text-meraki-muted dark:text-zinc-400 hover:text-meraki-text dark:hover:text-white hover:bg-white/60 dark:hover:bg-zinc-700/50"
              }`}
            >
              <span>{tab.label}</span>
              <span
                className={`text-[10px] px-1.5 py-0.2 rounded-full font-mono ${
                  isActive
                    ? "bg-white/20 text-white"
                    : "bg-meraki-border/50 dark:bg-zinc-700 text-meraki-muted dark:text-zinc-400"
                }`}
              >
                {tab.count}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
};
