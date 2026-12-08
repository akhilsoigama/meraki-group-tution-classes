import React, { useState, useMemo, useCallback } from "react";
import { Chip } from "@heroui/react";
import { HeroHelpCircleIcon as HelpCircle } from "../../../components/common/HeroIcons";
import { DoubtSubjectFilter, parseDoubtQuestion } from "../../../utils/doubtParser";
import { useQueriesQuery, useResolveQueryMutation } from "./queries.queries";
import { AdminQueryFilterStatus } from "./queries.types";
import { AdminQueriesFilterBar, AdminQueriesDataView } from "./components";

export default function StudentQueriesPage() {
  const { data: dbQueries = [], isLoading } = useQueriesQuery();
  const resolveMutation = useResolveQueryMutation();

  const [filter, setFilter] = useState<AdminQueryFilterStatus>("ALL");
  const [subjectFilter, setSubjectFilter] = useState<DoubtSubjectFilter>("ALL");
  const [searchQuery, setSearchQuery] = useState("");

  const { pendingCount, resolvedCount } = useMemo(() => {
    const pending = dbQueries.filter((q) => q.status === "PENDING").length;
    const resolved = dbQueries.filter((q) => q.status === "RESOLVED").length;
    return { pendingCount: pending, resolvedCount: resolved };
  }, [dbQueries]);

  const hasActiveFilters = filter !== "ALL" || subjectFilter !== "ALL" || searchQuery.trim().length > 0;

  const filteredQueries = useMemo(() => {
    const queryText = searchQuery.trim().toLowerCase();
    return dbQueries.filter((q) => {
      if (filter !== "ALL" && q.status !== filter) return false;
      if (subjectFilter !== "ALL" && q.subject.toLowerCase() !== subjectFilter.toLowerCase()) {
        return false;
      }
      if (queryText) {
        const parsed = parseDoubtQuestion(q.question, q.chapter);
        const haystack = [
          q.studentName || "",
          q.rollNo || "",
          q.className || "",
          q.subject,
          parsed.chapter,
          parsed.pageRef,
          parsed.cleanQuestion,
          q.reply || "",
        ]
          .join(" ")
          .toLowerCase();
        if (!haystack.includes(queryText)) return false;
      }
      return true;
    });
  }, [dbQueries, filter, subjectFilter, searchQuery]);

  const resetFilters = useCallback(() => {
    setFilter("ALL");
    setSubjectFilter("ALL");
    setSearchQuery("");
  }, []);

  const handleResolve = useCallback(
    async (
      queryId: number | string,
      reply?: string,
      replyAttachmentUrl?: string
    ) => {
      await resolveMutation.mutateAsync({
        queryId: Number(queryId),
        reply,
        replyAttachmentUrl,
      });
    },
    [resolveMutation]
  );

  return (
    <div className="space-y-5">
      {/* Header & Summary Counts */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3.5 border-b border-slate-200/80 dark:border-zinc-800">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-meraki-teal/10 dark:bg-teal-950/60 text-meraki-teal dark:text-teal-400 flex items-center justify-center shrink-0 shadow-2xs">
            <HelpCircle className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-lg sm:text-2xl font-extrabold text-meraki-deep-teal dark:text-white tracking-tight font-heading">
              Student Doubts & Queries
            </h1>
            <p className="text-xs sm:text-sm text-meraki-muted dark:text-zinc-400 mt-0.5">
              Review student questions and reply with clear step-by-step solutions.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <Chip size="sm" variant="flat" className="bg-slate-100 dark:bg-zinc-800 text-meraki-deep-teal dark:text-zinc-200 font-bold text-xs font-mono">
            Total: {dbQueries.length}
          </Chip>
          <Chip size="sm" variant="flat" className="bg-amber-50 dark:bg-amber-950/50 text-amber-700 dark:text-amber-400 font-bold text-xs font-mono">
            Pending: {pendingCount}
          </Chip>
          <Chip size="sm" variant="flat" className="bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-400 font-bold text-xs font-mono">
            Resolved: {resolvedCount}
          </Chip>
        </div>
      </div>

      {/* Filter & Search Toolbar */}
      <AdminQueriesFilterBar
        filter={filter}
        onFilterChange={setFilter}
        subjectFilter={subjectFilter}
        onSubjectChange={setSubjectFilter}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        pendingCount={pendingCount}
        resolvedCount={resolvedCount}
        totalCount={dbQueries.length}
      />

      {/* Doubts Data View */}
      <AdminQueriesDataView
        queries={filteredQueries}
        isLoading={isLoading}
        isResolving={resolveMutation.isPending}
        hasActiveFilters={hasActiveFilters}
        resetKey={`${filter}|${subjectFilter}|${searchQuery}`}
        onClearFilters={resetFilters}
        onResolve={handleResolve}
      />
    </div>
  );
}
