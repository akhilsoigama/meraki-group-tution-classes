import React from "react";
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
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-4 select-none">
      {/* 1. Total Enrolled */}
      <div className="p-3 sm:p-4 rounded-2xl bg-white dark:bg-zinc-900 border border-slate-200/80 dark:border-zinc-800 shadow-2xs hover:border-slate-300 dark:hover:border-zinc-700 transition-colors">
        <div className="flex items-center justify-between gap-1.5">
          <span className="text-xs font-heading font-semibold text-zinc-500 dark:text-zinc-400 truncate">
            Enrolled
          </span>
          <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-xl bg-slate-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 flex items-center justify-center shrink-0">
            <TagUser className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
          </div>
        </div>
        <div className="mt-1 sm:mt-1.5">
          <span className="text-2xl sm:text-3xl font-extrabold font-mono text-zinc-900 dark:text-white tracking-tight block">
            {stats.total}
          </span>
          <span className="text-[11px] font-sans text-zinc-400 dark:text-zinc-500 block truncate mt-0.5">
            Total Students
          </span>
        </div>
      </div>

      {/* 2. Present Today */}
      <div className="p-3 sm:p-4 rounded-2xl bg-white dark:bg-zinc-900 border border-slate-200/80 dark:border-zinc-800 shadow-2xs hover:border-slate-300 dark:hover:border-zinc-700 transition-colors">
        <div className="flex items-center justify-between gap-1.5">
          <span className="text-xs font-heading font-semibold text-zinc-500 dark:text-zinc-400 truncate">
            Present
          </span>
          <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-xl bg-emerald-50 dark:bg-emerald-950/50 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
            <SuccessIcon fill="currentColor" className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
          </div>
        </div>
        <div className="mt-1 sm:mt-1.5">
          <span className="text-2xl sm:text-3xl font-extrabold font-mono text-emerald-600 dark:text-emerald-400 tracking-tight block">
            {stats.present}
          </span>
          <span className="text-[11px] font-sans text-emerald-600/90 dark:text-emerald-400/90 block font-medium truncate mt-0.5">
            {isMarked ? "Marked Present" : isHoliday ? "Holiday Off" : "In Classroom"}
          </span>
        </div>
      </div>

      {/* 3. Absent Today */}
      <div className="p-3 sm:p-4 rounded-2xl bg-white dark:bg-zinc-900 border border-slate-200/80 dark:border-zinc-800 shadow-2xs hover:border-slate-300 dark:hover:border-zinc-700 transition-colors">
        <div className="flex items-center justify-between gap-1.5">
          <span className="text-xs font-heading font-semibold text-zinc-500 dark:text-zinc-400 truncate">
            Absent
          </span>
          <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-xl bg-rose-50 dark:bg-rose-950/50 text-rose-600 dark:text-rose-400 flex items-center justify-center shrink-0">
            <DangerIcon fill="currentColor" className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
          </div>
        </div>
        <div className="mt-1 sm:mt-1.5">
          <span className="text-2xl sm:text-3xl font-extrabold font-mono text-rose-600 dark:text-rose-400 tracking-tight block">
            {stats.absent}
          </span>
          <span className="text-[11px] font-sans text-rose-600/90 dark:text-rose-400/90 block font-medium truncate mt-0.5">
            {stats.absent > 0 ? "Absent Alert" : "Zero Absentees"}
          </span>
        </div>
      </div>

      {/* 4. Turnout Rate % (Zero Text Clipping on Mobile) */}
      <div className="p-3 sm:p-4 rounded-2xl bg-white dark:bg-zinc-900 border border-slate-200/80 dark:border-zinc-800 shadow-2xs hover:border-slate-300 dark:hover:border-zinc-700 transition-colors">
        <div className="flex items-center justify-between gap-1.5">
          <span className="text-xs font-heading font-semibold text-zinc-500 dark:text-zinc-400 whitespace-nowrap">
            Turnout Rate
          </span>
          <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-xl bg-meraki-teal/10 dark:bg-teal-950/50 text-meraki-teal dark:text-teal-400 flex items-center justify-center shrink-0">
            <ClockCircleLinearIcon className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
          </div>
        </div>
        <div className="mt-1 sm:mt-1.5">
          <span className="text-2xl sm:text-3xl font-extrabold font-mono text-meraki-teal dark:text-teal-400 tracking-tight block">
            {stats.rate}%
          </span>
          <span className="text-[11px] font-sans text-meraki-teal/90 dark:text-teal-400/90 block font-medium truncate mt-0.5">
            Attendance Rate
          </span>
        </div>
      </div>
    </div>
  );
};

export default AttendanceKpiSummary;
