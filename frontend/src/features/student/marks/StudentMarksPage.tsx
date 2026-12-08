import React, { useMemo, useState, useCallback } from "react";
import { Card, CardBody, Button, Skeleton } from "@heroui/react";
import {
  HeroTrendingIcon as TrendingUp,
  HeroPrinterIcon as Printer,
  HeroCalendarIcon as Calendar,
  HeroFileTextIcon as FileText,
} from "../../../components/common/HeroIcons";
import { formatDateDMY } from "@meraki/shared";
import { getSession } from "../../../lib/auth";
import { useStudentMarksQuery } from "./marks.queries";

interface StudentScoreRecord {
  id: number;
  testId?: number;
  testName: string;
  testType: string;
  subject: string;
  totalMarks: string | number;
  testDate: string;
  marksObtained: string | number;
  remark?: string;
  notes?: string | null;
}

export default function StudentMarksPage() {
  const { user } = getSession();
  const [activeTab, setActiveTab] = useState<"CT" | "GT">("CT");
  const { data: rawMarks = [], isLoading } = useStudentMarksQuery(user?.id);
  const marks = rawMarks as StudentScoreRecord[];

  const ctScores = useMemo(
    () => marks.filter((m) => (m.testType || "CT") === "CT"),
    [marks]
  );
  const gtScores = useMemo(
    () => marks.filter((m) => m.testType === "GT"),
    [marks]
  );

  // Dynamic statistics
  const currentTabScores = activeTab === "CT" ? ctScores : gtScores;
  const totalAttended = currentTabScores.length;

  const { aggregatePercent, positiveCount, needsAttentionCount } = useMemo(() => {
    let totalObtained = 0;
    let totalMax = 0;
    let pos = 0;
    let neg = 0;

    currentTabScores.forEach((s) => {
      const obt = parseFloat(String(s.marksObtained)) || 0;
      const tot = parseFloat(String(s.totalMarks)) || 0;
      totalObtained += obt;
      totalMax += tot;
      if (s.remark === "+") pos++;
      if (s.remark === "-") neg++;
    });

    return {
      aggregatePercent: totalMax > 0 ? Math.round((totalObtained / totalMax) * 100) : 0,
      positiveCount: pos,
      needsAttentionCount: neg,
    };
  }, [currentTabScores]);

  const handlePrintScorecard = useCallback(() => {
    window.print();
  }, []);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2">
        <div>
          <h1 className="text-xl sm:text-2xl font-extrabold text-meraki-deep-teal dark:text-white tracking-tight flex items-center gap-2.5 font-heading">
            <div className="w-9 h-9 rounded-xl bg-meraki-teal/10 text-meraki-teal flex items-center justify-center">
              <TrendingUp className="w-5 h-5" />
            </div>
            Test Marks &amp; Performance Scorecard
          </h1>
          <p className="text-xs sm:text-sm text-meraki-muted dark:text-zinc-400 mt-1">
            Track your Daily Class Test (C.T.) scores with ± teacher remarks &amp; General Test (G.T.) evaluations.
          </p>
        </div>

        <Button
          startContent={<Printer className="w-4 h-4" />}
          className="w-full sm:w-auto bg-meraki-teal hover:bg-meraki-teal-hover text-white font-bold rounded-xl shadow-xs h-9 px-4 text-xs font-heading"
          onPress={handlePrintScorecard}
        >
          Print / Save PDF
        </Button>
      </div>

      {/* KPI Performance Summary */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
        <Card className="bg-white dark:bg-zinc-900 border-none rounded-2xl shadow-xs dark:shadow-none">
          <CardBody className="p-4">
            <span className="text-[11px] font-bold text-meraki-muted uppercase block">Tests Attended</span>
            {isLoading ? (
              <Skeleton className="h-7 w-14 rounded-lg mt-1" />
            ) : (
              <p className="text-2xl font-black text-meraki-deep-teal dark:text-white font-mono mt-0.5">
                {totalAttended}
              </p>
            )}
          </CardBody>
        </Card>

        <Card
          shadow="none"
          className="bg-meraki-surface dark:bg-zinc-900 border border-slate-200/80 dark:border-zinc-800 rounded-2xl shadow-xs dark:shadow-none hover:border-meraki-teal/40 hover:shadow-md transition-all"
        >
          <CardBody className="p-3.5 sm:p-4 overflow-visible">
            <span className="text-[11px] font-bold text-meraki-muted dark:text-zinc-400 uppercase tracking-wider block font-heading">Average Score</span>
            {isLoading ? (
              <Skeleton className="h-7 w-16 rounded-lg mt-1" />
            ) : (
              <p className="text-xl sm:text-2xl font-black text-meraki-teal font-mono mt-1">
                {aggregatePercent}%
              </p>
            )}
          </CardBody>
        </Card>

        <Card
          shadow="none"
          className="bg-meraki-surface dark:bg-zinc-900 border border-slate-200/80 dark:border-zinc-800 rounded-2xl shadow-xs dark:shadow-none hover:border-emerald-300/60 hover:shadow-md transition-all"
        >
          <CardBody className="p-3.5 sm:p-4 overflow-visible">
            <span className="text-[11px] font-bold text-meraki-muted dark:text-zinc-400 uppercase tracking-wider block font-heading">Positive (+) Remarks</span>
            {isLoading ? (
              <Skeleton className="h-7 w-12 rounded-lg mt-1" />
            ) : (
              <p className="text-xl sm:text-2xl font-black text-emerald-600 font-mono mt-1">
                {positiveCount}
              </p>
            )}
          </CardBody>
        </Card>

        <Card
          shadow="none"
          className="bg-meraki-surface dark:bg-zinc-900 border border-slate-200/80 dark:border-zinc-800 rounded-2xl shadow-xs dark:shadow-none hover:border-amber-300/60 hover:shadow-md transition-all"
        >
          <CardBody className="p-3.5 sm:p-4 overflow-visible">
            <span className="text-[11px] font-bold text-meraki-muted dark:text-zinc-400 uppercase tracking-wider block font-heading">Needs Attention (-)</span>
            {isLoading ? (
              <Skeleton className="h-7 w-12 rounded-lg mt-1" />
            ) : (
              <p className="text-xl sm:text-2xl font-black text-amber-600 font-mono mt-1">
                {needsAttentionCount}
              </p>
            )}
          </CardBody>
        </Card>
      </div>

      {/* Responsive Mobile-First Tabs (Equal 2-Column Grid) */}
      <div className="grid grid-cols-2 gap-2">
        <button
          onClick={() => setActiveTab("CT")}
          className={`px-3 py-2.5 rounded-xl text-xs font-bold transition-all text-center border-none ${
            activeTab === "CT"
              ? "bg-meraki-teal text-white shadow-xs"
              : "bg-white dark:bg-zinc-900 text-meraki-muted dark:text-zinc-400 hover:bg-slate-100 dark:hover:bg-zinc-800"
          }`}
        >
          <span className="block sm:inline font-heading">Daily Tests (C.T.)</span>
          <span className="text-[10px] sm:text-xs opacity-90 block sm:inline sm:ml-1">
            ({ctScores.length})
          </span>
        </button>
        <button
          onClick={() => setActiveTab("GT")}
          className={`px-3 py-2.5 rounded-xl text-xs font-bold transition-all text-center border-none ${
            activeTab === "GT"
              ? "bg-meraki-lavender text-white shadow-xs"
              : "bg-white dark:bg-zinc-900 text-meraki-muted dark:text-zinc-400 hover:bg-slate-100 dark:hover:bg-zinc-800"
          }`}
        >
          <span className="block sm:inline font-heading">General Tests (G.T.)</span>
          <span className="text-[10px] sm:text-xs opacity-90 block sm:inline sm:ml-1">
            ({gtScores.length})
          </span>
        </button>
      </div>

      {/* Loading Skeletons */}
      {isLoading && (
        <div className="space-y-3">
          {[1, 2, 3].map((n) => (
            <Card key={n} className="bg-white dark:bg-zinc-900 rounded-2xl border-none shadow-xs dark:shadow-none p-5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="space-y-2 flex-1">
                  <div className="flex gap-2">
                    <Skeleton className="h-5 w-20 rounded-full" />
                    <Skeleton className="h-5 w-24 rounded-full" />
                    <Skeleton className="h-5 w-16 rounded-md" />
                  </div>
                  <Skeleton className="h-5 w-2/3 rounded-lg" />
                  <Skeleton className="h-4 w-1/2 rounded-lg" />
                </div>
                <div className="sm:text-right space-y-1">
                  <Skeleton className="h-8 w-20 rounded-lg sm:ml-auto" />
                  <Skeleton className="h-4 w-16 rounded-md sm:ml-auto" />
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}

      {/* C.T Tab Content */}
      {!isLoading && activeTab === "CT" && (
        <div className="space-y-3">
          {ctScores.length === 0 ? (
            <Card className="bg-white dark:bg-zinc-900 rounded-2xl border-none shadow-xs dark:shadow-none p-8 text-center">
              <CardBody className="flex flex-col items-center justify-center space-y-2">
                <div className="w-12 h-12 rounded-2xl bg-meraki-teal/10 text-meraki-teal flex items-center justify-center mb-1">
                  <FileText className="w-6 h-6" />
                </div>
                <h3 className="text-sm font-bold text-meraki-deep-teal dark:text-white font-heading">
                  No Daily Class Tests Recorded
                </h3>
                <p className="text-xs text-meraki-muted max-w-sm">
                  Your evaluated C.T. scores with teacher remarks (±) will appear here once marked by faculty.
                </p>
              </CardBody>
            </Card>
          ) : (
            ctScores.map((ct) => {
              const obt = parseFloat(String(ct.marksObtained)) || 0;
              const tot = parseFloat(String(ct.totalMarks)) || 1;
              const pct = Math.round((obt / tot) * 100);

              return (
                <Card
                  key={ct.id}
                  shadow="sm"
                  className="bg-meraki-surface dark:bg-zinc-900 rounded-2xl border-none hover:shadow-md transition-all"
                >
                  <CardBody className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 overflow-visible">
                    <div className="space-y-1.5 flex-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-meraki-teal/10 text-meraki-teal">
                          {ct.subject}
                        </span>
                        <span className="text-xs text-meraki-muted font-mono flex items-center gap-1">
                          <Calendar className="w-3 h-3" /> {formatDateDMY(ct.testDate)}
                        </span>
                        <span
                          className={`px-2 py-0.5 rounded-md font-bold text-xs ${
                            ct.remark === "+"
                              ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-400"
                              : ct.remark === "-"
                              ? "bg-rose-50 text-rose-700 dark:bg-rose-950/60 dark:text-rose-400"
                              : "bg-slate-100 text-slate-700 dark:bg-zinc-800 dark:text-zinc-300"
                          }`}
                        >
                          Remark: {ct.remark || "OK"}
                        </span>
                      </div>

                      <h3 className="text-sm font-bold text-meraki-deep-teal dark:text-white font-heading truncate">
                        {ct.testName}
                      </h3>

                      {ct.notes && (
                        <p className="text-xs text-meraki-muted italic">
                          Faculty Note: &ldquo;{ct.notes}&rdquo;
                        </p>
                      )}
                    </div>

                    <div className="text-left sm:text-right shrink-0 bg-slate-50 dark:bg-zinc-800/60 p-3 sm:p-0 rounded-xl sm:bg-transparent">
                      <span className="text-2xl font-black text-meraki-teal font-mono">
                        {ct.marksObtained}
                      </span>
                      <span className="text-xs font-bold text-meraki-muted">/{ct.totalMarks}</span>
                      <span className="text-[11px] font-bold text-meraki-teal block">
                        {pct}% Score
                      </span>
                    </div>
                  </CardBody>
                </Card>
              );
            })
          )}
        </div>
      )}

      {/* G.T Tab Content */}
      {!isLoading && activeTab === "GT" && (
        <div className="space-y-3">
          {gtScores.length === 0 ? (
            <Card className="bg-white dark:bg-zinc-900 rounded-2xl border-none shadow-xs dark:shadow-none p-8 text-center">
              <CardBody className="flex flex-col items-center justify-center space-y-2">
                <div className="w-12 h-12 rounded-2xl bg-meraki-lavender/10 text-meraki-lavender flex items-center justify-center mb-1">
                  <TrendingUp className="w-6 h-6" />
                </div>
                <h3 className="text-sm font-bold text-meraki-deep-teal dark:text-white font-heading">
                  No General Tests Recorded
                </h3>
                <p className="text-xs text-meraki-muted max-w-sm">
                  Evaluated General Test (G.T.) scorecards will appear here once published by faculty.
                </p>
              </CardBody>
            </Card>
          ) : (
            gtScores.map((gt) => {
              const obt = parseFloat(String(gt.marksObtained)) || 0;
              const tot = parseFloat(String(gt.totalMarks)) || 1;
              const pct = Math.round((obt / tot) * 100);

              return (
                <Card
                  key={gt.id}
                  shadow="sm"
                  className="bg-white dark:bg-zinc-900 rounded-2xl border-none hover:shadow-md transition-all"
                >
                  <CardBody className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="space-y-1.5 flex-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-meraki-soft-lavender text-meraki-lavender">
                          General Test (G.T.)
                        </span>
                        <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-slate-100 text-slate-700 dark:bg-zinc-800 dark:text-zinc-300">
                          {gt.subject}
                        </span>
                        <span className="text-xs text-meraki-muted font-mono flex items-center gap-1">
                          <Calendar className="w-3 h-3" /> {formatDateDMY(gt.testDate)}
                        </span>
                        <span
                          className={`px-2 py-0.5 rounded-md font-bold text-xs ${
                            gt.remark === "+"
                              ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-400"
                              : gt.remark === "-"
                              ? "bg-rose-50 text-rose-700 dark:bg-rose-950/60 dark:text-rose-400"
                              : "bg-slate-100 text-slate-700 dark:bg-zinc-800 dark:text-zinc-300"
                          }`}
                        >
                          Remark: {gt.remark || "OK"}
                        </span>
                      </div>

                      <h3 className="text-sm font-bold text-meraki-deep-teal dark:text-white font-heading truncate">
                        {gt.testName}
                      </h3>

                      {gt.notes && (
                        <p className="text-xs text-meraki-muted italic">
                          Faculty Note: &ldquo;{gt.notes}&rdquo;
                        </p>
                      )}
                    </div>

                    <div className="text-left sm:text-right shrink-0 bg-slate-50 dark:bg-zinc-800/60 p-3 sm:p-0 rounded-xl sm:bg-transparent">
                      <span className="text-2xl font-black text-meraki-lavender font-mono">
                        {gt.marksObtained}
                      </span>
                      <span className="text-xs font-bold text-meraki-muted">/{gt.totalMarks}</span>
                      <span className="text-[11px] font-bold text-meraki-lavender block">
                        {pct}% Score
                      </span>
                    </div>
                  </CardBody>
                </Card>
              );
            })
          )}
        </div>
      )}
    </div>
  );
}
