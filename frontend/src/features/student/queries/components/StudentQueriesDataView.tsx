import React, { useState, useMemo } from "react";
import { Card, CardBody, Skeleton, Button } from "@heroui/react";
import {
  HeroRefreshIcon as RotateCcw,
  HeroHelpCircleIcon as HelpCircle,
} from "../../../../components/common/HeroIcons";
import { CommonPagination, usePagination } from "../../../../components/common";
import { DoubtSubjectFilter, parseDoubtQuestion } from "../../../../utils/doubtParser";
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
  const [subjectFilter, setSubjectFilter] = useState<DoubtSubjectFilter>("ALL");
  const [searchQuery, setSearchQuery] = useState("");

  const pendingCount = useMemo(
    () => doubts.filter((d) => d.status === "PENDING").length,
    [doubts]
  );
  const resolvedCount = useMemo(
    () => doubts.filter((d) => d.status === "RESOLVED").length,
    [doubts]
  );

  const hasActiveFilters = filter !== "ALL" || subjectFilter !== "ALL" || searchQuery.trim().length > 0;

  const filteredDoubts = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return doubts.filter((d) => {
      if (filter !== "ALL" && d.status !== filter) return false;
      if (subjectFilter !== "ALL" && d.subject.toLowerCase() !== subjectFilter.toLowerCase()) {
        return false;
      }
      if (query) {
        const parsed = parseDoubtQuestion(d.question, d.chapter);
        const haystack = [
          d.subject,
          parsed.chapter,
          parsed.pageRef,
          parsed.cleanQuestion,
          d.reply || d.resolution?.answer || "",
        ]
          .join(" ")
          .toLowerCase();
        if (!haystack.includes(query)) return false;
      }
      return true;
    });
  }, [doubts, filter, subjectFilter, searchQuery]);

  const {
    page,
    setPage,
    totalPages,
    pageSize,
    totalItems,
    paginatedItems,
  } = usePagination(filteredDoubts, 6, `${filter}|${subjectFilter}|${searchQuery}`);

  const resetFilters = () => {
    setFilter("ALL");
    setSubjectFilter("ALL");
    setSearchQuery("");
  };

  return (
    <div className="space-y-4">
      <StudentQueriesFilterBar
        filter={filter}
        onFilterChange={setFilter}
        subjectFilter={subjectFilter}
        onSubjectChange={setSubjectFilter}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        totalCount={doubts.length}
        pendingCount={pendingCount}
        resolvedCount={resolvedCount}
      />

      {isLoading ? (
        <div className="space-y-3.5">
          {[1, 2, 3].map((i) => (
            <Card
              key={i}
              shadow="sm"
              radius="lg"
              className="p-5 bg-meraki-surface dark:bg-zinc-900 border-none"
            >
              <div className="space-y-3">
                <div className="flex justify-between">
                  <Skeleton className="h-5 w-36 rounded-full" />
                  <Skeleton className="h-5 w-24 rounded-full" />
                </div>
                <Skeleton className="h-14 w-full rounded-xl" />
                <Skeleton className="h-3 w-28 rounded" />
              </div>
            </Card>
          ))}
        </div>
      ) : filteredDoubts.length === 0 ? (
        <Card
          shadow="sm"
          radius="lg"
          className="bg-meraki-surface dark:bg-zinc-900 border-none p-8 text-center"
        >
          <CardBody className="flex flex-col items-center justify-center space-y-3">
            <div className="w-12 h-12 rounded-2xl bg-meraki-teal/10 dark:bg-teal-950/60 text-meraki-teal flex items-center justify-center">
              <HelpCircle className="w-6 h-6" />
            </div>
            <div className="space-y-1">
              <h3 className="text-sm font-bold text-meraki-deep-teal dark:text-white font-heading">
                {hasActiveFilters ? "No matching doubts found" : "No doubts asked yet"}
              </h3>
              <p className="text-xs text-meraki-muted dark:text-zinc-400 max-w-sm">
                {hasActiveFilters
                  ? "Try clearing your search or switching the subject/status filter."
                  : "Stuck on a lecture or worksheet problem? Submit your first question using the form."}
              </p>
            </div>
            {hasActiveFilters && (
              <Button
                size="sm"
                variant="flat"
                startContent={<RotateCcw className="w-3.5 h-3.5" />}
                onPress={resetFilters}
                className="bg-meraki-teal/10 text-meraki-teal font-bold rounded-xl text-xs cursor-pointer font-heading"
              >
                Reset Filters
              </Button>
            )}
          </CardBody>
        </Card>
      ) : (
        <>
          <div className="space-y-3.5">
            {paginatedItems.map((doubt) => (
              <StudentQueryCard key={doubt.id} doubt={doubt} />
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
        </>
      )}
    </div>
  );
};
