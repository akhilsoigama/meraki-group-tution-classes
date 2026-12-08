import React, { useState, useMemo } from "react";
import { Card, CardBody, Skeleton, Tabs, Tab, Chip } from "@heroui/react";
import {
  HeroCalendarIcon as Calendar,
  HeroCheckCircleIcon as CheckCircle2,
  HeroClockIcon as Clock,
  HeroCloseCircleIcon as XCircle,
  HeroGraduationIcon as GraduationCap,
} from "../../../components/common/HeroIcons";
import { getSession } from "../../../lib/auth";
import { useStudentAttendanceQuery } from "./attendance.queries";
import { CommonTableView, CommonPagination, usePagination } from "../../../components/common";
import { TableColumn, formatDateDMY, PromotionHistoryEntry } from "@meraki/shared";

interface AttendanceLogItem {
  id?: number;
  date: string;
  batch?: string | null;
  slot?: string | null;
  topicCovered?: string | null;
  status: "PRESENT" | "ABSENT" | "LATE" | string;
  remark?: string | null;
}

export default function StudentAttendancePage() {
  const { user } = getSession();
  const studentId = user?.id || 1;
  const [scopeFilter, setScopeFilter] = useState<"ALL" | "CURRENT">("ALL");

  const { data: attendanceData, isLoading } = useStudentAttendanceQuery(studentId);

  const currentBatch = attendanceData?.currentBatch || user?.batch || "Batch A";
  const currentStandard =
    attendanceData?.currentStandard ||
    user?.className ||
    currentBatch.match(/(9th|10th|11th|12th)/i)?.[0] ||
    "10th";

  const promotionHistory: PromotionHistoryEntry[] = useMemo(() => {
    return Array.isArray(attendanceData?.promotionHistory)
      ? attendanceData.promotionHistory
      : [];
  }, [attendanceData]);

  const rawLogs: AttendanceLogItem[] = useMemo(() => {
    const logs = attendanceData?.logs || [];
    return logs.map((log: any) => ({
      id: log.id,
      date: log.date,
      batch: log.batch || currentBatch,
      slot: log.slot || null,
      topicCovered: log.topicCovered || null,
      status: log.status || "PRESENT",
      remark: log.remark || "",
    }));
  }, [attendanceData, currentBatch]);

  const filteredLogs = useMemo(() => {
    if (scopeFilter === "ALL" || !currentStandard) return rawLogs;
    return rawLogs.filter((log) =>
      (log.batch || currentBatch).toLowerCase().includes(currentStandard.toLowerCase())
    );
  }, [rawLogs, scopeFilter, currentStandard, currentBatch]);

  const { totalClasses, present, absent, late, rate } = useMemo(() => {
    const total = filteredLogs.length;
    const p = filteredLogs.filter((l) => l.status === "PRESENT").length;
    const l = filteredLogs.filter((l) => l.status === "LATE").length;
    const a = total - p - l;
    const r = total > 0 ? Math.round(((p + l * 0.5) / total) * 100) : 100;
    return {
      totalClasses: total,
      present: p,
      absent: a,
      late: l,
      rate: `${r}%`,
    };
  }, [filteredLogs]);

  const todayAttendance = useMemo(() => {
    const todayIST = new Intl.DateTimeFormat("en-CA", {
      timeZone: "Asia/Kolkata",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    }).format(new Date());
    return rawLogs.find((log) => String(log.date || "").split("T")[0] === todayIST) || null;
  }, [rawLogs]);

  const { page, setPage, totalPages, pageSize, totalItems, paginatedItems } = usePagination(
    filteredLogs,
    10,
    scopeFilter
  );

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
      key: "batch",
      label: "Class & Batch",
      render: (item) => (
        <Chip
          size="sm"
          variant="flat"
          className="bg-slate-100 dark:bg-zinc-800 text-meraki-deep-teal dark:text-zinc-200 font-semibold text-[11px]"
        >
          {item.batch || currentBatch}
        </Chip>
      ),
    },
    {
      key: "status",
      label: "Daily Status",
      render: (item) => {
        const status = item.status || "PRESENT";
        return (
          <Chip
            size="sm"
            variant="flat"
            startContent={
              status === "PRESENT" ? (
                <CheckCircle2 className="w-3.5 h-3.5 ml-1" />
              ) : status === "LATE" ? (
                <Clock className="w-3.5 h-3.5 ml-1" />
              ) : (
                <XCircle className="w-3.5 h-3.5 ml-1" />
              )
            }
            className={`font-bold text-[11px] h-6 ${
              status === "PRESENT"
                ? "bg-meraki-teal/10 text-meraki-teal dark:bg-teal-950/60 dark:text-teal-300"
                : status === "LATE"
                ? "bg-amber-50 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300"
                : "bg-rose-50 text-rose-600 dark:bg-rose-950/60 dark:text-rose-300"
            }`}
          >
            {status}
          </Chip>
        );
      },
    },
    {
      key: "topicCovered",
      label: "Topic / Remark",
      render: (item) => (
        <div className="space-y-0.5 max-w-xs">
          {item.topicCovered && (
            <p className="text-xs font-medium text-meraki-deep-teal dark:text-zinc-200 truncate">
              {item.topicCovered}
            </p>
          )}
          <span className="text-xs text-meraki-muted dark:text-zinc-400">
            {item.remark || (item.topicCovered ? "" : "—")}
          </span>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-200/80 dark:border-zinc-800">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-meraki-teal/10 dark:bg-teal-950/60 text-meraki-teal dark:text-teal-400 flex items-center justify-center shrink-0 shadow-2xs">
            <Calendar className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-lg sm:text-2xl font-extrabold text-meraki-deep-teal dark:text-white tracking-tight font-heading">
              My Attendance Calendar
            </h1>
            <p className="text-xs sm:text-sm text-meraki-muted dark:text-zinc-400 mt-0.5">
              Current Class: {currentBatch} • Includes current & pre-promotion records.
            </p>
          </div>
        </div>

        <Chip
          size="md"
          variant="flat"
          className="bg-meraki-teal/10 dark:bg-teal-950/60 text-meraki-teal dark:text-teal-300 font-bold text-xs font-heading self-start sm:self-auto"
        >
          Attendance Rate: {rate}
        </Chip>
      </div>

      {/* Same-Day Attendance Status Card */}
      {todayAttendance && (
        <Card
          shadow="sm"
          className={`border-none rounded-2xl ${
            todayAttendance.status === "ABSENT"
              ? "bg-rose-50 dark:bg-rose-950/30"
              : todayAttendance.status === "LATE"
                ? "bg-amber-50 dark:bg-amber-950/30"
                : "bg-emerald-50/80 dark:bg-emerald-950/25"
          }`}
        >
          <CardBody className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-start gap-3">
              <div
                className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                  todayAttendance.status === "ABSENT"
                    ? "bg-rose-500/15 text-rose-600 dark:text-rose-400"
                    : todayAttendance.status === "LATE"
                      ? "bg-amber-500/15 text-amber-600 dark:text-amber-400"
                      : "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400"
                }`}
              >
                {todayAttendance.status === "ABSENT" ? (
                  <XCircle className="w-5 h-5" />
                ) : todayAttendance.status === "LATE" ? (
                  <Clock className="w-5 h-5" />
                ) : (
                  <CheckCircle2 className="w-5 h-5" />
                )}
              </div>
              <div className="space-y-0.5">
                <p className="text-sm font-extrabold text-meraki-deep-teal dark:text-white font-heading">
                  Today&apos;s Attendance Marked: {todayAttendance.status}
                </p>
                <p className="text-xs text-meraki-muted dark:text-zinc-300">
                  {formatDateDMY(todayAttendance.date)}
                  {todayAttendance.slot ? ` • ${todayAttendance.slot}` : ""}
                  {todayAttendance.topicCovered ? ` • Topic: ${todayAttendance.topicCovered}` : ""}
                  {todayAttendance.remark ? ` • Note: ${todayAttendance.remark}` : ""}
                </p>
              </div>
            </div>
            <Chip
              size="sm"
              variant="flat"
              color={
                todayAttendance.status === "ABSENT"
                  ? "danger"
                  : todayAttendance.status === "LATE"
                    ? "warning"
                    : "success"
              }
              className="font-bold text-xs shrink-0 self-start sm:self-auto"
            >
              {todayAttendance.status}
            </Chip>
          </CardBody>
        </Card>
      )}

      {/* Promotion History Timeline (Stored & Visible Post-Promotion) */}
      {promotionHistory.length > 0 && (
        <Card shadow="sm" radius="lg" className="bg-meraki-surface dark:bg-zinc-900 border-none">
          <CardBody className="p-4 space-y-2.5">
            <div className="flex items-center gap-2 text-xs font-bold text-meraki-deep-teal dark:text-white font-heading">
              <GraduationCap className="w-4 h-4 text-meraki-teal" />
              <span>Academic Promotion History</span>
            </div>
            <div className="flex flex-wrap gap-2">
              {promotionHistory.map((p, idx) => (
                <Chip
                  key={`${p.promotedAt}-${idx}`}
                  size="sm"
                  variant="flat"
                  className="bg-purple-50 dark:bg-purple-950/50 text-purple-700 dark:text-purple-300 text-xs font-mono h-7"
                >
                  {p.fromBatch} (Roll {p.fromRollNo}) → {p.toBatch} (Roll {p.toRollNo}) •{" "}
                  {formatDateDMY(p.promotedAt)}
                </Chip>
              ))}
            </div>
          </CardBody>
        </Card>
      )}

      {/* Stats Cards (Borderless HeroUI Cards) */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
        <Card shadow="sm" radius="lg" className="bg-meraki-surface dark:bg-zinc-900 border-none">
          <CardBody className="p-3.5 sm:p-4">
            <span className="text-[11px] font-bold uppercase tracking-wider text-meraki-muted dark:text-zinc-400 font-heading">
              Total Sessions
            </span>
            <p className="text-xl sm:text-2xl font-black text-meraki-deep-teal dark:text-white font-mono mt-1">
              {isLoading ? <Skeleton className="h-8 w-12 rounded-lg" /> : totalClasses}
            </p>
          </CardBody>
        </Card>

        <Card shadow="sm" radius="lg" className="bg-meraki-surface dark:bg-zinc-900 border-none">
          <CardBody className="p-3.5 sm:p-4">
            <span className="text-[11px] font-bold uppercase tracking-wider text-meraki-muted dark:text-zinc-400 font-heading">
              Attended
            </span>
            <p className="text-xl sm:text-2xl font-black text-meraki-teal font-mono mt-1">
              {isLoading ? <Skeleton className="h-8 w-12 rounded-lg" /> : present}
            </p>
          </CardBody>
        </Card>

        <Card shadow="sm" radius="lg" className="bg-meraki-surface dark:bg-zinc-900 border-none">
          <CardBody className="p-3.5 sm:p-4">
            <span className="text-[11px] font-bold uppercase tracking-wider text-meraki-muted dark:text-zinc-400 font-heading">
              Absent
            </span>
            <p className="text-xl sm:text-2xl font-black text-rose-500 font-mono mt-1">
              {isLoading ? <Skeleton className="h-8 w-12 rounded-lg" /> : absent}
            </p>
          </CardBody>
        </Card>

        <Card shadow="sm" radius="lg" className="bg-meraki-surface dark:bg-zinc-900 border-none">
          <CardBody className="p-3.5 sm:p-4">
            <span className="text-[11px] font-bold uppercase tracking-wider text-meraki-muted dark:text-zinc-400 font-heading">
              Late
            </span>
            <p className="text-xl sm:text-2xl font-black text-amber-500 font-mono mt-1">
              {isLoading ? <Skeleton className="h-8 w-12 rounded-lg" /> : late}
            </p>
          </CardBody>
        </Card>
      </div>

      {/* Filter Bar + Attendance Logs */}
      <Card shadow="sm" radius="lg" className="bg-meraki-surface dark:bg-zinc-900 border-none overflow-hidden">
        <CardBody className="p-0">
          <div className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 dark:border-zinc-800">
            <div>
              <h2 className="text-sm font-bold text-meraki-deep-teal dark:text-white font-heading">
                Daily Attendance Records
              </h2>
              <span className="text-xs text-meraki-muted dark:text-zinc-400 font-mono">
                {filteredLogs.length} sessions logged
              </span>
            </div>

            <Tabs
              aria-label="Attendance scope"
              selectedKey={scopeFilter}
              onSelectionChange={(k) => setScopeFilter(k as "ALL" | "CURRENT")}
              size="sm"
              variant="solid"
              classNames={{
                tabList: "bg-slate-100 dark:bg-zinc-800 p-1 rounded-xl",
                cursor: "bg-meraki-teal rounded-lg shadow-xs",
                tab: "h-7 px-3 text-xs font-bold font-heading",
                tabContent: "group-data-[selected=true]:text-white text-meraki-muted dark:text-zinc-400",
              }}
            >
              <Tab key="ALL" title="All History" />
              <Tab key="CURRENT" title={`Class ${currentStandard}`} />
            </Tabs>
          </div>

          {isLoading ? (
            <div className="p-4 space-y-3">
              {[1, 2, 3].map((i) => (
                <Skeleton key={i} className="h-12 w-full rounded-xl" />
              ))}
            </div>
          ) : paginatedItems.length === 0 ? (
            <div className="p-8 text-center text-xs text-meraki-muted dark:text-zinc-400">
              No attendance records logged yet.
            </div>
          ) : (
            <>
              {/* Mobile Cards */}
              <div className="divide-y divide-slate-100 dark:divide-zinc-800 sm:hidden">
                {paginatedItems.map((item, idx) => {
                  const status = item.status || "PRESENT";
                  return (
                    <div
                      key={`${item.date}-${idx}`}
                      className="p-3.5 flex items-center justify-between gap-3"
                    >
                      <div className="min-w-0 space-y-0.5">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="font-bold text-xs text-meraki-deep-teal dark:text-white font-heading">
                            {formatDateDMY(item.date)}
                          </span>
                          <Chip size="sm" variant="flat" className="h-5 text-[10px] font-mono">
                            {item.batch || currentBatch}
                          </Chip>
                        </div>
                        <span className="text-[11px] text-meraki-muted dark:text-zinc-400 truncate block">
                          {item.topicCovered || item.remark || "Regular class session"}
                        </span>
                      </div>

                      <Chip
                        size="sm"
                        variant="flat"
                        className={`font-bold text-[10px] h-6 shrink-0 ${
                          status === "PRESENT"
                            ? "bg-meraki-teal/10 text-meraki-teal dark:bg-teal-950/60 dark:text-teal-300"
                            : status === "LATE"
                            ? "bg-amber-50 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300"
                            : "bg-rose-50 text-rose-600 dark:bg-rose-950/60 dark:text-rose-300"
                        }`}
                      >
                        {status}
                      </Chip>
                    </div>
                  );
                })}
              </div>

              {/* Desktop Table */}
              <div className="hidden sm:block">
                <CommonTableView
                  columns={columns}
                  data={paginatedItems}
                  keyExtractor={(item, idx) => `${item.date}-${idx}`}
                  emptyMessage="No attendance records found."
                />
              </div>
            </>
          )}
        </CardBody>
      </Card>

      <CommonPagination
        page={page}
        totalPages={totalPages}
        totalItems={totalItems}
        pageSize={pageSize}
        itemLabel="sessions"
        onPageChange={setPage}
      />
    </div>
  );
}
