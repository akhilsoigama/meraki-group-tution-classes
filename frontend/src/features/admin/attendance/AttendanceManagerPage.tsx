import React, { Suspense, lazy, useState, useEffect, useMemo, useCallback } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { Skeleton, useDisclosure, Chip, Button } from "@heroui/react";
import {
  HeroCalendarIcon as Calendar,
  HeroPlusIcon as Plus,
  HeroCheckCircleIcon as CheckCircle2,
  HeroClockIcon as Clock,
} from "../../../components/common/HeroIcons";
import { toast } from "sonner";
import {
  attendanceQueryKeys,
  useAttendanceQuery,
  useRecordBulkAttendanceMutation,
  useStandardsOverviewQuery,
  useAttendanceSessionsQuery,
} from "./attendance.queries";
import {
  SEOHead,
  PrimaryActionButton,
  BackButton,
  CommonButton,
} from "../../../components/common";
import {
  StudentAttendanceItem,
  AttendanceStatus,
  AttendanceSessionSummaryItem,
  formatDateDMY,
} from "./attendance.types";
import { studentQueryKeys, useStudentsQuery } from "../students/students.queries";
import { StudentItem } from "../students/students.types";
import {
  AttendanceStandardTabs,
  AttendanceSessionsCatalog,
  AttendanceKpiSummary,
  AttendanceFilterBar,
} from "./components";

const AttendanceTableView = lazy(() =>
  import("./components/AttendanceTableView").then((m) => ({
    default: m.AttendanceTableView,
  }))
);

const AttendanceCardView = lazy(() =>
  import("./components/AttendanceCardView").then((m) => ({
    default: m.AttendanceCardView,
  }))
);

const TakeAttendanceModal = lazy(() =>
  import("./components/TakeAttendanceModal").then((m) => ({
    default: m.TakeAttendanceModal,
  }))
);

const PromoteStudentModal = lazy(() =>
  import("../students/components/PromoteStudentModal").then((m) => ({
    default: m.PromoteStudentModal,
  }))
);

export default function AttendanceManagerPage() {
  const [selectedStandard, setSelectedStandard] = useState<string>("10th");
  const [activeSession, setActiveSession] = useState<AttendanceSessionSummaryItem | null>(null);

  // Take Attendance Modal disclosure
  const {
    isOpen: isTakeModalOpen,
    onOpen: openTakeModal,
    onClose: closeTakeModal,
  } = useDisclosure();
  const queryClient = useQueryClient();
  const [modalStandard, setModalStandard] = useState<string>("10th");
  const [promotingStudent, setPromotingStudent] = useState<StudentItem | null>(null);
  const { data: directoryStudents = [] } = useStudentsQuery();

  // Overview Queries
  const {
    data: standardsOverview = [],
    isLoading: isOverviewLoading,
    refetch: refetchOverview,
  } = useStandardsOverviewQuery();

  const {
    data: sessions = [],
    isLoading: isSessionsLoading,
    refetch: refetchSessions,
  } = useAttendanceSessionsQuery({
    standard: selectedStandard,
  });

  // Active Session Detail State
  const sessionDate = activeSession?.date || new Date().toLocaleDateString("en-CA");
  const [selectedBatch, setSelectedBatch] = useState<string>("ALL");
  const [search, setSearch] = useState("");
  const [viewMode, setViewMode] = useState<"table" | "card">(() => {
    if (typeof window !== "undefined" && window.innerWidth < 768) {
      return "card";
    }
    return "table";
  });

  // Active Session Roster Query
  const {
    data: existingAttendance = [],
    isLoading: isRosterLoading,
    refetch: refetchRoster,
  } = useAttendanceQuery(
    sessionDate,
    activeSession
      ? activeSession.batch
      : selectedBatch !== "ALL"
      ? selectedBatch
      : selectedStandard !== "ALL"
      ? selectedStandard
      : undefined
  );

  const bulkMutation = useRecordBulkAttendanceMutation();

  const [attendanceMap, setAttendanceMap] = useState<
    Record<number, { status: AttendanceStatus; remark: string }>
  >({});

  // 1. Derive student roster directly from query response
  const studentRoster: StudentAttendanceItem[] = useMemo(() => {
    if (!Array.isArray(existingAttendance)) return [];
    return existingAttendance.map((rec: any) => ({
      id: Number(rec.studentId),
      name: rec.studentName || rec.name || "Student",
      rollNo: rec.rollNo || "—",
      batch: rec.batch || "",
      currentBatch: rec.currentBatch,
      phone: rec.phone || "",
      parentPhone: rec.parentPhone || "",
      email: rec.email || "",
      schoolName: rec.schoolName || "",
      previousMarks: rec.previousMarks || "",
      promotionHistory: Array.isArray(rec.promotionHistory) ? rec.promotionHistory : [],
    }));
  }, [existingAttendance]);

  // 2. Synchronize attendanceMap when date or attendance records update
  useEffect(() => {
    const newMap: Record<number, { status: AttendanceStatus; remark: string }> = {};

    if (Array.isArray(existingAttendance)) {
      existingAttendance.forEach((rec: any) => {
        const sId = Number(rec.studentId);
        if (sId) {
          newMap[sId] = {
            status: (rec.status as AttendanceStatus) || "PRESENT",
            remark: rec.remark || "",
          };
        }
      });
    }

    setAttendanceMap(newMap);
  }, [existingAttendance]);

  // Filter roster by Standard & Search
  const filteredStudents = useMemo(() => {
    return studentRoster.filter((s) => {
      // 1. If an active session is open, only show students who belong to THIS session's standard/batch
      if (activeSession) {
        const sessionBatch = (activeSession.batch || "").toLowerCase();
        const studentBatch = (s.batch || "").toLowerCase();
        const currentBatch = (s.currentBatch || "").toLowerCase();

        // Must strictly belong to this standard
        if (selectedStandard && selectedStandard !== "ALL") {
          const std = selectedStandard.toLowerCase();
          const matchesStd = studentBatch.includes(std) || currentBatch.includes(std);
          if (!matchesStd) return false;
        }

        // If session specifies a batch (e.g. Batch A vs Batch B), student must match
        if (sessionBatch && !sessionBatch.includes("all")) {
          const isA = sessionBatch.includes("batch a");
          const isB = sessionBatch.includes("batch b");
          if (isA && !studentBatch.includes("batch a") && !currentBatch.includes("batch a")) {
            return false;
          }
          if (isB && !studentBatch.includes("batch b") && !currentBatch.includes("batch b")) {
            return false;
          }
        }
      } else if (selectedStandard && selectedStandard !== "ALL") {
        const std = selectedStandard.toLowerCase();
        const b = (s.currentBatch || s.batch || "").toLowerCase();
        if (!b.includes(std)) return false;
      }

      if (search.trim()) {
        const q = search.toLowerCase();
        const matchName = (s.name || "").toLowerCase().includes(q);
        const matchRoll = (s.rollNo || "").toLowerCase().includes(q);
        return matchName || matchRoll;
      }

      return true;
    });
  }, [studentRoster, activeSession, selectedStandard, search]);

  // Real-time KPI counts for active session
  const stats = useMemo(() => {
    const total = filteredStudents.length;
    let present = 0;
    let absent = 0;
    let late = 0;

    filteredStudents.forEach((s) => {
      const cur = attendanceMap[s.id]?.status || "PRESENT";
      if (cur === "PRESENT") present++;
      else if (cur === "ABSENT") absent++;
      else if (cur === "LATE") late++;
    });

    const rate = total > 0 ? Math.round(((present + late * 0.5) / total) * 100) : 100;
    return { total, present, absent, late, rate };
  }, [filteredStudents, attendanceMap]);

  // Overview KPI stats for selected standard (visible on starting screen)
  const overviewStats = useMemo(() => {
    const cur = standardsOverview.find((s) => s.standard === selectedStandard);
    const total = cur?.enrolledCount || 0;
    const present = cur?.todayPresent || 0;
    const absent = cur?.todayAbsent || 0;
    const rate = parseInt(cur?.todayRate || "0") || 0;
    return {
      total,
      present,
      absent,
      late: 0,
      rate,
    };
  }, [standardsOverview, selectedStandard]);

  // Quick Bulk Actions in Roster View
  const handleMarkAll = useCallback(
    (status: "PRESENT" | "ABSENT") => {
      setAttendanceMap((prev) => {
        const next = { ...prev };
        filteredStudents.forEach((s) => {
          next[s.id] = {
            status,
            remark: next[s.id]?.remark || "",
          };
        });
        return next;
      });
      toast.success(`Marked all ${filteredStudents.length} students as ${status}`);
    },
    [filteredStudents]
  );

  const handleStatusChange = useCallback((studentId: number, status: AttendanceStatus) => {
    setAttendanceMap((prev) => ({
      ...prev,
      [studentId]: {
        status,
        remark: prev[studentId]?.remark || "",
      },
    }));
  }, []);

  const handleRemarkChange = useCallback((studentId: number, remark: string) => {
    setAttendanceMap((prev) => ({
      ...prev,
      [studentId]: {
        status: prev[studentId]?.status || "PRESENT",
        remark,
      },
    }));
  }, []);

  // Save changes to Active Session
  const handleSaveActiveSession = useCallback(async () => {
    if (filteredStudents.length === 0) {
      toast.error("No students to save attendance for");
      return;
    }

    const records = filteredStudents.map((s) => ({
      studentId: s.id,
      status: attendanceMap[s.id]?.status || ("PRESENT" as const),
      remark: attendanceMap[s.id]?.remark?.trim() || undefined,
    }));

    try {
      await bulkMutation.mutateAsync({
        date: sessionDate,
        records,
      });
      toast.success(
        `Updated attendance for ${records.length} students on ${formatDateDMY(sessionDate)}`
      );
      refetchRoster();
      refetchSessions();
      refetchOverview();
    } catch (err: any) {
      toast.error(err.message || "Failed to save attendance");
    }
  }, [filteredStudents, attendanceMap, bulkMutation, sessionDate, refetchRoster, refetchSessions, refetchOverview]);

  const handleQuickTake = useCallback(
    (std: string) => {
      setModalStandard(std);
      openTakeModal();
    },
    [openTakeModal]
  );

  const handleModalSuccess = useCallback(() => {
    refetchOverview();
    refetchSessions();
    if (activeSession) refetchRoster();
  }, [activeSession, refetchOverview, refetchSessions, refetchRoster]);

  const handleRefreshAll = useCallback(() => {
    refetchOverview();
    refetchSessions();
    if (activeSession) refetchRoster();
  }, [activeSession, refetchOverview, refetchSessions, refetchRoster]);

  const handleOpenPromote = useCallback(
    (attStudent: StudentAttendanceItem) => {
      const matched = (directoryStudents as StudentItem[]).find(
        (st) => Number(st.id) === Number(attStudent.id)
      );
      const batchStr = attStudent.currentBatch || attStudent.batch || "10th (Batch A)";
      const stdMatch = batchStr.match(/(9th|10th|11th|12th)/i)?.[0] || "10th";

      setPromotingStudent(
        matched || {
          id: attStudent.id,
          name: attStudent.name,
          rollNo: attStudent.rollNo || String(attStudent.id),
          phone: attStudent.phone || "",
          parentPhone: attStudent.parentPhone || "",
          batch: batchStr,
          className: stdMatch,
          previousMarks: attStudent.previousMarks || "",
          promotionHistory: attStudent.promotionHistory || [],
          status: "ACTIVE",
        }
      );
    },
    [directoryStudents]
  );

  const currentStdOverview = useMemo(() => {
    return standardsOverview.find(
      (s) => s.standard.toLowerCase() === selectedStandard.toLowerCase()
    );
  }, [standardsOverview, selectedStandard]);

  const isTodayMarked = currentStdOverview?.todayMarked ?? false;
  const isHoliday = currentStdOverview?.isHoliday ?? false;
  const holidayReason = currentStdOverview?.holidayReason;

  return (
    <div className="space-y-3 sm:space-y-4 pb-4 animate-page-enter">
      <SEOHead
        title="Attendance Manager & Sessions"
        description="Daily standard-wise student attendance register with visual session cards and analytics."
      />

      {/* 1. Sleek ERP Header (Zero Truncation on Mobile) */}
      <div className="flex items-center justify-between gap-2.5 sm:gap-3 pb-3 border-b border-slate-200/80 dark:border-zinc-800">
        <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
          <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl sm:rounded-2xl bg-meraki-teal/10 dark:bg-teal-950/60 text-meraki-teal dark:text-teal-400 flex items-center justify-center shrink-0 shadow-2xs">
            <Calendar className="w-4.5 h-4.5 sm:w-5 sm:h-5" />
          </div>
          <div className="min-w-0">
            <h1 className="text-sm sm:text-xl font-extrabold text-meraki-deep-teal dark:text-white tracking-tight font-heading whitespace-nowrap">
              Attendance Register
            </h1>
            <p className="text-xs text-meraki-muted dark:text-zinc-400 hidden sm:block mt-0.5">
              Daily class sessions, historical date logs, and one-tap attendance marking.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          <PrimaryActionButton
            onPress={() => handleQuickTake(selectedStandard)}
            startIcon={<Plus className="w-3.5 h-3.5" />}
            className="h-8 sm:h-9 px-2.5 sm:px-4 text-xs font-heading font-bold rounded-xl shadow-xs"
          >
            <span className="hidden sm:inline">Take Attendance</span>
            <span className="sm:hidden font-bold">Take</span>
          </PrimaryActionButton>
        </div>
      </div>

      {/* 2. Top Section: Sleek 4-Segmented Class Switcher */}
      <AttendanceStandardTabs
        standards={standardsOverview}
        selectedStandard={selectedStandard}
        onSelectStandard={(std) => {
          setSelectedStandard(std);
          setActiveSession(null);
        }}
        isLoading={isOverviewLoading}
      />

      {/* 2.1 Today's Attendance Status Banner for Current Standard */}
      {!activeSession && (
        <div
          className={`p-3 sm:p-3.5 rounded-2xl border transition-all flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2.5 sm:gap-3 shadow-2xs ${
            isTodayMarked
              ? "bg-emerald-50/70 dark:bg-emerald-950/20 border-emerald-200/80 dark:border-emerald-800/60"
              : isHoliday
              ? "bg-indigo-50/70 dark:bg-indigo-950/20 border-indigo-200/80 dark:border-indigo-800/60"
              : "bg-amber-50/80 dark:bg-amber-950/20 border-amber-200/90 dark:border-amber-800/60"
          }`}
        >
          <div className="flex items-center gap-2.5 sm:gap-3 min-w-0 flex-1">
            <div
              className={`w-8 h-8 sm:w-9 sm:h-9 rounded-xl flex items-center justify-center shrink-0 shadow-2xs ${
                isTodayMarked
                  ? "bg-emerald-500 text-white"
                  : isHoliday
                  ? "bg-indigo-500 text-white"
                  : "bg-amber-500 text-white"
              }`}
            >
              {isTodayMarked ? (
                <CheckCircle2 className="w-4 h-4" />
              ) : isHoliday ? (
                <Calendar className="w-4 h-4" />
              ) : (
                <Clock className="w-4 h-4 animate-pulse" />
              )}
            </div>

            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-1.5 flex-wrap">
                <h2
                  className={`text-xs sm:text-sm font-extrabold font-heading ${
                    isTodayMarked
                      ? "text-emerald-900 dark:text-emerald-300"
                      : isHoliday
                      ? "text-indigo-900 dark:text-indigo-300"
                      : "text-amber-900 dark:text-amber-300"
                  }`}
                >
                  Class {selectedStandard} — {isTodayMarked ? "Attendance Marked" : isHoliday ? "Holiday / Scheduled Off" : "Attendance Pending"}
                </h2>
                <span
                  className={`px-1.5 py-0.5 rounded-md text-[10px] font-mono font-bold uppercase tracking-wider shrink-0 ${
                    isTodayMarked
                      ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-900/60 dark:text-emerald-200"
                      : isHoliday
                      ? "bg-indigo-100 text-indigo-800 dark:bg-indigo-900/60 dark:text-indigo-200"
                      : "bg-amber-100 text-amber-800 dark:bg-amber-900/60 dark:text-amber-200"
                  }`}
                >
                  {isTodayMarked ? "COMPLETED" : isHoliday ? "HOLIDAY" : "PENDING"}
                </span>
              </div>
              <p
                className={`text-[11px] sm:text-xs mt-0.5 leading-snug ${
                  isTodayMarked
                    ? "text-emerald-700/90 dark:text-emerald-400"
                    : isHoliday
                    ? "text-indigo-700/90 dark:text-indigo-400"
                    : "text-amber-700/90 dark:text-amber-400"
                }`}
              >
                {isTodayMarked
                  ? `Present: ${currentStdOverview?.todayPresent || 0} • Absent: ${
                      currentStdOverview?.todayAbsent || 0
                    } • Turnout: ${currentStdOverview?.todayRate || "0%"}`
                  : isHoliday
                  ? `${holidayReason || "Sunday Weekly Off"} — No regular scheduled batch classes.`
                  : `Attendance register has not been submitted yet for today.`}
              </p>
            </div>
          </div>

          <div className="shrink-0 w-full sm:w-auto">
            {isTodayMarked ? (
              <Button
                size="sm"
                variant="flat"
                onPress={() => handleQuickTake(selectedStandard)}
                startContent={<CheckCircle2 className="w-3.5 h-3.5" />}
                className="w-full sm:w-auto bg-emerald-600/15 hover:bg-emerald-600/25 text-emerald-800 dark:text-emerald-300 font-heading font-bold text-xs h-8 px-3 rounded-xl border-none cursor-pointer"
              >
                Update / Re-take
              </Button>
            ) : isHoliday ? (
              <Button
                size="sm"
                variant="flat"
                onPress={() => handleQuickTake(selectedStandard)}
                startContent={<Plus className="w-3.5 h-3.5" />}
                className="w-full sm:w-auto bg-indigo-600/15 hover:bg-indigo-600/25 text-indigo-800 dark:text-indigo-300 font-heading font-bold text-xs h-8 px-3 rounded-xl border-none cursor-pointer"
              >
                Take Optional Session
              </Button>
            ) : (
              <Button
                size="sm"
                onPress={() => handleQuickTake(selectedStandard)}
                startContent={<Plus className="w-3.5 h-3.5" />}
                className="w-full sm:w-auto bg-amber-700 hover:bg-amber-800 text-white font-heading font-bold text-xs h-8 px-3.5 rounded-xl shadow-xs cursor-pointer border-none"
              >
                Take Attendance Now
              </Button>
            )}
          </div>
        </div>
      )}

      {/* 3. Global KPI Summary (Total, Present Today, Absent Today, Rate) - Always visible at starting & inside session */}
      <AttendanceKpiSummary
        stats={activeSession ? stats : overviewStats}
        isMarked={activeSession ? undefined : isTodayMarked}
        isHoliday={activeSession ? undefined : isHoliday}
      />

      {/* 4. Main Content: Master Sessions List OR Detail Roster */}
      {!activeSession ? (
        /* Level 1: Sessions Catalog for Selected Standard */
        <AttendanceSessionsCatalog
          sessions={sessions}
          isLoading={isSessionsLoading}
          selectedStandard={selectedStandard}
          onSelectSession={(session) => setActiveSession(session)}
          onTakeAttendance={() => handleQuickTake(selectedStandard)}
        />
      ) : (
        /* Level 2: Detailed Roster for Selected Session */
        <div className="space-y-3 sm:space-y-4 pt-0.5">
          {/* Breadcrumb Navigation Header */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3 sm:p-3.5 bg-white dark:bg-zinc-900 border border-slate-200/80 dark:border-zinc-800 rounded-2xl shadow-2xs">
            {/* Tier 1: Back to Sessions + Session Details */}
            <div className="flex items-center gap-2.5 min-w-0 flex-1">
              <BackButton
                onPress={() => setActiveSession(null)}
                label="Sessions"
                className="h-8 px-2.5 text-xs shrink-0"
              />

              <div className="flex items-center gap-2 min-w-0 flex-wrap">
                <span className="text-xs sm:text-sm font-extrabold text-meraki-deep-teal dark:text-white font-heading">
                  Class {selectedStandard} • {formatDateDMY(activeSession.date)}
                </span>
                <span className="px-2 py-0.5 rounded-lg bg-meraki-teal/10 text-meraki-teal dark:text-teal-400 font-bold font-mono text-[11px] shrink-0 border border-meraki-teal/20">
                  {activeSession.batch || "All Batches"}
                </span>
              </div>
            </div>

            {/* Tier 2: Tactile Quick Bulk Mark Buttons (Grid on Mobile, Inline on Desktop) */}
            <div className="grid grid-cols-2 sm:flex sm:items-center gap-2 w-full sm:w-auto pt-2 sm:pt-0 border-t sm:border-t-0 border-slate-100 dark:border-zinc-800">
              <CommonButton
                variant="flat"
                size="sm"
                onPress={() => handleMarkAll("PRESENT")}
                className="h-8.5 px-3 text-xs font-bold text-emerald-700 dark:text-emerald-300 bg-emerald-50 hover:bg-emerald-100 dark:bg-emerald-950/60 dark:hover:bg-emerald-950/80 border border-emerald-200/80 dark:border-emerald-800/60 cursor-pointer justify-center"
              >
                All Present
              </CommonButton>
              <CommonButton
                variant="flat"
                size="sm"
                onPress={() => handleMarkAll("ABSENT")}
                className="h-8.5 px-3 text-xs font-bold text-rose-700 dark:text-rose-300 bg-rose-50 hover:bg-rose-100 dark:bg-rose-950/60 dark:hover:bg-rose-950/80 border border-rose-200/80 dark:border-rose-800/60 cursor-pointer justify-center"
              >
                All Absent
              </CommonButton>
            </div>
          </div>

          {/* Session Filter Bar */}
          <AttendanceFilterBar
            selectedDate={sessionDate}
            onDateChange={() => {}}
            selectedClass={selectedStandard}
            onClassChange={setSelectedStandard}
            selectedBatch={selectedBatch}
            onBatchChange={setSelectedBatch}
            search={search}
            onSearchChange={setSearch}
            viewMode={viewMode}
            onToggleViewMode={() => setViewMode((m) => (m === "table" ? "card" : "table"))}
            onMarkAll={handleMarkAll}
            onSave={handleSaveActiveSession}
            isSaving={bulkMutation.isPending}
            isLoading={isRosterLoading}
            studentCount={filteredStudents.length}
          />

          {/* Main Roster View (Lazy-loaded only when a session is opened) */}
          <Suspense fallback={<Skeleton className="h-64 w-full rounded-2xl" />}>
            {viewMode === "table" ? (
              <AttendanceTableView
                students={filteredStudents}
                attendanceMap={attendanceMap}
                isLoading={isRosterLoading}
                onStatusChange={handleStatusChange}
                onRemarkChange={handleRemarkChange}
                onPromoteStudent={handleOpenPromote}
              />
            ) : (
              <AttendanceCardView
                students={filteredStudents}
                attendanceMap={attendanceMap}
                isLoading={isRosterLoading}
                onStatusChange={handleStatusChange}
                onRemarkChange={handleRemarkChange}
                onPromoteStudent={handleOpenPromote}
              />
            )}
          </Suspense>
        </div>
      )}

      {/* Take Daily Attendance Modal - Lazy-loaded only when opened */}
      {isTakeModalOpen && (
        <Suspense fallback={null}>
          <TakeAttendanceModal
            isOpen={isTakeModalOpen}
            onClose={closeTakeModal}
            initialStandard={modalStandard}
            onSuccess={handleModalSuccess}
          />
        </Suspense>
      )}

      {/* Student Promotion Modal - Lazy-loaded only when opened */}
      {Boolean(promotingStudent) && (
        <Suspense fallback={null}>
          <PromoteStudentModal
            isOpen={Boolean(promotingStudent)}
            onClose={() => setPromotingStudent(null)}
            student={promotingStudent}
            existingStudents={directoryStudents as StudentItem[]}
            onSuccess={() => {
              queryClient.invalidateQueries({ queryKey: attendanceQueryKeys.all });
              queryClient.invalidateQueries({ queryKey: studentQueryKeys.all });
              refetchOverview();
              refetchSessions();
              refetchRoster();
            }}
          />
        </Suspense>
      )}
    </div>
  );
}
