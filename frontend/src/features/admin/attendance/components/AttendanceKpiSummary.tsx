import React from "react";
import { Card, CardBody } from "@heroui/react";
import { TagUser, SuccessIcon, DangerIcon, ClockCircleLinearIcon } from "@heroui/shared-icons";

export interface AttendanceKpiSummaryProps {
  stats: {
    total: number;
    present: number;
    absent: number;
    late: number;
    rate: number;
  };
  isMarked?: boolean;
  isHoliday?: boolean;
}

export const AttendanceKpiSummary: React.FC<AttendanceKpiSummaryProps> = ({
  stats,
  isMarked,
  isHoliday,
}) => {
  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-4">
      {/* 1. Total Enrolled */}
      <Card
        shadow="none"
        className="bg-white dark:bg-zinc-900 border border-slate-200/80 dark:border-zinc-800 rounded-2xl shadow-2xs hover:shadow-xs transition-shadow duration-150"
      >
        <CardBody className="p-3 sm:p-5 flex flex-row items-center justify-between gap-2">
          <div className="min-w-0 flex-1">
            <p className="text-[11px] sm:text-xs font-bold text-meraki-muted dark:text-zinc-400 font-heading truncate">
              Total Enrolled
            </p>
            <p className="text-xl sm:text-3xl font-extrabold text-meraki-deep-teal dark:text-white font-heading tracking-tight mt-0.5 sm:mt-1">
              {stats.total}
            </p>
          </div>
          <div className="w-8 h-8 sm:w-11 sm:h-11 rounded-xl sm:rounded-2xl bg-slate-100 dark:bg-zinc-800 text-meraki-deep-teal dark:text-zinc-300 flex items-center justify-center shrink-0">
            <TagUser className="w-4 h-4 sm:w-[18px] sm:h-[18px]" />
          </div>
        </CardBody>
      </Card>

      {/* 2. Present Today */}
      <Card
        shadow="none"
        className="bg-white dark:bg-zinc-900 border border-slate-200/80 dark:border-zinc-800 rounded-2xl shadow-2xs hover:shadow-xs transition-shadow duration-150"
      >
        <CardBody className="p-3 sm:p-5 flex flex-row items-center justify-between gap-2">
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-1 sm:gap-1.5 flex-wrap">
              <span className="text-[11px] sm:text-xs font-bold text-meraki-muted dark:text-zinc-400 font-heading truncate">
                Present
              </span>
              {isMarked !== undefined && (
                <span
                  className={`text-[8px] sm:text-[9px] font-mono font-bold px-1 sm:px-1.5 py-0.5 rounded leading-none shrink-0 ${
                    isMarked
                      ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-400"
                      : isHoliday
                      ? "bg-indigo-100 text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-400"
                      : "bg-amber-100 text-amber-700 dark:bg-amber-950/60 dark:text-amber-400"
                  }`}
                >
                  {isMarked ? "Marked" : isHoliday ? "Holiday" : "Pending"}
                </span>
              )}
            </div>
            <p className="text-xl sm:text-3xl font-extrabold text-emerald-600 dark:text-emerald-400 font-heading tracking-tight mt-0.5 sm:mt-1">
              {stats.present}
            </p>
          </div>
          <div className="w-8 h-8 sm:w-11 sm:h-11 rounded-xl sm:rounded-2xl bg-emerald-50 dark:bg-emerald-950/50 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
            <SuccessIcon fill="currentColor" className="w-4 h-4 sm:w-[18px] sm:h-[18px]" />
          </div>
        </CardBody>
      </Card>

      {/* 3. Absent Today */}
      <Card
        shadow="none"
        className="bg-white dark:bg-zinc-900 border border-slate-200/80 dark:border-zinc-800 rounded-2xl shadow-2xs hover:shadow-xs transition-shadow duration-150"
      >
        <CardBody className="p-3 sm:p-5 flex flex-row items-center justify-between gap-2">
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-1 sm:gap-1.5 flex-wrap">
              <span className="text-[11px] sm:text-xs font-bold text-meraki-muted dark:text-zinc-400 font-heading truncate">
                Absent
              </span>
              {isMarked !== undefined && (
                <span
                  className={`text-[8px] sm:text-[9px] font-mono font-bold px-1 sm:px-1.5 py-0.5 rounded leading-none shrink-0 ${
                    isMarked
                      ? "bg-rose-100 text-rose-700 dark:bg-rose-950/60 dark:text-rose-400"
                      : isHoliday
                      ? "bg-indigo-100 text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-400"
                      : "bg-amber-100 text-amber-700 dark:bg-amber-950/60 dark:text-amber-400"
                  }`}
                >
                  {isMarked ? "Marked" : isHoliday ? "Holiday" : "Pending"}
                </span>
              )}
            </div>
            <p className="text-xl sm:text-3xl font-extrabold text-rose-600 dark:text-rose-400 font-heading tracking-tight mt-0.5 sm:mt-1">
              {stats.absent}
            </p>
          </div>
          <div className="w-8 h-8 sm:w-11 sm:h-11 rounded-xl sm:rounded-2xl bg-rose-50 dark:bg-rose-950/50 text-rose-600 dark:text-rose-400 flex items-center justify-center shrink-0">
            <DangerIcon fill="currentColor" className="w-4 h-4 sm:w-[18px] sm:h-[18px]" />
          </div>
        </CardBody>
      </Card>

      {/* 4. Attendance Rate % */}
      <Card
        shadow="none"
        className="bg-white dark:bg-zinc-900 border border-slate-200/80 dark:border-zinc-800 rounded-2xl shadow-2xs hover:shadow-xs transition-shadow duration-150"
      >
        <CardBody className="p-3 sm:p-5 flex flex-row items-center justify-between gap-2">
          <div className="min-w-0 flex-1">
            <p className="text-[11px] sm:text-xs font-bold text-meraki-muted dark:text-zinc-400 font-heading truncate">
              Attendance Rate
            </p>
            <p className="text-xl sm:text-3xl font-extrabold text-meraki-teal dark:text-teal-400 font-heading tracking-tight mt-0.5 sm:mt-1">
              {stats.rate}%
            </p>
          </div>
          <div className="w-8 h-8 sm:w-11 sm:h-11 rounded-xl sm:rounded-2xl bg-meraki-teal/10 dark:bg-teal-950/50 text-meraki-teal dark:text-teal-400 flex items-center justify-center shrink-0">
            <ClockCircleLinearIcon className="w-4 h-4 sm:w-[18px] sm:h-[18px]" />
          </div>
        </CardBody>
      </Card>
    </div>
  );
};

export default AttendanceKpiSummary;
