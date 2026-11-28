import React from "react";
import { StandardOverviewItem } from "../attendance.types";

interface AttendanceStandardTabsProps {
  standards: StandardOverviewItem[];
  selectedStandard: string;
  onSelectStandard: (std: string) => void;
  onTakeAttendance?: (std: string) => void;
  isLoading?: boolean;
}

export const AttendanceStandardTabs: React.FC<AttendanceStandardTabsProps> = ({
  standards,
  selectedStandard,
  onSelectStandard,
  isLoading = false,
}) => {
  const fallbackStandards: StandardOverviewItem[] = [
    { standard: "9th", label: "Class 9th", enrolledCount: 0, todayMarked: false, todayPresent: 0, todayAbsent: 0, todayRate: "0%" },
    { standard: "10th", label: "Class 10th", enrolledCount: 0, todayMarked: false, todayPresent: 0, todayAbsent: 0, todayRate: "0%" },
    { standard: "11th", label: "Class 11th", enrolledCount: 0, todayMarked: false, todayPresent: 0, todayAbsent: 0, todayRate: "0%" },
    { standard: "12th", label: "Class 12th", enrolledCount: 0, todayMarked: false, todayPresent: 0, todayAbsent: 0, todayRate: "0%" },
  ];

  const list = standards && standards.length > 0 ? standards : fallbackStandards;

  return (
    <div className="w-full">
      {/* Sleek 4-Segmented Class Switcher (Zero Truncation on Mobile) */}
      <div className="grid grid-cols-4 p-1 sm:p-1.5 rounded-2xl bg-slate-100/90 dark:bg-zinc-800/80 border border-slate-200/80 dark:border-zinc-700/80 gap-1 sm:gap-1.5 select-none shadow-2xs">
        {list.map((std) => {
          const isSelected = selectedStandard === std.standard;
          return (
            <button
              key={std.standard}
              type="button"
              onClick={() => onSelectStandard(std.standard)}
              className={`flex flex-col sm:flex-row items-center justify-center gap-1 sm:gap-2 py-2 sm:py-2.5 px-1 sm:px-2 rounded-xl text-xs sm:text-sm font-bold font-heading transition-all duration-150 cursor-pointer ${
                isSelected
                  ? "bg-meraki-teal text-white shadow-xs"
                  : "text-zinc-600 dark:text-zinc-400 hover:text-meraki-deep-teal dark:hover:text-white hover:bg-white/60 dark:hover:bg-zinc-700/40"
              }`}
            >
              <div className="flex items-center gap-1 sm:gap-1.5">
                <span className="shrink-0 whitespace-nowrap">
                  <span className="sm:inline hidden font-semibold">Class </span>
                  {std.standard}
                </span>
                <span
                  className={`text-[10px] sm:text-[11px] font-mono px-1.5 sm:px-2 py-0.5 rounded-md sm:rounded-lg shrink-0 leading-none transition-colors ${
                    isSelected
                      ? "bg-white/25 text-white font-bold"
                      : "bg-slate-200/70 dark:bg-zinc-700/60 text-zinc-600 dark:text-zinc-300 font-semibold"
                  }`}
                >
                  {std.enrolledCount}
                </span>
              </div>

              {/* Real-time Status Pill (Marked / Pending / Holiday) */}
              <span
                className={`text-[9px] sm:text-[10px] font-bold px-1.5 py-0.5 rounded-full shrink-0 flex items-center gap-1 leading-none ${
                  std.todayMarked
                    ? isSelected
                      ? "bg-emerald-400/30 text-white"
                      : "bg-emerald-100 text-emerald-700 dark:bg-emerald-950/70 dark:text-emerald-400"
                    : std.isHoliday
                    ? isSelected
                      ? "bg-indigo-400/30 text-white"
                      : "bg-indigo-100 text-indigo-700 dark:bg-indigo-950/70 dark:text-indigo-400"
                    : isSelected
                    ? "bg-amber-300/30 text-white"
                    : "bg-amber-100 text-amber-700 dark:bg-amber-950/70 dark:text-amber-400"
                }`}
                title={
                  std.todayMarked
                    ? "Today's attendance has been recorded"
                    : std.isHoliday
                    ? std.holidayReason || "Institute Holiday / Scheduled Off"
                    : "Today's attendance is pending"
                }
              >
                <span
                  className={`w-1.5 h-1.5 rounded-full ${
                    std.todayMarked
                      ? "bg-emerald-400"
                      : std.isHoliday
                      ? "bg-indigo-400"
                      : "bg-amber-400 animate-pulse"
                  }`}
                />
                <span>
                  {std.todayMarked ? "Done" : std.isHoliday ? "Holiday" : "Pending"}
                </span>
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
};

export default AttendanceStandardTabs;
