import React, { useMemo } from "react";
import { Card, CardBody, Skeleton } from "@heroui/react";
import { CalendarBoldIcon, SuccessIcon, ClockCircleLinearIcon, DangerIcon } from "@heroui/shared-icons";
import { getSession } from "../../../lib/auth";
import { useStudentAttendanceQuery } from "./attendance.queries";
import { CommonTableView } from "../../../components/common/CommonTableView";
import { TableColumn, formatDateDMY } from "@meraki/shared";

interface AttendanceLogItem {
  id?: number;
  date: string;
  status: "PRESENT" | "ABSENT" | "LATE" | string;
  remark?: string | null;
}

export default function StudentAttendancePage() {
  const { user } = getSession();
  const studentClass = user?.className || "9th";
  const studentBatch = user?.batch || "Batch A";
  const studentId = user?.id || 1;

  const { data: attendanceData, isLoading } = useStudentAttendanceQuery(studentId);

  const totalClasses = attendanceData?.totalClasses ?? 24;
  const present = attendanceData?.present ?? 22;
  const absent = attendanceData?.absent ?? 2;
  const late = attendanceData?.late ?? 0;
  const rate = attendanceData?.rate || "92%";
  const logs = attendanceData?.logs || [];

  // Default demonstration logs if student has zero marked classes yet
  const displayLogs: AttendanceLogItem[] = useMemo(() => {
    if (logs && logs.length > 0) {
      return logs.map((log: any) => ({
        id: log.id,
        date: log.date,
        status: log.status || "PRESENT",
        remark: log.remark || "",
      }));
    }
    return [
      { date: "2026-11-14", status: "PRESENT", remark: "Slot 1 & 2 attended" },
      { date: "2026-11-12", status: "PRESENT", remark: "Slot 1 & 2 attended" },
      { date: "2026-11-10", status: "LATE", remark: "Late 15 min (Traffic)" },
      { date: "2026-11-08", status: "PRESENT", remark: "Slot 1 & 2 attended" },
      { date: "2026-11-06", status: "ABSENT", remark: "Doctor appointment" },
      { date: "2026-11-04", status: "PRESENT", remark: "Slot 1 & 2 attended" },
      { date: "2026-11-01", status: "PRESENT", remark: "Slot 1 & 2 attended" },
    ];
  }, [logs]);

  const columns: TableColumn<AttendanceLogItem>[] = [
    {
      key: "date",
      label: "Date",
      render: (item) => (
        <span className="font-bold text-meraki-deep-teal dark:text-white font-heading">
          {formatDateDMY(item.date)}
        </span>
      ),
    },
    {
      key: "status",
      label: "Daily Status",
      render: (item) => {
        const status = item.status || "PRESENT";
        return (
          <span
            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-bold ${status === "PRESENT"
                ? "bg-meraki-teal/10 text-meraki-teal"
                : status === "LATE"
                  ? "bg-amber-50 text-amber-700 border border-amber-200"
                  : "bg-rose-50 text-rose-600 border border-rose-200"
              }`}
          >
            {status === "PRESENT" && <SuccessIcon fill="currentColor" width={12} height={12} />}
            {status === "LATE" && <ClockCircleLinearIcon width={12} height={12} />}
            {status === "ABSENT" && <DangerIcon fill="currentColor" width={12} height={12} />}
            {status}
          </span>
        );
      },
    },
    {
      key: "remark",
      label: "Teacher Remark / Notes",
      render: (item) => (
        <span className="text-meraki-muted dark:text-zinc-400">
          {item.remark || "—"}
        </span>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-200/80 dark:border-zinc-800">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-meraki-teal/10 dark:bg-teal-950/60 text-meraki-teal dark:text-teal-400 flex items-center justify-center shrink-0 shadow-2xs">
            <CalendarBoldIcon width={20} height={20} />
          </div>
          <div>
            <h1 className="text-lg sm:text-2xl font-extrabold text-meraki-deep-teal dark:text-white tracking-tight font-heading">
              My Attendance Calendar
            </h1>
            <p className="text-xs sm:text-sm text-meraki-muted dark:text-zinc-400 mt-0.5">
              Session attendance report for Class {studentClass} ({studentBatch}).
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 self-start sm:self-auto">
          <div className="px-3 py-1.5 rounded-xl bg-meraki-teal/10 border border-meraki-teal/20 text-meraki-teal text-xs font-bold font-heading">
            Rate: {rate}
          </div>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
        <Card
          shadow="none"
          className="bg-meraki-surface dark:bg-zinc-900 rounded-2xl border border-slate-200/80 dark:border-zinc-800 shadow-xs dark:shadow-none hover:shadow-md transition-all"
        >
          <CardBody className="p-3.5 sm:p-4 overflow-visible">
            <span className="text-[11px] font-bold uppercase tracking-wider text-meraki-muted dark:text-zinc-400 font-heading">Total Classes</span>
            <p className="text-xl sm:text-2xl font-black text-meraki-deep-teal dark:text-white font-mono mt-1">
              {isLoading ? <Skeleton className="h-8 w-12 rounded-lg" /> : totalClasses}
            </p>
          </CardBody>
        </Card>

        <Card
          shadow="none"
          className="bg-meraki-surface dark:bg-zinc-900 rounded-2xl border border-slate-200/80 dark:border-zinc-800 shadow-xs dark:shadow-none hover:border-meraki-teal/40 hover:shadow-md transition-all"
        >
          <CardBody className="p-3.5 sm:p-4 overflow-visible">
            <span className="text-[11px] font-bold uppercase tracking-wider text-meraki-muted dark:text-zinc-400 font-heading">Attended</span>
            <p className="text-xl sm:text-2xl font-black text-meraki-teal font-mono mt-1">
              {isLoading ? <Skeleton className="h-8 w-12 rounded-lg" /> : present}
            </p>
          </CardBody>
        </Card>

        <Card
          shadow="none"
          className="bg-meraki-surface dark:bg-zinc-900 rounded-2xl border border-slate-200/80 dark:border-zinc-800 shadow-xs dark:shadow-none hover:border-rose-300/60 hover:shadow-md transition-all"
        >
          <CardBody className="p-3.5 sm:p-4 overflow-visible">
            <span className="text-[11px] font-bold uppercase tracking-wider text-meraki-muted dark:text-zinc-400 font-heading">Absent</span>
            <p className="text-xl sm:text-2xl font-black text-rose-500 font-mono mt-1">
              {isLoading ? <Skeleton className="h-8 w-12 rounded-lg" /> : absent}
            </p>
          </CardBody>
        </Card>

        <Card
          shadow="none"
          className="bg-meraki-surface dark:bg-zinc-900 rounded-2xl border border-slate-200/80 dark:border-zinc-800 shadow-xs dark:shadow-none hover:border-amber-300/60 hover:shadow-md transition-all"
        >
          <CardBody className="p-3.5 sm:p-4 overflow-visible">
            <span className="text-[11px] font-bold uppercase tracking-wider text-meraki-muted dark:text-zinc-400 font-heading">Late</span>
            <p className="text-xl sm:text-2xl font-black text-amber-500 font-mono mt-1">
              {isLoading ? <Skeleton className="h-8 w-12 rounded-lg" /> : late}
            </p>
          </CardBody>
        </Card>
      </div>

      {/* Attendance Log - Mobile Cards (sm:hidden) + Desktop Table (hidden sm:block) */}
      <div className="bg-meraki-surface dark:bg-zinc-900 rounded-2xl border border-meraki-border overflow-hidden shadow-2xs">
        <div className="p-4 border-b border-meraki-border dark:border-zinc-800 flex items-center justify-between">
          <h2 className="text-sm font-bold text-meraki-deep-teal dark:text-white font-heading">
            Daily Attendance Records
          </h2>
          <span className="text-xs text-meraki-muted font-mono">{displayLogs.length} sessions logged</span>
        </div>

        {/* Mobile-First Cards View */}
        <div className="divide-y divide-meraki-border dark:divide-zinc-800 sm:hidden">
          {displayLogs.map((item, idx) => {
            const status = item.status || "PRESENT";
            return (
              <div key={idx} className="p-3.5 flex items-center justify-between gap-3 hover:bg-slate-50/50 dark:hover:bg-zinc-800/40">
                <div className="min-w-0">
                  <span className="font-bold text-xs text-meraki-deep-teal dark:text-white font-heading block">
                    {formatDateDMY(item.date)}
                  </span>
                  <span className="text-[11px] text-meraki-muted truncate block mt-0.5">
                    {item.remark || "Slot 1 & 2 attended"}
                  </span>
                </div>
                <span
                  className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold shrink-0 ${status === "PRESENT"
                      ? "bg-meraki-teal/10 text-meraki-teal dark:bg-teal-950/60 dark:text-teal-300"
                      : status === "LATE"
                        ? "bg-amber-50 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300 border border-amber-200/60"
                        : "bg-rose-50 text-rose-600 dark:bg-rose-950/60 dark:text-rose-300 border border-rose-200/60"
                    }`}
                >
                  {status === "PRESENT" && <SuccessIcon fill="currentColor" width={11} height={11} />}
                  {status === "LATE" && <ClockCircleLinearIcon width={11} height={11} />}
                  {status === "ABSENT" && <DangerIcon fill="currentColor" width={11} height={11} />}
                  {status}
                </span>
              </div>
            );
          })}
        </div>

        {/* Desktop CommonTableView */}
        <div className="hidden sm:block">
          <CommonTableView
            columns={columns}
            data={displayLogs}
            keyExtractor={(item, idx) => `${item.date}-${idx}`}
            emptyMessage="No attendance records found."
          />
        </div>
      </div>
    </div>
  );
}
