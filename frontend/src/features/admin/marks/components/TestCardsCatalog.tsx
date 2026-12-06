import React, { useState, useMemo, useEffect } from "react";
import { Card, Button, Skeleton } from "@heroui/react";
import {
  Activity,
  Plus,
  CalendarBoldIcon,
  AddNoteBulkIcon,
  SearchIcon,
  SuccessIcon,
  ClockCircleLinearIcon,
  EditIcon,
  DeleteIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
} from "@heroui/shared-icons";
import { CommonInput, CommonSelect } from "../../../../components/common";
import {
  TestItem,
  SUBJECT_OPTIONS,
  formatDateDMY,
  formatMonthName,
} from "../marks.types";

export interface TestCardsCatalogProps {
  tests: TestItem[];
  loading: boolean;
  testType: "CT" | "GT";
  title: string;
  subtitle: string;
  onSelectTest: (testId: number) => void;
  onRefresh?: () => void;
  onCreateNew: () => void;
  onEditTest: (test: TestItem) => void;
  onDeleteTest: (testId: number, testName: string) => void;
}

export const TestCardsCatalog: React.FC<TestCardsCatalogProps> = ({
  tests,
  loading,
  testType,
  title,
  subtitle,
  onSelectTest,
  onRefresh,
  onCreateNew,
  onEditTest,
  onDeleteTest,
}) => {
  const [selectedMonth, setSelectedMonth] = useState<string>("ALL");
  const [selectedSubject, setSelectedSubject] = useState<string>("ALL");
  const [selectedBatch, setSelectedBatch] = useState<string>("all");
  const [testSearchQuery, setTestSearchQuery] = useState("");
  const [cardPage, setCardPage] = useState<number>(1);
  const CARDS_PER_PAGE = 6;

  // Extract available months from test dates
  const availableMonths = useMemo(() => {
    const set = new Set<string>();
    tests.forEach((t) => {
      if (t.testDate && t.testDate.length >= 7) {
        set.add(t.testDate.slice(0, 7));
      }
    });
    return Array.from(set).sort((a, b) => b.localeCompare(a));
  }, [tests]);

  const getMonthCount = (ym: string) => {
    return tests.filter((t) => t.testDate.startsWith(ym)).length;
  };

  // Filter tests by Month, Subject, Batch and Search query
  const filteredTests = useMemo(() => {
    return tests.filter((t) => {
      if (selectedMonth !== "ALL" && !t.testDate.startsWith(selectedMonth)) return false;
      if (selectedSubject !== "ALL" && t.subject !== selectedSubject) return false;
      if (selectedBatch !== "all" && !t.batch.toLowerCase().includes(selectedBatch.toLowerCase())) return false;
      if (testSearchQuery.trim()) {
        const q = testSearchQuery.toLowerCase();
        const matchName = t.testName.toLowerCase().includes(q);
        const matchSub = t.subject.toLowerCase().includes(q);
        const matchBatch = t.batch.toLowerCase().includes(q);
        const matchDate = formatDateDMY(t.testDate).includes(q);
        if (!matchName && !matchSub && !matchBatch && !matchDate) return false;
      }
      return true;
    });
  }, [tests, selectedMonth, selectedSubject, selectedBatch, testSearchQuery]);

  // Reset pagination on filter change
  useEffect(() => {
    setCardPage(1);
  }, [selectedMonth, selectedSubject, selectedBatch, testSearchQuery]);

  const totalPages = Math.ceil(filteredTests.length / CARDS_PER_PAGE) || 1;
  const paginatedTests = useMemo(() => {
    const start = (cardPage - 1) * CARDS_PER_PAGE;
    return filteredTests.slice(start, start + CARDS_PER_PAGE);
  }, [filteredTests, cardPage]);

  return (
    <div className="space-y-6">
      {/* 1. Header & Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-200/80 dark:border-zinc-800">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-meraki-teal/10 dark:bg-teal-950/60 text-meraki-teal dark:text-teal-400 flex items-center justify-center shrink-0 shadow-2xs">
            <Activity fill="currentColor" width={20} height={20} />
          </div>
          <div>
            <h1 className="text-lg sm:text-2xl font-extrabold text-meraki-deep-teal dark:text-white tracking-tight font-heading">
              {title}
            </h1>
            <p className="text-xs sm:text-sm text-meraki-muted dark:text-zinc-400 mt-0.5">
              {subtitle}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Button
            size="sm"
            onPress={onCreateNew}
            className="w-full sm:w-auto bg-meraki-teal hover:bg-meraki-teal-hover text-white font-semibold shadow-xs rounded-xl h-9 px-3.5 text-xs font-heading"
            startContent={<Plus fill="currentColor" width={15} height={15} />}
          >
            Schedule New Test
          </Button>
        </div>
      </div>

      {/* 2. Month Filter Tabs (Temporal Chunking) */}
      <div className="space-y-2">
        <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
          <span className="text-xs font-bold text-meraki-muted dark:text-zinc-400 font-heading shrink-0 mr-1 flex items-center gap-1.5">
            <CalendarBoldIcon className="w-3.5 h-3.5 text-meraki-teal dark:text-teal-400" /> Month:
          </span>
          <button
            type="button"
            onClick={() => setSelectedMonth("ALL")}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all flex items-center gap-1.5 ${
              selectedMonth === "ALL"
                ? "bg-meraki-teal text-white shadow-xs font-bold font-heading"
                : "bg-slate-100 hover:bg-slate-200 dark:bg-zinc-800 text-meraki-deep-teal dark:text-zinc-300"
            }`}
          >
            All Months
            <span
              className={`text-[10px] px-1.5 py-0.2 rounded-full font-mono ${
                selectedMonth === "ALL"
                  ? "bg-white/20 text-white"
                  : "bg-slate-200 dark:bg-zinc-700 text-meraki-muted dark:text-zinc-400"
              }`}
            >
              {tests.length}
            </span>
          </button>
          {availableMonths.map((ym) => {
            const count = getMonthCount(ym);
            return (
              <button
                key={ym}
                type="button"
                onClick={() => setSelectedMonth(ym)}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all flex items-center gap-1.5 ${
                  selectedMonth === ym
                    ? "bg-meraki-teal text-white shadow-xs font-bold font-heading"
                    : "bg-slate-100 hover:bg-slate-200 dark:bg-zinc-800 text-meraki-deep-teal dark:text-zinc-300"
                }`}
              >
                {formatMonthName(ym)}
                <span
                  className={`text-[10px] px-1.5 py-0.2 rounded-full font-mono ${
                    selectedMonth === ym
                      ? "bg-white/20 text-white"
                      : "bg-slate-200 dark:bg-zinc-700 text-meraki-muted dark:text-zinc-400"
                  }`}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </div>

        {/* Subject Filter Pills */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none">
          <span className="text-xs font-bold text-meraki-muted dark:text-zinc-400 font-heading shrink-0 mr-1 flex items-center gap-1.5">
            <AddNoteBulkIcon className="w-3.5 h-3.5 text-meraki-teal dark:text-teal-400" /> Subject:
          </span>
          {["ALL", ...SUBJECT_OPTIONS].map((sub) => (
            <button
              key={sub}
              type="button"
              onClick={() => setSelectedSubject(sub)}
              className={`px-3 py-1 rounded-xl text-xs font-semibold whitespace-nowrap transition-all ${
                selectedSubject === sub
                  ? "bg-meraki-lavender text-white shadow-xs font-bold font-heading"
                  : "bg-slate-100 hover:bg-slate-200 dark:bg-zinc-800 text-meraki-deep-teal dark:text-zinc-300"
              }`}
            >
              {sub === "ALL" ? "All Subjects" : sub}
            </button>
          ))}
        </div>
      </div>

      {/* 3. Search & Batch Filter Bar */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-3.5 items-end bg-slate-50/70 dark:bg-zinc-800/40 p-3 rounded-2xl border border-slate-200/50 dark:border-zinc-800">
        <div className="md:col-span-8">
          <CommonInput
            placeholder="Search tests by title, subject, or DD-MM-YYYY date..."
            value={testSearchQuery}
            onValueChange={setTestSearchQuery}
            startContent={<SearchIcon className="w-4 h-4 text-meraki-muted dark:text-zinc-400 shrink-0" />}
          />
        </div>
        <div className="md:col-span-4">
          <CommonSelect
            value={selectedBatch}
            onValueChange={setSelectedBatch}
            options={[
              { value: "all", label: "All Batches" },
              { value: "Batch A", label: "Batch A (MWF)" },
              { value: "Batch B", label: "Batch B (TTS)" },
            ]}
          />
        </div>
      </div>

      {/* 4. Test Cards Grid */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {Array.from({ length: 6 }).map((_, i) => (
            <Card
              key={`card-skel-${i}`}
              className="p-5 rounded-2xl space-y-4 border border-meraki-border dark:border-zinc-800 shadow-xs dark:bg-zinc-900"
            >
              <div className="flex justify-between items-center">
                <Skeleton className="h-5 w-24 rounded-lg" />
                <Skeleton className="h-5 w-16 rounded-full" />
              </div>
              <Skeleton className="h-6 w-3/4 rounded-lg" />
              <Skeleton className="h-4 w-1/2 rounded-md" />
              <div className="pt-2 border-t border-slate-100 dark:border-zinc-800 flex justify-between items-center">
                <Skeleton className="h-4 w-20 rounded-md" />
                <Skeleton className="h-8 w-24 rounded-xl" />
              </div>
            </Card>
          ))}
        </div>
      ) : paginatedTests.length > 0 ? (
        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4.5">
            {paginatedTests.map((t) => (
              <Card
                key={t.id}
                isPressable
                onPress={() => onSelectTest(t.id)}
                className="bg-white dark:bg-zinc-900 border border-slate-200/80 dark:border-zinc-800 rounded-2xl p-4.5 shadow-xs hover:shadow-md hover:border-meraki-teal/40 dark:hover:border-zinc-700 transition-all text-left flex flex-col justify-between h-full group"
              >
                <div className="space-y-3 w-full">
                  {/* Top Row: Date & Status */}
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-xs font-bold text-meraki-deep-teal dark:text-zinc-200 bg-meraki-soft-lavender/40 dark:bg-zinc-800 px-2.5 py-1 rounded-lg flex items-center gap-1.5">
                      <CalendarBoldIcon width={13} height={13} className="text-meraki-teal dark:text-teal-400" />
                      {formatDateDMY(t.testDate)}
                    </span>
                    {t.gradedCount && t.gradedCount > 0 ? (
                      <span className="text-[10px] font-extrabold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800 flex items-center gap-1">
                        <SuccessIcon fill="currentColor" width={11} height={11} /> {t.gradedCount} Graded
                      </span>
                    ) : (
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-50 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300 border border-amber-200 dark:border-amber-800 flex items-center gap-1">
                        <ClockCircleLinearIcon width={11} height={11} /> Pending
                      </span>
                    )}
                  </div>

                  {/* Title & Subject */}
                  <div>
                    <h3 className="font-extrabold text-base text-meraki-deep-teal dark:text-white line-clamp-1 font-heading group-hover:text-meraki-teal dark:group-hover:text-teal-400 transition-colors">
                      {t.testName}
                    </h3>
                    <p className="text-xs text-meraki-muted dark:text-zinc-400 font-medium mt-1 flex items-center gap-2">
                      <span className="text-meraki-teal dark:text-teal-400 font-semibold">{t.subject}</span>
                      <span>•</span>
                      <span>{t.batch}</span>
                    </p>
                  </div>
                </div>

                {/* Bottom Row: Marks & Actions */}
                <div className="pt-4 mt-3 border-t border-slate-100 dark:border-zinc-800/80 flex items-center justify-between w-full">
                  <span className="font-heading font-extrabold text-xs text-meraki-deep-teal dark:text-zinc-300">
                    Total: {t.totalMarks} Marks
                  </span>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onEditTest(t);
                      }}
                      className="w-7 h-7 rounded-lg hover:bg-slate-100 dark:hover:bg-zinc-800 text-meraki-muted hover:text-meraki-deep-teal dark:hover:text-white flex items-center justify-center transition-colors"
                      title="Edit Test Details"
                    >
                      <EditIcon width={13} height={13} />
                    </button>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onDeleteTest(t.id, t.testName);
                      }}
                      className="w-7 h-7 rounded-lg hover:bg-rose-50 dark:hover:bg-rose-950/40 text-meraki-muted hover:text-rose-600 dark:hover:text-rose-400 flex items-center justify-center transition-colors"
                      title="Delete Test"
                    >
                      <DeleteIcon width={13} height={13} />
                    </button>
                  </div>
                </div>
              </Card>
            ))}
          </div>

          {/* Pagination Bar */}
          {totalPages > 1 && (
            <div className="flex items-center justify-between pt-2 px-1">
              <span className="text-xs text-meraki-muted dark:text-zinc-400 font-medium">
                Showing {(cardPage - 1) * CARDS_PER_PAGE + 1}–
                {Math.min(cardPage * CARDS_PER_PAGE, filteredTests.length)} of {filteredTests.length} tests
              </span>
              <div className="flex items-center gap-1.5">
                <Button
                  size="sm"
                  variant="flat"
                  isIconOnly
                  isDisabled={cardPage <= 1}
                  onPress={() => setCardPage((p) => Math.max(1, p - 1))}
                  className="w-8 h-8 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-zinc-800 dark:text-zinc-300"
                >
                  <ChevronLeftIcon width={15} height={15} />
                </Button>
                <span className="text-xs font-bold text-meraki-deep-teal dark:text-zinc-200 px-2 font-mono">
                  {cardPage} / {totalPages}
                </span>
                <Button
                  size="sm"
                  variant="flat"
                  isIconOnly
                  isDisabled={cardPage >= totalPages}
                  onPress={() => setCardPage((p) => Math.min(totalPages, p + 1))}
                  className="w-8 h-8 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-zinc-800 dark:text-zinc-300"
                >
                  <ChevronRightIcon width={15} height={15} />
                </Button>
              </div>
            </div>
          )}
        </div>
      ) : (
        <Card className="p-12 text-center rounded-2xl bg-white dark:bg-zinc-900 border border-slate-200/80 dark:border-zinc-800 shadow-xs">
          <Activity fill="currentColor" className="w-10 h-10 text-meraki-muted/50 mx-auto mb-3" />
          <h3 className="font-bold text-sm text-meraki-deep-teal dark:text-white font-heading">
            No {testType === "CT" ? "Daily Tests" : "General Tests"} found for this filter
          </h3>
          <p className="text-xs text-meraki-muted dark:text-zinc-400 mt-1 max-w-sm mx-auto">
            No tests match the selected month, subject, or search term.
          </p>
          <div className="mt-4">
            <Button
              size="sm"
              onPress={onCreateNew}
              className="bg-meraki-teal hover:bg-meraki-teal-hover text-white font-semibold rounded-xl text-xs"
              startContent={<Plus fill="currentColor" size={14} />}
            >
              Create New Test
            </Button>
          </div>
        </Card>
      )}
    </div>
  );
};

export default TestCardsCatalog;
