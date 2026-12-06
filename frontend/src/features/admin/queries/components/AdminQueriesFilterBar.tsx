import React from "react";
import { DoubtFilterBar } from "../../../../components/common";
import { DoubtSubjectFilter } from "../../../../utils/doubtParser";
import { AdminQueryFilterStatus } from "../queries.types";

interface AdminQueriesFilterBarProps {
  filter: AdminQueryFilterStatus;
  onFilterChange: (f: AdminQueryFilterStatus) => void;
  subjectFilter: DoubtSubjectFilter;
  onSubjectChange: (s: DoubtSubjectFilter) => void;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  pendingCount: number;
  resolvedCount: number;
  totalCount: number;
}

export const AdminQueriesFilterBar: React.FC<AdminQueriesFilterBarProps> = ({
  filter,
  onFilterChange,
  subjectFilter,
  onSubjectChange,
  searchQuery,
  onSearchChange,
  pendingCount,
  resolvedCount,
  totalCount,
}) => {
  return (
    <DoubtFilterBar
      statusFilter={filter}
      onStatusChange={onFilterChange}
      subjectFilter={subjectFilter}
      onSubjectChange={onSubjectChange}
      searchQuery={searchQuery}
      onSearchChange={onSearchChange}
      counts={{
        total: totalCount,
        pending: pendingCount,
        resolved: resolvedCount,
      }}
      labels={{
        all: "All Doubts",
        pending: "Unanswered",
        resolved: "Resolved",
      }}
      searchPlaceholder="Search by student, roll no, chapter, or doubt..."
    />
  );
};
