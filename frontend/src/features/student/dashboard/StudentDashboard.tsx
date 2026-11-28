import React from "react";
import { Link, useNavigate } from "react-router-dom";
import { Card, CardBody, Avatar, Button, Skeleton } from "@heroui/react";
import {
  CalendarDays,
  FileText,
  Award,
  HelpCircle,
  CreditCard,
  ArrowRight,
  Clock,
  BookOpen,
  Bell,
  CalendarCheck,
  FileSpreadsheet,
  GraduationCap,
  Sparkles,
  RefreshCw,
  TrendingUp,
  ShieldCheck,
  CheckCircle2,
} from "lucide-react";
import { getSession } from "../../../lib/auth";
import { useStudentDashboardQuery } from "./dashboard.queries";

export default function StudentDashboard() {
  const navigate = useNavigate();
  const { user } = getSession();

  const studentClass = user?.className || "10th";
  const studentBatch = user?.batch || "Batch A";
  const studentName = user?.name || "Student";
  const studentRoll = user?.rollNo || "1001";
  const studentId = user?.id || 1;

  const {
    data: summaryData,
    isLoading: loading,
    refetch: loadDashboardData,
  } = useStudentDashboardQuery({
    studentId: Number(studentId),
    className: studentClass,
    batch: studentBatch,
  });

  const stats = summaryData || {
    attendanceRate: "94%",
    classesAttended: 24,
    totalClasses: 26,
    liveSlot1: "Mathematics",
    liveSlot2: "Science",
    activeCycle: "MWF",
    worksheetsCount: 8,
    latestTestScore: "23.5 / 25",
    latestTestName: "Ch 2: Polynomials (C.T)",
    latestAnnouncement: "Grand Test on Ch 1 to 3 scheduled for this Sunday.",
  };

  // 4 Core Student KPIs (Matching Admin Dashboard's Metric Strip)
  const studentKpiMetrics = [
    {
      label: "Attendance Rate",
      value: stats.attendanceRate,
      desc: `${stats.classesAttended} of ${stats.totalClasses} Lectures`,
      icon: CalendarCheck,
      trend: "Good Standing",
      accent: "teal",
      link: "/student/attendance",
    },
    {
      label: "Today's Schedule",
      value: stats.activeCycle === "SUNDAY" ? "Sunday Off" : "2 Live Slots",
      desc: `${stats.activeCycle} Batch • 3:30 PM & 5:30 PM`,
      icon: Clock,
      trend: "Classes on Track",
      accent: "lavender",
      link: "/student/timetable",
    },
    {
      label: "Latest Test Score",
      value: stats.latestTestScore,
      desc: stats.latestTestName,
      icon: Award,
      trend: "View Marks",
      accent: "teal",
      link: "/student/marks",
    },
    {
      label: "Practice Bank",
      value: `${stats.worksheetsCount} Sheets`,
      desc: `Class ${studentClass} Study Library`,
      icon: BookOpen,
      trend: "Open Sheets",
      accent: "warning",
      link: "/student/worksheets",
    },
  ];

  const studyModules = [
    {
      label: `Class ${studentClass} Worksheets`,
      path: "/student/worksheets",
      icon: FileText,
      desc: "Chapter-wise practice sheets and homework",
    },
    {
      label: "Revision Notes",
      path: "/student/revision",
      icon: BookOpen,
      desc: "Key summaries, formulas & quick notes",
    },
    {
      label: "Test Papers",
      path: "/student/test-papers",
      icon: FileText,
      desc: "Previous year questions & model papers",
    },
  ];

  const recordModules = [
    {
      label: "Test Marks & Remarks",
      path: "/student/marks",
      icon: Award,
      desc: "Check your test scores and teacher feedback",
    },
    {
      label: "Ask a Doubt",
      path: "/student/queries",
      icon: HelpCircle,
      desc: "Direct help from your Meraki teachers",
    },
    {
      label: "Announcements",
      path: "/student/announcements",
      icon: Bell,
      desc: "Class alerts, holidays & schedule updates",
    },
    {
      label: "Attendance Calendar",
      path: "/student/attendance",
      icon: CalendarCheck,
      desc: `${stats.attendanceRate} present • View monthly breakdown`,
    },
    {
      label: "Fee Receipts",
      path: "/student/fees",
      icon: CreditCard,
      desc: "Instant fee receipts & transaction history",
    },
  ];

  return (
    <div className="space-y-7">
      {/* 1. Student Identity Dossier Header */}
      <div className="bg-meraki-surface dark:bg-zinc-900 border-none rounded-2xl p-5 sm:p-6 shadow-xs dark:shadow-none">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-5">
          <div className="flex items-center gap-4">
            <Avatar
              name={studentName}
              size="lg"
              className="bg-meraki-teal/15 text-meraki-teal font-bold text-lg dark:bg-teal-950/80 dark:text-teal-300 w-14 h-14 border-none shadow-xs"
            />
            <div>
              <h1 className="text-xl sm:text-2xl font-bold text-meraki-deep-teal dark:text-white tracking-tight font-heading">
                Welcome back, {studentName}!
              </h1>
              <div className="flex items-center gap-2 text-xs sm:text-sm text-meraki-muted dark:text-zinc-400 mt-1 flex-wrap">
                <span className="font-semibold text-meraki-deep-teal dark:text-white">Class {studentClass}</span>
                <span>•</span>
                <span>{studentBatch}</span>
                <span>•</span>
                <span className="font-mono">Roll #{studentRoll}</span>
                <span>•</span>
                <Link
                  to="/student/attendance"
                  className="text-meraki-teal font-bold hover:underline inline-flex items-center gap-1"
                >
                  <CheckCircle2 size={13} />
                  <span>{stats.attendanceRate} Attendance</span>
                </Link>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 pt-2 md:pt-0">
            <Button
              size="sm"
              variant="flat"
              onPress={() => loadDashboardData()}
              isLoading={loading}
              className="bg-slate-100 hover:bg-slate-200 text-meraki-deep-teal dark:bg-zinc-800 dark:text-zinc-200 font-semibold h-9 px-3 text-xs rounded-xl border-none shadow-xs dark:shadow-none"
              startContent={!loading && <RefreshCw size={14} />}
            >
              Refresh
            </Button>
            <Button
              size="sm"
              variant="flat"
              onPress={() => navigate("/student/timetable")}
              className="bg-slate-100 hover:bg-slate-200 text-meraki-deep-teal dark:bg-zinc-800 dark:text-zinc-200 font-semibold h-9 px-3.5 text-xs rounded-xl border-none shadow-xs dark:shadow-none"
              startContent={<Clock size={14} />}
            >
              Schedule
            </Button>
            <Button
              size="sm"
              onPress={() => navigate("/student/queries")}
              className="bg-meraki-teal hover:bg-meraki-teal-hover text-white font-semibold shadow-xs h-9 px-4 text-xs rounded-xl font-heading border-none"
              startContent={<HelpCircle size={14} />}
            >
              Ask Doubt
            </Button>
          </div>
        </div>
      </div>

      {/* 2. 4-Card KPI Metrics Strip (Just Like Admin Dashboard) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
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
          : studentKpiMetrics.map((stat, idx) => {
              const Icon = stat.icon;
              return (
                <Link key={idx} to={stat.link} className="block group">
                  <Card
                    shadow="none"
                    className="bg-meraki-surface dark:bg-zinc-900 border-none rounded-2xl p-1 shadow-xs dark:shadow-none hover:shadow-md transition-all duration-200"
                  >
                    <CardBody className="p-4 flex flex-col justify-between h-32">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-semibold text-meraki-muted dark:text-zinc-400 group-hover:text-meraki-deep-teal dark:group-hover:text-white transition-colors font-heading">
                          {stat.label}
                        </span>
                        <div
                          className={`w-8 h-8 rounded-lg flex items-center justify-center transition-transform group-hover:scale-110 ${
                            stat.accent === "lavender"
                              ? "bg-meraki-soft-lavender text-meraki-lavender dark:bg-purple-950/60 dark:text-purple-300"
                              : stat.accent === "warning"
                              ? "bg-amber-100 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300"
                              : "bg-meraki-teal/10 text-meraki-teal dark:bg-teal-950/60 dark:text-teal-300"
                          }`}
                        >
                          <Icon size={16} />
                        </div>
                      </div>
                      <div className="mt-2">
                        <p className="text-2xl font-extrabold text-meraki-deep-teal dark:text-white tracking-tight font-heading">
                          {stat.value}
                        </p>
                        <div className="flex items-center justify-between mt-1 text-[11px]">
                          <span className="text-meraki-muted dark:text-zinc-400 truncate">
                            {stat.desc}
                          </span>
                          <span className="text-meraki-teal font-semibold shrink-0 ml-2 group-hover:underline">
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

      {/* 3. Today's Live Class Schedule (Admin-Grade Gradient Card) */}
      <Card
        shadow="none"
        className="bg-gradient-to-r from-meraki-teal/5 via-meraki-surface to-meraki-soft-lavender/30 dark:from-zinc-900 dark:via-zinc-900 dark:to-zinc-800/60 border-none rounded-2xl p-1 shadow-xs dark:shadow-none"
      >
        <CardBody className="p-4 sm:p-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-xl bg-meraki-teal/15 text-meraki-teal flex items-center justify-center">
                <Clock size={16} />
              </div>
              <div>
                <h3 className="text-sm font-bold text-meraki-deep-teal dark:text-white font-heading">
                  Today's Live Classes (Class {studentClass} • {studentBatch})
                </h3>
                <p className="text-xs text-meraki-muted dark:text-zinc-400">
                  Active Cycle:{" "}
                  <span className="font-semibold text-meraki-teal">
                    {stats.activeCycle === "SUNDAY"
                      ? "Sunday (No scheduled lectures)"
                      : `${stats.activeCycle} Schedule (Slots 1 & 2)`}
                  </span>
                </p>
              </div>
            </div>

            <Button
              size="sm"
              variant="flat"
              onPress={() => navigate("/student/timetable")}
              className="bg-white/80 hover:bg-white dark:bg-zinc-800 text-meraki-deep-teal dark:text-white font-semibold text-xs rounded-xl border-none shadow-xs dark:shadow-none h-8"
              endContent={<ArrowRight size={13} />}
            >
              Full Schedule
            </Button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
            {/* Slot 1 */}
            <Link
              to="/student/timetable"
              className="p-3.5 rounded-xl bg-white/80 dark:bg-zinc-800/70 border-none flex items-start justify-between gap-4 shadow-xs dark:shadow-none hover:shadow-md transition-all group cursor-pointer"
            >
              <div className="space-y-1 min-w-0">
                <span className="inline-block px-2 py-0.5 rounded-md text-[11px] font-semibold bg-meraki-teal/10 text-meraki-teal dark:bg-teal-950/60 dark:text-teal-300 font-heading">
                  Slot 1 • 3:30 PM - 5:30 PM
                </span>
                <h4 className="text-base font-bold text-meraki-deep-teal dark:text-white pt-1 truncate font-heading group-hover:text-meraki-teal transition-colors">
                  {stats.liveSlot1}
                </h4>
                <p className="text-xs text-meraki-muted dark:text-zinc-400">
                  Room 101 • Class {studentClass} ({studentBatch})
                </p>
              </div>
              <div className="w-10 h-10 rounded-xl bg-meraki-teal/10 text-meraki-teal dark:bg-teal-950/60 dark:text-teal-300 flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
                <BookOpen size={18} />
              </div>
            </Link>

            {/* Slot 2 */}
            <Link
              to="/student/timetable"
              className="p-3.5 rounded-xl bg-white/80 dark:bg-zinc-800/70 border-none flex items-start justify-between gap-4 shadow-xs dark:shadow-none hover:shadow-md transition-all group cursor-pointer"
            >
              <div className="space-y-1 min-w-0">
                <span className="inline-block px-2 py-0.5 rounded-md text-[11px] font-semibold bg-meraki-soft-lavender text-meraki-lavender dark:bg-purple-950/60 dark:text-purple-300 font-heading">
                  Slot 2 • 5:30 PM - 7:30 PM
                </span>
                <h4 className="text-base font-bold text-meraki-deep-teal dark:text-white pt-1 truncate font-heading group-hover:text-meraki-lavender transition-colors">
                  {stats.liveSlot2}
                </h4>
                <p className="text-xs text-meraki-muted dark:text-zinc-400">
                  Room 102 • Class {studentClass} ({studentBatch})
                </p>
              </div>
              <div className="w-10 h-10 rounded-xl bg-meraki-soft-lavender text-meraki-lavender dark:bg-purple-950/60 dark:text-purple-300 flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
                <GraduationCap size={18} />
              </div>
            </Link>
          </div>
        </CardBody>
      </Card>

      {/* 4. Active Announcement Banner (Pill Notice) */}
      <div className="p-3.5 sm:p-4 rounded-2xl bg-amber-50/70 dark:bg-amber-950/30 border border-amber-200/60 dark:border-amber-900/40 flex items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-8 h-8 rounded-xl bg-amber-100 text-amber-700 dark:bg-amber-900/50 dark:text-amber-300 flex items-center justify-center shrink-0">
            <Bell size={15} />
          </div>
          <div className="min-w-0">
            <span className="text-[10px] font-bold uppercase tracking-wider text-amber-800 dark:text-amber-400 font-heading">
              Notice Alert
            </span>
            <p className="text-xs font-semibold text-meraki-deep-teal dark:text-zinc-200 truncate">
              {stats.latestAnnouncement}
            </p>
          </div>
        </div>

        <Link
          to="/student/announcements"
          className="text-xs font-bold text-amber-800 dark:text-amber-300 hover:underline shrink-0 flex items-center gap-1 font-heading"
        >
          <span>View All</span>
          <ArrowRight size={13} />
        </Link>
      </div>

      {/* 5. Study Material & Practice Hub */}
      <div className="space-y-3.5">
        <div className="flex items-center gap-2">
          <BookOpen size={16} className="text-meraki-teal" />
          <h2 className="text-xs font-bold uppercase tracking-wider text-meraki-muted dark:text-zinc-400 font-heading">
            Study Material & Practice Sheets
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {studyModules.map((item) => {
            const Icon = item.icon;
            return (
              <Link key={item.path} to={item.path} className="group block">
                <Card
                  shadow="none"
                  className="bg-meraki-surface dark:bg-zinc-900 border-none rounded-2xl p-1 shadow-xs dark:shadow-none hover:shadow-md transition-all duration-200"
                >
                  <CardBody className="p-4 flex flex-col justify-between h-32">
                    <div className="flex items-start justify-between">
                      <div className="p-2.5 rounded-xl bg-meraki-teal/10 text-meraki-teal dark:bg-teal-950/60 dark:text-teal-300 group-hover:scale-105 transition-transform">
                        <Icon size={18} />
                      </div>
                      <ArrowRight
                        size={15}
                        className="text-meraki-muted group-hover:text-meraki-teal group-hover:translate-x-0.5 transition-all"
                      />
                    </div>
                    <div>
                      <h3 className="font-bold text-sm text-meraki-deep-teal dark:text-white group-hover:text-meraki-teal transition-colors font-heading">
                        {item.label}
                      </h3>
                      <p className="text-[11px] text-meraki-muted dark:text-zinc-400 mt-0.5 truncate">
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

      {/* 6. Academic Performance & Student Records */}
      <div className="space-y-3.5">
        <div className="flex items-center gap-2">
          <Award size={16} className="text-meraki-lavender" />
          <h2 className="text-xs font-bold uppercase tracking-wider text-meraki-muted dark:text-zinc-400 font-heading">
            Your Progress & Support
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {recordModules.map((item) => {
            const Icon = item.icon;
            return (
              <Link key={item.path} to={item.path} className="group block">
                <Card
                  shadow="none"
                  className="bg-meraki-surface dark:bg-zinc-900 border-none rounded-2xl p-1 shadow-xs dark:shadow-none hover:shadow-md transition-all duration-200"
                >
                  <CardBody className="p-4 flex flex-col justify-between h-32">
                    <div className="flex items-start justify-between">
                      <div className="p-2.5 rounded-xl bg-meraki-soft-lavender text-meraki-lavender dark:bg-purple-950/60 dark:text-purple-300 group-hover:scale-105 transition-transform">
                        <Icon size={18} />
                      </div>
                      <ArrowRight
                        size={15}
                        className="text-meraki-muted group-hover:text-meraki-lavender group-hover:translate-x-0.5 transition-all"
                      />
                    </div>
                    <div>
                      <h3 className="font-bold text-sm text-meraki-deep-teal dark:text-white group-hover:text-meraki-lavender transition-colors font-heading">
                        {item.label}
                      </h3>
                      <p className="text-[11px] text-meraki-muted dark:text-zinc-400 mt-0.5 truncate">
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
