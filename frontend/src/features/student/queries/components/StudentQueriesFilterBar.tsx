import React from "react";
import { DoubtFilterBar } from "../../../../components/common";
import { DoubtSubjectFilter } from "../../../../utils/doubtParser";
import { QueryFilterStatus } from "../queries.types";

interface StudentQueriesFilterBarProps {
  filter: QueryFilterStatus;
  onFilterChange: (filter: QueryFilterStatus) => void;
  subjectFilter: DoubtSubjectFilter;
  onSubjectChange: (subject: DoubtSubjectFilter) => void;
  searchQuery: string;
  onSearchChange: (value: string) => void;
  totalCount: number;
  pendingCount: number;
  resolvedCount: number;
}

export const StudentQueriesFilterBar: React.FC<StudentQueriesFilterBarProps> = ({
  filter,
  onFilterChange,
  subjectFilter,
  onSubjectChange,
  searchQuery,
  onSearchChange,
  totalCount,
  pendingCount,
  resolvedCount,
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
        all: "All",
        pending: "Pending",
        resolved: "Answered",
      }}
      searchPlaceholder="Search your doubts, chapter, or answers..."
    />
  );
};
