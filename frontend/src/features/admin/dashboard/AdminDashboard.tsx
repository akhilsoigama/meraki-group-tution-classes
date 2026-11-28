import { useMemo } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { Card, CardBody, Skeleton, Button } from "@heroui/react";
import {
  AvatarIcon,
  CalendarBoldIcon,
  EditDocumentBulkIcon,
  CopyDocumentBulkIcon,
  AddNoteBulkIcon,
  Activity,
  InfoCircleIcon,
  Notification,
  CartIcon,
  InvalidCardIcon,
  Plus,
  ArrowRightIcon,
  ShieldSecurityIcon,
  ClockCircleLinearIcon,
  LoadingIcon,
} from "@heroui/shared-icons";
import { api } from "../../../lib/api";
import { formatDateDMY } from "@meraki/shared";
import { useStudentsQuery } from "../students/students.queries";
import { useTimetableQuery } from "../timetable/timetable.queries";

export default function AdminDashboard() {
  const navigate = useNavigate();

  const {
    data: students = [],
    isLoading: isLoadingStudents,
    refetch: refetchStudents,
  } = useStudentsQuery();

  const {
    data: timetableData,
    isLoading: isLoadingTimetable,
    refetch: refetchTimetable,
  } = useTimetableQuery();

  const {
    data: announcementsRes,
    isLoading: isLoadingAnnouncements,
    refetch: refetchAnnouncements,
  } = useQuery({
    queryKey: ["announcements", "list"],
    queryFn: () => api.announcements.list(),
    staleTime: 1000 * 60 * 5,
  });

  const {
    data: expensesRes,
    isLoading: isLoadingExpenses,
    refetch: refetchExpenses,
  } = useQuery({
    queryKey: ["expenses", "list"],
    queryFn: () => api.expenses.list(),
    staleTime: 1000 * 60 * 5,
  });

  const extraStats = useMemo(() => {
    let noticesCount = 0;
    if (announcementsRes?.success && Array.isArray(announcementsRes.data)) {
      noticesCount = announcementsRes.data.length;
    }

    let expensesTotal = 0;
    if (expensesRes?.success) {
      if (Array.isArray(expensesRes.data)) {
        expensesTotal = expensesRes.data.reduce(
          (sum: number, item: any) =>
            sum + (parseFloat(String(item.amount).replace(/[^0-9.]/g, "")) || 0),
          0
        );
      } else if ((expensesRes as any)?.totalAmount) {
        const cleaned = String((expensesRes as any).totalAmount).replace(/[^0-9.]/g, "");
        expensesTotal = parseFloat(cleaned) || 0;
      }
    }

    return {
      announcementsCount: noticesCount,
      monthlyExpenses: expensesTotal,
    };
  }, [announcementsRes, expensesRes]);

  const isLoadingExtra = isLoadingAnnouncements || isLoadingExpenses;

  const handleRefreshAll = async () => {
    await Promise.allSettled([
      refetchStudents(),
      refetchTimetable(),
      refetchAnnouncements(),
      refetchExpenses(),
    ]);
  };

  const loading = isLoadingStudents || isLoadingTimetable || isLoadingExtra;

  // Active day cycle calculation
  const now = new Date();
  const day = now.getDay();
  const isSunday = day === 0;
  const isTTS = day === 2 || day === 4 || day === 6;
  const cycleKey: "MWF" | "TTS" | "SUNDAY" = isSunday ? "SUNDAY" : isTTS ? "TTS" : "MWF";

  const activeCycleSlots =
    timetableData && typeof timetableData === "object"
      ? (cycleKey === "TTS" ? (timetableData as any).TTS : (timetableData as any).MWF) || []
      : [];

  const todaySlots =
    activeCycleSlots.length > 0
      ? activeCycleSlots
      : [
        {
          slotId: 1,
          slotLabel: "Slot 1 (Afternoon)",
          time: "3:30 PM - 5:30 PM",
          classes: {
            "10th": { batchA: "Mathematics", batchB: "Science (Physics / Chem)" },
          },
        },
        {
          slotId: 2,
          slotLabel: "Slot 2 (Evening)",
          time: "5:30 PM - 7:30 PM",
          classes: {
            "10th": { batchA: "Social Science (S.S)", batchB: "English" },
          },
        },
      ];

  // Today formatted label (e.g. "28-11-2026 (Saturday)")
  const todayDateFormatted = `${formatDateDMY(new Date())} (${new Intl.DateTimeFormat("en-IN", {
    weekday: "long",
  }).format(new Date())})`;

  const kpiStats = [
    {
      label: "Enrolled Students",
      value: `${students.length}`,
      desc: "Batches A & B (Classes 9th–12th)",
      icon: AvatarIcon,
      trend: "Live Database Count",
      accent: "teal",
      link: "/admin/students",
    },
    {
      label: "Today's Schedule",
      value: isSunday ? "Holiday" : `${todaySlots.length} Slots`,
      desc: `${cycleKey} Batch Schedule`,
      icon: CalendarBoldIcon,
      trend: "Synced with students",
      accent: "lavender",
      link: "/admin/timetable",
    },
    {
      label: "Institute Notices",
      value: `${extraStats.announcementsCount} Active`,
      desc: "Live announcements & alerts",
      icon: Notification,
      trend: "Broadcast active",
      accent: "warning",
      link: "/admin/announcements",
    },
    {
      label: "Recorded Expenses",
      value: `₹${extraStats.monthlyExpenses.toLocaleString("en-IN")}`,
      desc: "Rent, power & institute ops",
      icon: Activity,
      trend: "Current Month Ledger",
      accent: "teal",
      link: "/admin/expenses",
    },
  ];

  const academicModules = [
    {
      label: "Student Directory",
      path: "/admin/students",
      icon: AvatarIcon,
      desc: "Enrollments & Batch A/B profiles",
    },
    {
      label: "Timetable (Slots)",
      path: "/admin/timetable",
      icon: CalendarBoldIcon,
      desc: "MWF / TTS daily slot schedules",
    },
    {
      label: "Daily Test Marks (C.T)",
      path: "/admin/marks/daily",
      icon: Activity,
      desc: "Class tests with ± performance remark",
    },
    {
      label: "General Test Marks (G.T)",
      path: "/admin/marks/grand",
      icon: Activity,
      desc: "Comprehensive term evaluations & ranks",
    },
    {
      label: "Marksheets",
      path: "/admin/marksheets",
      icon: CopyDocumentBulkIcon,
      desc: "Official student report cards",
    },
  ];

  const resourceModules = [
    {
      label: "Worksheets (Class-Ch)",
      path: "/admin/worksheets",
      icon: EditDocumentBulkIcon,
      desc: "Chapter-wise PDF practice library",
    },
    {
      label: "Revision Material",
      path: "/admin/revision",
      icon: AddNoteBulkIcon,
      desc: "Formula sheets, key points & notes",
    },
    {
      label: "Test Papers",
      path: "/admin/test-papers",
      icon: CopyDocumentBulkIcon,
      desc: "Question papers & model solutions",
    },
  ];

  const operationModules = [
    {
      label: "Student Doubts",
      path: "/admin/queries",
      icon: InfoCircleIcon,
      desc: "Answer questions asked by students",
    },
    {
      label: "Announcements",
      path: "/admin/announcements",
      icon: Notification,
      desc: "Holiday alerts, exams & notices",
    },
    {
      label: "Expenses",
      path: "/admin/expenses",
      icon: CartIcon,
      desc: "Rent, power, utilities & ops logs",
    },
    {
      label: "Fees Collection",
      path: "/admin/fees",
      icon: InvalidCardIcon,
      desc: "UPI receipts, dues & fee registers",
    },
  ];

  return (
    <div className="space-y-7">
      {/* 1. Header Banner & Quick Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-3 border-b border-slate-200/80 dark:border-zinc-800">
        <div>
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="text-xl md:text-2xl font-extrabold text-meraki-deep-teal dark:text-white tracking-tight font-heading">
              Admin Dashboard
            </h1>
            <span className="px-2.5 py-0.5 rounded-full bg-meraki-teal/10 text-meraki-teal dark:bg-teal-950/60 dark:text-teal-300 text-[11px] font-mono font-semibold">
              {todayDateFormatted}
            </span>
          </div>
          <p className="text-xs md:text-sm text-meraki-muted dark:text-zinc-400 mt-1">
            Overview and daily institute operations
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button
            size="sm"
            variant="flat"
            onPress={handleRefreshAll}
            isLoading={loading}
            className="bg-slate-100 hover:bg-slate-200 text-meraki-deep-teal dark:bg-zinc-800 dark:text-zinc-200 font-semibold h-9 px-3 text-xs rounded-xl border-none shadow-xs dark:shadow-none"
            startContent={!loading && <LoadingIcon width={14} height={14} className="w-3.5 h-3.5" />}
          >
            Refresh
          </Button>
          <Button
            size="sm"
            variant="flat"
            onPress={() => navigate("/admin/timetable")}
            className="bg-slate-100 hover:bg-slate-200 text-meraki-deep-teal dark:bg-zinc-800 dark:text-zinc-200 font-semibold h-9 px-3.5 text-xs rounded-xl border-none shadow-xs dark:shadow-none"
            startContent={<ClockCircleLinearIcon width={14} height={14} className="w-3.5 h-3.5" />}
          >
            Timetable
          </Button>
          <Button
            size="sm"
            onPress={() => navigate("/admin/students")}
            className="bg-meraki-teal hover:bg-meraki-teal-hover text-white font-semibold shadow-xs h-9 px-4 text-xs rounded-xl font-heading border-none"
            startContent={<Plus width={14} height={14} fill="currentColor" className="w-3.5 h-3.5" />}
          >
            Add Student
          </Button>
        </div>
      </div>

      {/* 2. KPI Metrics Strip with HeroUI Skeleton */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        {loading
          ? Array.from({ length: 4 }).map((_, idx) => (
            <Card
              key={`kpi-skel-${idx}`}
              shadow="none"
              className="bg-meraki-surface dark:bg-zinc-900 border-none rounded-2xl p-1 shadow-xs dark:shadow-none"
            >
              <CardBody className="p-4 flex flex-col justify-between h-32 gap-3">
                <div className="flex items-center justify-between">
                  <Skeleton className="h-4 w-28 rounded-md" />
                  <Skeleton className="w-8 h-8 rounded-lg" />
                </div>
                <div className="space-y-1.5">
                  <Skeleton className="h-7 w-20 rounded-md" />
                  <Skeleton className="h-3 w-36 rounded-md" />
                </div>
              </CardBody>
            </Card>
          ))
          : kpiStats.map((stat, idx) => {
            const Icon = stat.icon;
            return (
              <Link key={idx} to={stat.link} className="block group">
                <Card
                  shadow="none"
                  className="bg-meraki-surface dark:bg-zinc-900 border border-slate-200/80 dark:border-zinc-800 hover:border-meraki-teal/40 dark:hover:border-teal-500/40 rounded-2xl p-1 shadow-xs dark:shadow-none hover:shadow-md transition-all duration-200"
                >
                  <CardBody className="p-3 sm:p-4 flex flex-col justify-between min-h-[100px] sm:min-h-[116px] overflow-visible">
                    <div className="flex items-center justify-between gap-1.5">
                      <span className="text-[11px] sm:text-xs font-semibold text-meraki-muted dark:text-zinc-400 group-hover:text-meraki-deep-teal dark:group-hover:text-white transition-colors truncate">
                        {stat.label}
                      </span>
                      <div
                        className={`w-7 h-7 sm:w-8 sm:h-8 rounded-lg flex items-center justify-center shrink-0 transition-transform group-hover:scale-110 ${stat.accent === "lavender"
                            ? "bg-meraki-soft-lavender text-meraki-lavender"
                            : stat.accent === "warning"
                              ? "bg-amber-100 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300"
                              : "bg-meraki-teal/10 text-meraki-teal"
                          }`}
                      >
                        <Icon width={15} height={15} fill="currentColor" className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                      </div>
                    </div>
                    <div className="mt-1.5">
                      <p className="text-lg sm:text-2xl font-extrabold text-meraki-deep-teal dark:text-white tracking-tight font-heading truncate">
                        {stat.value}
                      </p>
                      <div className="flex items-center justify-between mt-0.5 text-[10px] sm:text-[11px]">
                        <span className="text-meraki-muted dark:text-zinc-400 truncate">
                          {stat.desc}
                        </span>
                        <span className="hidden sm:inline text-meraki-teal font-semibold shrink-0 ml-2 group-hover:underline">
                          {stat.trend}
                        </span>
                      </div>
                    </div>
                  </CardBody>
                </Card>
              </Link>
            );
          })}
      </div>

      {/* 3. Today's Live Schedule Overview Card */}
      <Card
        shadow="none"
        className="bg-gradient-to-r from-meraki-teal/5 via-meraki-surface to-meraki-soft-lavender/30 dark:from-zinc-900 dark:via-zinc-900 dark:to-zinc-800/60 border border-slate-200/80 dark:border-zinc-800 rounded-2xl p-1 shadow-xs dark:shadow-none"
      >
        <CardBody className="p-4 sm:p-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-xl bg-meraki-teal/15 text-meraki-teal flex items-center justify-center">
                <ClockCircleLinearIcon width={16} height={16} className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-meraki-deep-teal dark:text-white font-heading">
                  Today's Live Class Matrix
                </h3>
                <p className="text-xs text-meraki-muted dark:text-zinc-400">
                  Active Cycle:{" "}
                  <span className="font-semibold text-meraki-teal">
                    {cycleKey === "SUNDAY"
                      ? "Sunday (No scheduled classes)"
                      : `${cycleKey} Schedule (Slots 1 & 2)`}
                  </span>
                </p>
              </div>
            </div>

            <Button
              size="sm"
              variant="flat"
              onPress={() => navigate("/admin/timetable")}
              className="bg-white/80 hover:bg-white dark:bg-zinc-800 text-meraki-deep-teal dark:text-white font-semibold text-xs rounded-xl border-none shadow-xs dark:shadow-none h-8"
              endContent={<ArrowRightIcon width={14} height={14} className="w-3.5 h-3.5" />}
            >
              View Full Timetable
            </Button>
          </div>

          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {Array.from({ length: 2 }).map((_, i) => (
                <div
                  key={`slot-skel-${i}`}
                  className="p-3.5 rounded-xl bg-white/70 dark:bg-zinc-800/50 border-none space-y-2"
                >
                  <Skeleton className="h-3.5 w-24 rounded-md" />
                  <Skeleton className="h-4 w-32 rounded-md" />
                  <Skeleton className="h-3 w-20 rounded-md" />
                </div>
              ))}
            </div>
          ) : todaySlots.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {todaySlots.map((slot: any, sIdx: number) => (
                <Link
                  key={sIdx}
                  to="/admin/timetable"
                  className="p-4 rounded-xl bg-white/80 dark:bg-zinc-800/70 border border-slate-200/60 dark:border-zinc-700/60 flex flex-col justify-between gap-2.5 shadow-2xs dark:shadow-none hover:shadow-md hover:border-meraki-teal/40 transition-all group cursor-pointer"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-meraki-deep-teal dark:text-teal-300 font-heading group-hover:text-meraki-teal transition-colors">
                      {slot.slotLabel || `Slot ${sIdx + 1} (${sIdx === 0 ? "Afternoon" : "Evening"})`}
                    </span>
                    <span className="text-[11px] font-semibold text-meraki-muted dark:text-zinc-400 bg-slate-100 dark:bg-zinc-700/60 px-2.5 py-0.5 rounded-md font-mono">
                      {slot.time || (sIdx === 0 ? "3:30 PM - 5:30 PM" : "5:30 PM - 7:30 PM")}
                    </span>
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-meraki-deep-teal dark:text-white truncate font-heading">
                      {slot.classes?.["10th"]?.batchA || "Mathematics"} &bull; Class 10th
                    </p>
                    <p className="text-xs text-meraki-muted dark:text-zinc-400 mt-1 truncate">
                      Batch A: {slot.classes?.["10th"]?.batchA || "Mathematics"} | Batch B:{" "}
                      {slot.classes?.["10th"]?.batchB || "Science (Physics / Chem)"}
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          ) : (
            <div className="py-4 text-center rounded-xl bg-white/50 dark:bg-zinc-800/40 border-none">
              <p className="text-xs text-meraki-muted font-heading">
                Timetable is synced. Click "View Full Timetable" to configure slots.
              </p>
            </div>
          )}
        </CardBody>
      </Card>


      {/* 4. Academic Operations Section */}
      <div className="space-y-3.5">
        <div className="flex flex-wrap items-center gap-2">
          <ShieldSecurityIcon width={16} height={16} className="w-4 h-4 text-meraki-teal" />
          <h2 className="text-xs font-bold uppercase tracking-wider text-meraki-muted dark:text-zinc-400 font-heading">
            Academic Operations
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {academicModules.map((item) => {
            const Icon = item.icon;
            return (
              <Link key={item.path} to={item.path} className="group block">
                <Card
                  shadow="none"
                  className="bg-meraki-surface dark:bg-zinc-900 border border-slate-200/80 dark:border-zinc-800 hover:border-meraki-teal/40 dark:hover:border-teal-500/40 rounded-2xl p-1 shadow-xs dark:shadow-none hover:shadow-md transition-all duration-200"
                >
                  <CardBody className="p-3.5 sm:p-4 flex flex-col justify-between min-h-[108px] sm:min-h-[120px] gap-2.5 overflow-visible">
                    <div className="flex items-start justify-between">
                      <div className="p-2.5 rounded-xl bg-meraki-teal/10 text-meraki-teal dark:bg-teal-950/60 dark:text-teal-300 group-hover:scale-105 transition-transform">
                        <Icon width={18} height={18} fill="currentColor" className="w-4.5 h-4.5" />
                      </div>
                      <ArrowRightIcon
                        width={16}
                        height={16}
                        className="w-4 h-4 text-meraki-muted group-hover:text-meraki-teal group-hover:translate-x-0.5 transition-all"
                      />
                    </div>
                    <div>
                      <h3 className="font-bold text-xs sm:text-sm text-meraki-deep-teal dark:text-white group-hover:text-meraki-teal transition-colors font-heading truncate">
                        {item.label}
                      </h3>
                      <p className="text-[10px] sm:text-[11px] text-meraki-muted dark:text-zinc-400 mt-0.5 truncate">
                        {item.desc}
                      </p>
                    </div>
                  </CardBody>
                </Card>
              </Link>
            );
          })}
        </div>
      </div>

      {/* 5. Study & Practice Bank Section */}
      <div className="space-y-3.5">
        <div className="flex flex-wrap items-center gap-2">
          <AddNoteBulkIcon width={16} height={16} className="w-4 h-4 text-meraki-lavender" />
          <h2 className="text-xs font-bold uppercase tracking-wider text-meraki-muted dark:text-zinc-400 font-heading">
            Study & Practice Bank
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {resourceModules.map((item) => {
            const Icon = item.icon;
            return (
              <Link key={item.path} to={item.path} className="group block">
                <Card
                  shadow="none"
                  className="bg-meraki-surface dark:bg-zinc-900 border border-slate-200/80 dark:border-zinc-800 hover:border-meraki-teal/40 dark:hover:border-teal-500/40 rounded-2xl p-1 shadow-xs dark:shadow-none hover:shadow-md transition-all duration-200"
                >
                  <CardBody className="p-3.5 sm:p-4 flex flex-col justify-between min-h-[108px] sm:min-h-[120px] gap-2.5 overflow-visible">
                    <div className="flex items-start justify-between">
                      <div className="p-2.5 rounded-xl bg-meraki-soft-lavender text-meraki-lavender dark:bg-purple-950/60 dark:text-purple-300 group-hover:scale-105 transition-transform">
                        <Icon width={18} height={18} fill="currentColor" className="w-4.5 h-4.5" />
                      </div>
                      <ArrowRightIcon
                        width={16}
                        height={16}
                        className="w-4 h-4 text-meraki-muted group-hover:text-meraki-lavender group-hover:translate-x-0.5 transition-all"
                      />
                    </div>
                    <div>
                      <h3 className="font-bold text-xs sm:text-sm text-meraki-deep-teal dark:text-white group-hover:text-meraki-lavender transition-colors font-heading truncate">
                        {item.label}
                      </h3>
                      <p className="text-[10px] sm:text-[11px] text-meraki-muted dark:text-zinc-400 mt-0.5 truncate">
                        {item.desc}
                      </p>
                    </div>
                  </CardBody>
                </Card>
              </Link>
            );
          })}
        </div>
      </div>

      {/* 6. Institute Operations & Finance Section */}
      <div className="space-y-3.5">
        <div className="flex flex-wrap items-center gap-2">
          <CartIcon fill="currentColor" width={16} height={16} className="w-4 h-4 text-meraki-teal" />
          <h2 className="text-xs font-bold uppercase tracking-wider text-meraki-muted dark:text-zinc-400 font-heading">
            Institute Operations & Finance
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          {operationModules.map((item) => {
            const Icon = item.icon;
            return (
              <Link key={item.path} to={item.path} className="group block">
                <Card
                  shadow="none"
                  className="bg-meraki-surface dark:bg-zinc-900 border border-slate-200/80 dark:border-zinc-800 hover:border-meraki-teal/40 dark:hover:border-teal-500/40 rounded-2xl p-1 shadow-xs dark:shadow-none hover:shadow-md transition-all duration-200"
                >
                  <CardBody className="p-3.5 sm:p-4 flex flex-col justify-between min-h-[108px] sm:min-h-[120px] gap-2.5 overflow-visible">
                    <div className="flex items-start justify-between">
                      <div className="p-2.5 rounded-xl bg-meraki-teal/10 text-meraki-teal dark:bg-teal-950/60 dark:text-teal-300 group-hover:scale-105 transition-transform">
                        <Icon width={18} height={18} fill="currentColor" className="w-4.5 h-4.5" />
                      </div>
                      <ArrowRightIcon
                        width={16}
                        height={16}
                        className="w-4 h-4 text-meraki-muted group-hover:text-meraki-teal group-hover:translate-x-0.5 transition-all"
                      />
                    </div>
                    <div>
                      <h3 className="font-bold text-xs sm:text-sm text-meraki-deep-teal dark:text-white group-hover:text-meraki-teal transition-colors font-heading truncate">
                        {item.label}
                      </h3>
                      <p className="text-[10px] sm:text-[11px] text-meraki-muted dark:text-zinc-400 mt-0.5 truncate">
                        {item.desc}
                      </p>
                    </div>
                  </CardBody>
                </Card>
              </Link>
            );
          })}
        </div>
      </div>
    </div>
  );
}
