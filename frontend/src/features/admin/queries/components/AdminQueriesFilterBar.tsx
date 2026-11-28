import React from "react";
import { AdminQueryFilterStatus } from "../queries.types";

interface AdminQueriesFilterBarProps {
  filter: AdminQueryFilterStatus;
  onFilterChange: (f: AdminQueryFilterStatus) => void;
  pendingCount: number;
  totalCount: number;
}

export const AdminQueriesFilterBar: React.FC<AdminQueriesFilterBarProps> = ({
  filter,
  onFilterChange,
  pendingCount,
  totalCount,
}) => {
  const tabs: { key: AdminQueryFilterStatus; label: string }[] = [
    { key: "ALL", label: `All Doubts (${totalCount})` },
    { key: "PENDING", label: `Unanswered (${pendingCount})` },
    { key: "RESOLVED", label: "Resolved" },
  ];

  return (
    <div className="flex gap-2 flex-wrap">
      {tabs.map((tab) => (
        <button
          key={tab.key}
          type="button"
          onClick={() => onFilterChange(tab.key)}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
            filter === tab.key
              ? "bg-meraki-teal text-white shadow-xs"
              : "bg-meraki-surface dark:bg-zinc-900 text-meraki-muted dark:text-zinc-400 hover:bg-slate-100 dark:hover:bg-zinc-800 border border-meraki-border"
          }`}
        >
          {tab.label}
        </button>
      ))}
    </div>
  );
};
