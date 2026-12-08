import { useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Card, CardBody, Chip, Progress, Skeleton, Button } from "@heroui/react";
import {
  HeroUsersIcon as Users,
  HeroCalendarIcon as CalendarCheck2,
  HeroScaleIcon as IndianRupee,
  HeroHelpCircleIcon as MessageSquareWarning,
  HeroRefreshIcon as RefreshCw,
  HeroUsersIcon as UserPlus,
  HeroClockIcon as Clock,
  HeroArrowRightIcon as ArrowRight,
  HeroAlertCircleIcon as AlertCircle,
  HeroCheckCircleIcon as CheckCircle2,
  HeroReceiptIcon as Receipt,
  HeroBellIcon as Bell,
  HeroFileSpreadsheetIcon as FileSpreadsheet,
  HeroGraduationIcon as GraduationCap,
  HeroScaleIcon as Wallet,
} from "../../../components/common/HeroIcons";
import {
  formatDateDMY,
  FeeRecord,
  StandardOverviewItem,
  StudentItem,
} from "@meraki/shared";
import { useStudentsQuery } from "../students/students.queries";
import { useTimetableQuery } from "../timetable/timetable.queries";
import { useStandardsOverviewQuery } from "../attendance/attendance.queries";
import { useFeesQuery } from "../fees/fees.queries";
import { useExpensesQuery } from "../expenses/expenses.queries";
import { ExpenseItem } from "../expenses/expenses.api";
import { useQueriesQuery } from "../queries/queries.queries";
import { useAnnouncementsQuery } from "../announcements/announcements.queries";
import { useTestsQuery } from "../marks/marks.queries";
import { AdminQueryItem } from "../queries/queries.types";
import { AnnouncementItem } from "../announcements/announcements.types";

const CLASSES_ORDER = ["9th", "10th", "11th", "12th"] as const;

function parseAmount(value: unknown): number {
  if (typeof value === "number") return Number.isFinite(value) ? value : 0;
  const cleaned = String(value ?? "").replace(/[^0-9.-]/g, "");
  const parsed = parseFloat(cleaned);
  return Number.isFinite(parsed) ? parsed : 0;
}

function formatINR(amount: number): string {
  return `₹${Math.round(amount).toLocaleString("en-IN")}`;
}

export default function AdminDashboard() {
  const navigate = useNavigate();
  const [isRefreshing, setIsRefreshing] = useState(false);

  const {
    data: students = [],
    isLoading: isLoadingStudents,
    refetch: refetchStudents,
  } = useStudentsQuery();

  const {
    data: standardsOverview = [],
    isLoading: isLoadingAttendance,
    refetch: refetchAttendance,
  } = useStandardsOverviewQuery();

  const {
    data: fees = [],
    isLoading: isLoadingFees,
    refetch: refetchFees,
  } = useFeesQuery();

  const {
    data: expenses = [],
    isLoading: isLoadingExpenses,
    refetch: refetchExpenses,
  } = useExpensesQuery();

  const {
    data: doubts = [],
    isLoading: isLoadingDoubts,
    refetch: refetchDoubts,
  } = useQueriesQuery();

  const {
    data: announcements = [],
    isLoading: isLoadingAnnouncements,
    refetch: refetchAnnouncements,
  } = useAnnouncementsQuery();

  const {
    data: tests = [],
    isLoading: isLoadingTests,
    refetch: refetchTests,
  } = useTestsQuery();

  const {
    data: timetableData,
    isLoading: isLoadingTimetable,
    refetch: refetchTimetable,
  } = useTimetableQuery();

  const handleRefreshAll = async () => {
    setIsRefreshing(true);
    try {
      await Promise.allSettled([
        refetchStudents(),
        refetchAttendance(),
        refetchFees(),
        refetchExpenses(),
        refetchDoubts(),
        refetchAnnouncements(),
        refetchTests(),
        refetchTimetable(),
      ]);
    } finally {
      setIsRefreshing(false);
    }
  };

  // Date & Active Schedule Cycle
  const now = new Date();
  const day = now.getDay();
  const isSunday = day === 0;
  const isTTS = day === 2 || day === 4 || day === 6;
  const cycleKey: "MWF" | "TTS" | "SUNDAY" = isSunday ? "SUNDAY" : isTTS ? "TTS" : "MWF";
  const todayDateFormatted = `${formatDateDMY(now)} (${new Intl.DateTimeFormat("en-IN", {
    weekday: "long",
  }).format(now)})`;

  // Student analytics (Class & Batch distribution)
  const studentStats = useMemo(() => {
    const list = students as StudentItem[];
    const active = list.filter((s) => s.status !== "INACTIVE");
    let batchA = 0;
    let batchB = 0;
    const classCounts: Record<string, number> = {
      "9th": 0,
      "10th": 0,
      "11th": 0,
      "12th": 0,
    };

    for (const s of active) {
      const batchStr = String(s.batch || "");
      const matchedClass = CLASSES_ORDER.find(
        (c) => s.className === c || batchStr.toLowerCase().includes(c.toLowerCase())
      );
      if (matchedClass) {
        classCounts[matchedClass] += 1;
      }
      if (batchStr.toLowerCase().includes("batch b")) {
        batchB += 1;
      } else {
        batchA += 1;
      }
    }

    return {
      total: list.length,
      activeCount: active.length,
      inactiveCount: list.length - active.length,
      batchA,
      batchB,
      classCounts,
    };
  }, [students]);

  // Attendance analytics
  const attendanceStats = useMemo(() => {
    const items = (standardsOverview as StandardOverviewItem[]) || [];
    const activeStandards = items.filter((i) => i.enrolledCount > 0);
    const markedStandards = activeStandards.filter((i) => i.todayMarked);
    const unmarkedStandards = activeStandards.filter((i) => !i.todayMarked && !i.isHoliday);
    const isHoliday = items.length > 0 && items.every((i) => i.isHoliday);
    const holidayReason = items.find((i) => i.holidayReason)?.holidayReason || "Holiday";
    const totalPresent = items.reduce((sum, i) => sum + (i.todayPresent || 0), 0);
    const totalAbsent = items.reduce((sum, i) => sum + (i.todayAbsent || 0), 0);

    return {
      items,
      activeCount: activeStandards.length,
      markedCount: markedStandards.length,
      unmarkedStandards,
      isHoliday,
      holidayReason,
      totalPresent,
      totalAbsent,
    };
  }, [standardsOverview]);

  // Fees & Expenses analytics
  const financeStats = useMemo(() => {
    const feeList = (fees as FeeRecord[]) || [];
    const expenseList = (expenses as ExpenseItem[]) || [];

    let collected = 0;
    let pendingDues = 0;
    let paidCount = 0;
    let pendingCount = 0;
    let verificationCount = 0;
    let reminderDueCount = 0;

    for (const f of feeList) {
      const due = parseAmount(f.amountDue);
      const paid = parseAmount(f.amountPaid);

      if (f.status === "PAID") {
        collected += paid > 0 ? paid : due;
        paidCount += 1;
      } else {
        collected += paid;
        const remaining = Math.max(due - paid, 0);
        pendingDues += remaining;
        if (f.status === "VERIFICATION") {
          verificationCount += 1;
        } else {
          pendingCount += 1;
        }
        if (f.isReminderDue) {
          reminderDueCount += 1;
        }
      }
    }

    const totalExpenses = expenseList.reduce((sum, e) => sum + parseAmount(e.amount), 0);
    const netBalance = collected - totalExpenses;

    return {
      collected,
      pendingDues,
      paidCount,
      pendingCount,
      verificationCount,
      reminderDueCount,
      totalPendingRecords: pendingCount + verificationCount,
      totalExpenses,
      expenseEntries: expenseList.length,
      netBalance,
      recentExpenses: expenseList.slice(0, 3),
    };
  }, [fees, expenses]);

  // Doubts analytics
  const doubtStats = useMemo(() => {
    const list = (doubts as AdminQueryItem[]) || [];
    const pending = list.filter((q) => String(q.status).toUpperCase() !== "RESOLVED");
    const resolved = list.length - pending.length;
    return {
      total: list.length,
      pendingCount: pending.length,
      resolvedCount: resolved,
      pendingQueue: pending.slice(0, 4),
    };
  }, [doubts]);

  // Timetable live slots (no dummy fallback)
  const todaySlots = useMemo(() => {
    if (isSunday || !timetableData || typeof timetableData !== "object") return [];
    const raw = cycleKey === "TTS" ? (timetableData as any).TTS : (timetableData as any).MWF;
    return Array.isArray(raw) ? raw : [];
  }, [timetableData, cycleKey, isSunday]);

  const recentAnnouncements = useMemo(
    () => ((announcements as AnnouncementItem[]) || []).slice(0, 3),
    [announcements]
  );

  const recentTests = useMemo(
    () => ((tests as any[]) || []).slice(0, 4),
    [tests]
  );

  const actionAlerts = useMemo(() => {
    const alerts: Array<{
      id: string;
      label: string;
      path: string;
      color: "warning" | "danger" | "primary";
    }> = [];

    if (doubtStats.pendingCount > 0) {
      alerts.push({
        id: "doubts",
        label: `${doubtStats.pendingCount} Student ${doubtStats.pendingCount === 1 ? "Doubt" : "Doubts"} awaiting reply`,
        path: "/admin/queries",
        color: "warning",
      });
    }
    if (financeStats.verificationCount > 0) {
      alerts.push({
        id: "fee-verify",
        label: `${financeStats.verificationCount} UPI Fee ${financeStats.verificationCount === 1 ? "Receipt" : "Receipts"} to verify`,
        path: "/admin/fees",
        color: "primary",
      });
    }
    if (financeStats.reminderDueCount > 0) {
      alerts.push({
        id: "fee-overdue",
        label: `${financeStats.reminderDueCount} Fee ${financeStats.reminderDueCount === 1 ? "Due" : "Dues"} reminder active`,
        path: "/admin/fees",
        color: "danger",
      });
    }
    if (!attendanceStats.isHoliday && attendanceStats.unmarkedStandards.length > 0) {
      const stdNames = attendanceStats.unmarkedStandards.map((s) => s.standard).join(", ");
      alerts.push({
        id: "attendance",
        label: `Today's attendance pending (${stdNames})`,
        path: "/admin/attendance",
        color: "warning",
      });
    }

    return alerts;
  }, [doubtStats.pendingCount, financeStats.verificationCount, financeStats.reminderDueCount, attendanceStats]);

  const isKpiLoading =
    isLoadingStudents || isLoadingAttendance || isLoadingFees || isLoadingDoubts;

  const kpiCards = [
    {
      label: "Active Students",
      value: String(studentStats.activeCount),
      sub:
        studentStats.inactiveCount > 0
          ? `${studentStats.total} total · ${studentStats.inactiveCount} inactive`
          : `Batch A: ${studentStats.batchA} · Batch B: ${studentStats.batchB}`,
      icon: Users,
      accentClass: "bg-meraki-teal/10 text-meraki-teal dark:bg-teal-950/60 dark:text-teal-300",
      link: "/admin/students",
    },
    {
      label: "Today's Attendance",
      value: attendanceStats.isHoliday
        ? "Holiday"
        : `${attendanceStats.markedCount}/${attendanceStats.activeCount || 0} Marked`,
      sub: attendanceStats.isHoliday
        ? attendanceStats.holidayReason
        : `${attendanceStats.totalPresent} Present · ${attendanceStats.totalAbsent} Absent`,
      icon: CalendarCheck2,
      accentClass:
        attendanceStats.unmarkedStandards.length > 0 && !attendanceStats.isHoliday
          ? "bg-amber-100 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300"
          : "bg-emerald-100 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300",
      link: "/admin/attendance",
    },
    {
      label: "Fees Collected",
      value: formatINR(financeStats.collected),
      sub:
        financeStats.totalPendingRecords > 0
          ? `${formatINR(financeStats.pendingDues)} due (${financeStats.totalPendingRecords})`
          : "All recorded dues cleared",
      icon: IndianRupee,
      accentClass: "bg-meraki-teal/10 text-meraki-teal dark:bg-teal-950/60 dark:text-teal-300",
      link: "/admin/fees",
    },
    {
      label: "Pending Doubts",
      value: String(doubtStats.pendingCount),
      sub: `${doubtStats.resolvedCount} resolved · ${doubtStats.total} total`,
      icon: MessageSquareWarning,
      accentClass:
        doubtStats.pendingCount > 0
          ? "bg-amber-100 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300"
          : "bg-meraki-soft-lavender text-meraki-lavender dark:bg-purple-950/60 dark:text-purple-300",
      link: "/admin/queries",
    },
  ];

  return (
    <div className="space-y-6">
      {/* 1. Header & Quick Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="text-xl md:text-2xl font-extrabold text-meraki-deep-teal dark:text-white tracking-tight font-heading">
              Admin Dashboard
            </h1>
            <Chip
              size="sm"
              variant="flat"
              className="bg-meraki-teal/10 text-meraki-teal dark:bg-teal-950/60 dark:text-teal-300 font-mono text-[11px] font-semibold"
            >
              {todayDateFormatted}
            </Chip>
            <Chip
              size="sm"
              variant="flat"
              className="bg-slate-100 text-meraki-muted dark:bg-zinc-800 dark:text-zinc-300 text-[11px] font-semibold"
            >
              {cycleKey === "SUNDAY" ? "Sunday Off" : `${cycleKey} Cycle`}
            </Chip>
          </div>
          <p className="text-xs md:text-sm text-meraki-muted dark:text-zinc-400 mt-1">
            Live overview of attendance, fees, expenses, timetable &amp; student doubts
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button
            size="sm"
            variant="flat"
            isLoading={isRefreshing}
            onPress={handleRefreshAll}
            className="bg-slate-100 hover:bg-slate-200 text-meraki-deep-teal dark:bg-zinc-800 dark:hover:bg-zinc-700 dark:text-zinc-200 font-semibold h-9 px-3 text-xs rounded-xl"
            startContent={
              !isRefreshing ? <RefreshCw className="w-3.5 h-3.5" /> : undefined
            }
          >
            Refresh
          </Button>
          <Button
            size="sm"
            variant="flat"
            onPress={() => navigate("/admin/attendance")}
            className="bg-meraki-teal/10 hover:bg-meraki-teal/20 text-meraki-teal dark:bg-teal-950/60 dark:text-teal-300 font-semibold h-9 px-3.5 text-xs rounded-xl"
            startContent={<CalendarCheck2 className="w-3.5 h-3.5" />}
          >
            Take Attendance
          </Button>
          <Button
            size="sm"
            onPress={() => navigate("/admin/students")}
            className="bg-meraki-teal hover:bg-meraki-teal-hover text-white font-semibold h-9 px-4 text-xs rounded-xl font-heading"
            startContent={<UserPlus className="w-3.5 h-3.5" />}
          >
            Add Student
          </Button>
        </div>
      </div>

      {/* 2. Top Live KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
        {isKpiLoading
          ? Array.from({ length: 4 }).map((_, idx) => (
              <Card
                key={`kpi-skel-${idx}`}
                shadow="sm"
                className="bg-meraki-surface dark:bg-zinc-900 border-none rounded-2xl"
              >
                <CardBody className="p-4 space-y-3">
                  <div className="flex items-center justify-between">
                    <Skeleton className="h-3.5 w-24 rounded-md" />
                    <Skeleton className="w-8 h-8 rounded-xl" />
                  </div>
                  <Skeleton className="h-7 w-24 rounded-md" />
                  <Skeleton className="h-3 w-36 rounded-md" />
                </CardBody>
              </Card>
            ))
          : kpiCards.map((kpi) => {
              const Icon = kpi.icon;
              return (
                <Link key={kpi.label} to={kpi.link} className="block group">
                  <Card
                    shadow="sm"
                    className="bg-meraki-surface dark:bg-zinc-900 border-none rounded-2xl hover:shadow-md transition-all duration-200"
                  >
                    <CardBody className="p-4 flex flex-col justify-between gap-2.5">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-semibold text-meraki-muted dark:text-zinc-400 group-hover:text-meraki-deep-teal dark:group-hover:text-white transition-colors">
                          {kpi.label}
                        </span>
                        <div
                          className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 transition-transform group-hover:scale-105 ${kpi.accentClass}`}
                        >
                          <Icon className="w-4 h-4" />
                        </div>
                      </div>
                      <div>
                        <p className="text-xl sm:text-2xl font-extrabold text-meraki-deep-teal dark:text-white tracking-tight font-mono tabular-nums">
                          {kpi.value}
                        </p>
                        <p className="text-[11px] text-meraki-muted dark:text-zinc-400 mt-1 truncate">
                          {kpi.sub}
                        </p>
                      </div>
                    </CardBody>
                  </Card>
                </Link>
              );
            })}
      </div>

      {/* 3. Conditional Action Alerts Strip */}
      {actionAlerts.length > 0 && (
        <Card
          shadow="sm"
          className="bg-amber-50/70 dark:bg-amber-950/20 border-none rounded-2xl"
        >
          <CardBody className="p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-xs font-bold text-amber-800 dark:text-amber-300 shrink-0">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>Needs Attention</span>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              {actionAlerts.map((alert) => (
                <Link key={alert.id} to={alert.path}>
                  <Chip
                    size="sm"
                    color={alert.color}
                    variant="flat"
                    endContent={<ArrowRight className="w-3 h-3" />}
                    className="cursor-pointer font-semibold text-[11px] hover:opacity-85 transition-opacity"
                  >
                    {alert.label}
                  </Chip>
                </Link>
              ))}
            </div>
          </CardBody>
        </Card>
      )}

      {/* 4. Main Two-Column Insights Grid */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
        {/* Left Column: Attendance Matrix, Timetable, Class Distribution */}
        <div className="xl:col-span-7 space-y-5">
          {/* Today's Class-wise Attendance */}
          <Card shadow="sm" className="bg-meraki-surface dark:bg-zinc-900 border-none rounded-2xl">
            <CardBody className="p-5 space-y-4">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-xl bg-meraki-teal/10 text-meraki-teal dark:bg-teal-950/60 dark:text-teal-300 flex items-center justify-center">
                    <CalendarCheck2 className="w-4 h-4" />
                  </div>
                  <div>
                    <h2 className="text-sm font-bold text-meraki-deep-teal dark:text-white font-heading">
                      Today&apos;s Class-Wise Attendance
                    </h2>
                    <p className="text-[11px] text-meraki-muted dark:text-zinc-400">
                      Live attendance completion for Classes 9th–12th
                    </p>
                  </div>
                </div>
                <Button
                  size="sm"
                  variant="light"
                  onPress={() => navigate("/admin/attendance")}
                  className="text-meraki-teal dark:text-teal-300 font-semibold text-xs"
                  endContent={<ArrowRight className="w-3.5 h-3.5" />}
                >
                  Open Attendance
                </Button>
              </div>

              {isLoadingAttendance ? (
                <div className="space-y-3">
                  {Array.from({ length: 4 }).map((_, i) => (
                    <Skeleton key={`att-skel-${i}`} className="h-12 w-full rounded-xl" />
                  ))}
                </div>
              ) : attendanceStats.items.length === 0 ? (
                <p className="text-xs text-meraki-muted dark:text-zinc-400 py-4 text-center">
                  No class attendance data available yet.
                </p>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {attendanceStats.items.map((std) => {
                    const rateNum = parseAmount(std.todayRate);
                    return (
                      <Link
                        key={std.standard}
                        to="/admin/attendance"
                        className="p-3.5 rounded-xl bg-slate-50/90 dark:bg-zinc-800/60 hover:bg-slate-100/90 dark:hover:bg-zinc-800 transition-colors block space-y-2"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <div>
                            <p className="text-xs font-bold text-meraki-deep-teal dark:text-white font-heading">
                              {std.label || `Class ${std.standard}`}
                            </p>
                            <p className="text-[11px] text-meraki-muted dark:text-zinc-400 font-mono">
                              {std.enrolledCount} Enrolled
                            </p>
                          </div>
                          {std.isHoliday ? (
                            <Chip size="sm" variant="flat" color="default" className="text-[10px] font-semibold">
                              Holiday
                            </Chip>
                          ) : std.todayMarked ? (
                            <Chip size="sm" variant="flat" color="success" className="text-[10px] font-semibold">
                              {std.todayRate}
                            </Chip>
                          ) : std.enrolledCount > 0 ? (
                            <Chip size="sm" variant="flat" color="warning" className="text-[10px] font-semibold">
                              Pending
                            </Chip>
                          ) : (
                            <Chip size="sm" variant="flat" className="text-[10px]">
                              No Students
                            </Chip>
                          )}
                        </div>

                        {std.todayMarked && !std.isHoliday ? (
                          <div className="space-y-1">
                            <Progress
                              aria-label={`${std.label} attendance`}
                              size="sm"
                              value={rateNum}
                              color="success"
                            />
                            <div className="flex justify-between text-[10px] font-mono text-meraki-muted dark:text-zinc-400">
                              <span>Present: {std.todayPresent}</span>
                              <span>Absent: {std.todayAbsent}</span>
                            </div>
                          </div>
                        ) : (
                          <p className="text-[10px] text-meraki-muted dark:text-zinc-400">
                            {std.isHoliday
                              ? std.holidayReason || "No classes today"
                              : std.enrolledCount > 0
                                ? "Click to mark today's attendance"
                                : "Enroll students to track attendance"}
                          </p>
                        )}
                      </Link>
                    );
                  })}
                </div>
              )}
            </CardBody>
          </Card>

          {/* Today's Live Timetable */}
          <Card shadow="sm" className="bg-meraki-surface dark:bg-zinc-900 border-none rounded-2xl">
            <CardBody className="p-5 space-y-4">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-xl bg-meraki-soft-lavender text-meraki-lavender dark:bg-purple-950/60 dark:text-purple-300 flex items-center justify-center">
                    <Clock className="w-4 h-4" />
                  </div>
                  <div>
                    <h2 className="text-sm font-bold text-meraki-deep-teal dark:text-white font-heading">
                      Today&apos;s Class Timetable
                    </h2>
                    <p className="text-[11px] text-meraki-muted dark:text-zinc-400">
                      {isSunday
                        ? "Sunday schedule (Grand Tests / Workshops only)"
                        : `${cycleKey} Batch Schedule · 2 Daily Slots`}
                    </p>
                  </div>
                </div>
                <Button
                  size="sm"
                  variant="light"
                  onPress={() => navigate("/admin/timetable")}
                  className="text-meraki-teal dark:text-teal-300 font-semibold text-xs"
                  endContent={<ArrowRight className="w-3.5 h-3.5" />}
                >
                  Edit Slots
                </Button>
              </div>

              {isLoadingTimetable ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <Skeleton className="h-28 rounded-xl" />
                  <Skeleton className="h-28 rounded-xl" />
                </div>
              ) : isSunday ? (
                <div className="p-4 rounded-xl bg-slate-50 dark:bg-zinc-800/50 text-center">
                  <p className="text-xs font-semibold text-meraki-deep-teal dark:text-zinc-200">
                    No regular classes scheduled today (Sunday).
                  </p>
                </div>
              ) : todaySlots.length === 0 ? (
                <div className="p-4 rounded-xl bg-slate-50 dark:bg-zinc-800/50 text-center">
                  <p className="text-xs text-meraki-muted dark:text-zinc-400">
                    No timetable slots configured for {cycleKey}. Open Timetable to set subjects.
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {todaySlots.map((slot: any, idx: number) => {
                    const classesObj = slot.classes || {};
                    const activeClasses = CLASSES_ORDER.filter((cls) => classesObj[cls]);
                    return (
                      <div
                        key={slot.slotId ?? idx}
                        className="p-3.5 rounded-xl bg-slate-50/90 dark:bg-zinc-800/60 space-y-2.5"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-bold text-meraki-deep-teal dark:text-teal-300 font-heading">
                            {slot.slotLabel || `Slot ${idx + 1}`}
                            {slot.room ? ` · ${slot.room}` : ""}
                          </span>
                          <Chip
                            size="sm"
                            variant="flat"
                            className="bg-white dark:bg-zinc-700/70 text-[10px] font-mono font-semibold"
                          >
                            {slot.time || (idx === 0 ? "3:30 PM - 5:30 PM" : "5:30 PM - 7:30 PM")}
                          </Chip>
                        </div>
                        <div className="space-y-1.5">
                          {activeClasses.map((cls) => {
                            const entry = classesObj[cls];
                            return (
                              <div
                                key={cls}
                                className="flex items-start justify-between gap-2 text-[11px] py-1 border-t border-slate-200/60 dark:border-zinc-700/60 first:border-t-0"
                              >
                                <span className="font-bold text-meraki-deep-teal dark:text-white shrink-0 w-9">
                                  {cls}
                                </span>
                                <span className="text-meraki-muted dark:text-zinc-300 text-right truncate">
                                  A: {entry?.batchA || "—"} · B: {entry?.batchB || "—"}
                                </span>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </CardBody>
          </Card>

          {/* Class & Batch Strength */}
          <Card shadow="sm" className="bg-meraki-surface dark:bg-zinc-900 border-none rounded-2xl">
            <CardBody className="p-5 space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-xl bg-meraki-teal/10 text-meraki-teal dark:bg-teal-950/60 dark:text-teal-300 flex items-center justify-center">
                    <GraduationCap className="w-4 h-4" />
                  </div>
                  <div>
                    <h2 className="text-sm font-bold text-meraki-deep-teal dark:text-white font-heading">
                      Class &amp; Batch Strength
                    </h2>
                    <p className="text-[11px] text-meraki-muted dark:text-zinc-400">
                      Active enrollment distribution across standards
                    </p>
                  </div>
                </div>
                <span className="text-xs font-mono font-semibold text-meraki-muted dark:text-zinc-400">
                  Batch A: {studentStats.batchA} · Batch B: {studentStats.batchB}
                </span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {CLASSES_ORDER.map((cls) => {
                  const count = studentStats.classCounts[cls] || 0;
                  const pct =
                    studentStats.activeCount > 0
                      ? Math.round((count / studentStats.activeCount) * 100)
                      : 0;
                  return (
                    <Link
                      key={cls}
                      to="/admin/students"
                      className="p-3 rounded-xl bg-slate-50/90 dark:bg-zinc-800/60 hover:bg-slate-100 dark:hover:bg-zinc-800 transition-colors space-y-1.5"
                    >
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-bold text-meraki-deep-teal dark:text-white">
                          Class {cls}
                        </span>
                        <span className="font-mono text-[11px] text-meraki-muted dark:text-zinc-400">
                          {pct}%
                        </span>
                      </div>
                      <p className="text-lg font-extrabold font-mono text-meraki-teal dark:text-teal-300">
                        {count}
                      </p>
                    </Link>
                  );
                })}
              </div>
            </CardBody>
          </Card>
        </div>

        {/* Right Column: Finance Snapshot, Pending Doubts, Notices & Tests */}
        <div className="xl:col-span-5 space-y-5">
          {/* Finance Overview (Fees vs Expenses) */}
          <Card shadow="sm" className="bg-meraki-surface dark:bg-zinc-900 border-none rounded-2xl">
            <CardBody className="p-5 space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-xl bg-emerald-100 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300 flex items-center justify-center">
                    <Wallet className="w-4 h-4" />
                  </div>
                  <div>
                    <h2 className="text-sm font-bold text-meraki-deep-teal dark:text-white font-heading">
                      Finance Snapshot
                    </h2>
                    <p className="text-[11px] text-meraki-muted dark:text-zinc-400">
                      Fees collected vs institute expenses
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-1">
                  <Button
                    size="sm"
                    variant="light"
                    onPress={() => navigate("/admin/fees")}
                    className="text-meraki-teal dark:text-teal-300 font-semibold text-xs px-2 min-w-0"
                  >
                    Fees
                  </Button>
                  <Button
                    size="sm"
                    variant="light"
                    onPress={() => navigate("/admin/expenses")}
                    className="text-meraki-teal dark:text-teal-300 font-semibold text-xs px-2 min-w-0"
                  >
                    Expenses
                  </Button>
                </div>
              </div>

              {isLoadingFees || isLoadingExpenses ? (
                <div className="grid grid-cols-2 gap-3">
                  {Array.from({ length: 4 }).map((_, i) => (
                    <Skeleton key={`fin-skel-${i}`} className="h-16 rounded-xl" />
                  ))}
                </div>
              ) : (
                <>
                  <div className="grid grid-cols-2 gap-3">
                    <div className="p-3 rounded-xl bg-emerald-50/70 dark:bg-emerald-950/30">
                      <p className="text-[11px] text-meraki-muted dark:text-zinc-400">
                        Fees Collected ({financeStats.paidCount})
                      </p>
                      <p className="text-base font-extrabold font-mono text-emerald-700 dark:text-emerald-300 mt-0.5">
                        {formatINR(financeStats.collected)}
                      </p>
                    </div>
                    <div className="p-3 rounded-xl bg-amber-50/70 dark:bg-amber-950/30">
                      <p className="text-[11px] text-meraki-muted dark:text-zinc-400">
                        Pending Dues ({financeStats.totalPendingRecords})
                      </p>
                      <p className="text-base font-extrabold font-mono text-amber-700 dark:text-amber-300 mt-0.5">
                        {formatINR(financeStats.pendingDues)}
                      </p>
                    </div>
                    <div className="p-3 rounded-xl bg-slate-50 dark:bg-zinc-800/60">
                      <p className="text-[11px] text-meraki-muted dark:text-zinc-400">
                        Total Expenses ({financeStats.expenseEntries})
                      </p>
                      <p className="text-base font-extrabold font-mono text-meraki-deep-teal dark:text-white mt-0.5">
                        {formatINR(financeStats.totalExpenses)}
                      </p>
                    </div>
                    <div className="p-3 rounded-xl bg-meraki-teal/10 dark:bg-teal-950/40">
                      <p className="text-[11px] text-meraki-muted dark:text-zinc-400">
                        Net Balance
                      </p>
                      <p
                        className={`text-base font-extrabold font-mono mt-0.5 ${
                          financeStats.netBalance >= 0
                            ? "text-meraki-teal dark:text-teal-300"
                            : "text-rose-600 dark:text-rose-400"
                        }`}
                      >
                        {financeStats.netBalance >= 0 ? "+" : "-"}
                        {formatINR(Math.abs(financeStats.netBalance))}
                      </p>
                    </div>
                  </div>

                  {financeStats.recentExpenses.length > 0 && (
                    <div className="space-y-1.5 pt-1">
                      <p className="text-[11px] font-semibold uppercase tracking-wider text-meraki-muted dark:text-zinc-400 flex items-center gap-1.5">
                        <Receipt className="w-3.5 h-3.5" /> Recent Expenses
                      </p>
                      {financeStats.recentExpenses.map((exp) => (
                        <div
                          key={exp.id}
                          className="flex items-center justify-between text-xs py-1.5 px-2.5 rounded-lg bg-slate-50/70 dark:bg-zinc-800/50"
                        >
                          <span className="truncate font-medium text-meraki-deep-teal dark:text-zinc-200 pr-2">
                            {exp.title}
                          </span>
                          <span className="font-mono font-bold text-meraki-deep-teal dark:text-white shrink-0">
                            {formatINR(parseAmount(exp.amount))}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </>
              )}
            </CardBody>
          </Card>

          {/* Pending Student Doubts Queue */}
          <Card shadow="sm" className="bg-meraki-surface dark:bg-zinc-900 border-none rounded-2xl">
            <CardBody className="p-5 space-y-3.5">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-xl bg-amber-100 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300 flex items-center justify-center">
                    <MessageSquareWarning className="w-4 h-4" />
                  </div>
                  <div>
                    <h2 className="text-sm font-bold text-meraki-deep-teal dark:text-white font-heading">
                      Pending Doubts Queue
                    </h2>
                    <p className="text-[11px] text-meraki-muted dark:text-zinc-400">
                      {doubtStats.pendingCount} waiting for answer
                    </p>
                  </div>
                </div>
                <Button
                  size="sm"
                  variant="light"
                  onPress={() => navigate("/admin/queries")}
                  className="text-meraki-teal dark:text-teal-300 font-semibold text-xs"
                  endContent={<ArrowRight className="w-3.5 h-3.5" />}
                >
                  Answer All
                </Button>
              </div>

              {isLoadingDoubts ? (
                <div className="space-y-2.5">
                  <Skeleton className="h-14 rounded-xl" />
                  <Skeleton className="h-14 rounded-xl" />
                </div>
              ) : doubtStats.pendingQueue.length === 0 ? (
                <div className="p-4 rounded-xl bg-emerald-50/60 dark:bg-emerald-950/20 flex items-center gap-2.5 text-xs text-emerald-700 dark:text-emerald-300 font-medium">
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                  <span>All student doubts are resolved!</span>
                </div>
              ) : (
                <div className="space-y-2">
                  {doubtStats.pendingQueue.map((q) => (
                    <Link
                      key={q.id}
                      to="/admin/queries"
                      className="block p-3 rounded-xl bg-slate-50/90 dark:bg-zinc-800/60 hover:bg-slate-100 dark:hover:bg-zinc-800 transition-colors space-y-1"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-bold text-meraki-deep-teal dark:text-white truncate">
                          {q.studentName || "Student"}
                          {q.rollNo ? ` · Roll ${q.rollNo}` : ""}
                        </span>
                        <Chip size="sm" variant="flat" color="warning" className="text-[10px] font-semibold">
                          {q.subject}
                        </Chip>
                      </div>
                      <p className="text-[11px] text-meraki-muted dark:text-zinc-400 line-clamp-1">
                        {q.question}
                      </p>
                    </Link>
                  ))}
                </div>
              )}
            </CardBody>
          </Card>

          {/* Recent Announcements & Tests */}
          <Card shadow="sm" className="bg-meraki-surface dark:bg-zinc-900 border-none rounded-2xl">
            <CardBody className="p-5 space-y-4">
              {/* Recent Notices */}
              <div className="space-y-2.5">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 text-xs font-bold text-meraki-deep-teal dark:text-white font-heading">
                    <Bell className="w-4 h-4 text-meraki-teal" />
                    <span>Recent Notices ({announcements.length})</span>
                  </div>
                  <Link
                    to="/admin/announcements"
                    className="text-[11px] font-semibold text-meraki-teal dark:text-teal-300 hover:underline"
                  >
                    Manage
                  </Link>
                </div>

                {isLoadingAnnouncements ? (
                  <Skeleton className="h-12 rounded-xl" />
                ) : recentAnnouncements.length === 0 ? (
                  <p className="text-[11px] text-meraki-muted dark:text-zinc-400">
                    No announcements published yet.
                  </p>
                ) : (
                  <div className="space-y-1.5">
                    {recentAnnouncements.map((notice) => (
                      <Link
                        key={notice.id}
                        to="/admin/announcements"
                        className="flex items-center justify-between gap-2 p-2.5 rounded-xl bg-slate-50/80 dark:bg-zinc-800/50 hover:bg-slate-100 dark:hover:bg-zinc-800 transition-colors"
                      >
                        <div className="min-w-0">
                          <p className="text-xs font-semibold text-meraki-deep-teal dark:text-zinc-100 truncate">
                            {notice.title}
                          </p>
                          <p className="text-[10px] text-meraki-muted dark:text-zinc-400 font-mono">
                            {formatDateDMY(notice.date || notice.createdAt)}
                          </p>
                        </div>
                        {notice.type && (
                          <Chip size="sm" variant="flat" className="text-[10px] shrink-0">
                            {notice.type}
                          </Chip>
                        )}
                      </Link>
                    ))}
                  </div>
                )}
              </div>

              {/* Recent Tests */}
              <div className="space-y-2.5 pt-2 border-t border-slate-100 dark:border-zinc-800">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 text-xs font-bold text-meraki-deep-teal dark:text-white font-heading">
                    <FileSpreadsheet className="w-4 h-4 text-meraki-lavender" />
                    <span>Recent Tests ({tests.length})</span>
                  </div>
                  <div className="flex items-center gap-2.5">
                    <Link
                      to="/admin/marks/daily"
                      className="text-[11px] font-semibold text-meraki-teal dark:text-teal-300 hover:underline"
                    >
                      C.T
                    </Link>
                    <Link
                      to="/admin/marks/grand"
                      className="text-[11px] font-semibold text-meraki-teal dark:text-teal-300 hover:underline"
                    >
                      G.T
                    </Link>
                  </div>
                </div>

                {isLoadingTests ? (
                  <Skeleton className="h-12 rounded-xl" />
                ) : recentTests.length === 0 ? (
                  <p className="text-[11px] text-meraki-muted dark:text-zinc-400">
                    No class or grand tests created yet.
                  </p>
                ) : (
                  <div className="space-y-1.5">
                    {recentTests.map((t) => {
                      const targetPath =
                        String(t.testType).toUpperCase() === "GT"
                          ? "/admin/marks/grand"
                          : "/admin/marks/daily";
                      return (
                        <Link
                          key={t.id}
                          to={targetPath}
                          className="flex items-center justify-between gap-2 p-2.5 rounded-xl bg-slate-50/80 dark:bg-zinc-800/50 hover:bg-slate-100 dark:hover:bg-zinc-800 transition-colors"
                        >
                          <div className="min-w-0">
                            <p className="text-xs font-semibold text-meraki-deep-teal dark:text-zinc-100 truncate">
                              {t.testName}
                            </p>
                            <p className="text-[10px] text-meraki-muted dark:text-zinc-400 truncate">
                              {t.subject} · {t.batch} · {formatDateDMY(t.testDate)}
                            </p>
                          </div>
                          <Chip
                            size="sm"
                            variant="flat"
                            color={String(t.testType).toUpperCase() === "GT" ? "secondary" : "primary"}
                            className="text-[10px] font-mono font-bold shrink-0"
                          >
                            {t.testType} ({t.totalMarks})
                          </Chip>
                        </Link>
                      );
                    })}
                  </div>
                )}
              </div>
            </CardBody>
          </Card>
        </div>
      </div>
    </div>
  );
}
