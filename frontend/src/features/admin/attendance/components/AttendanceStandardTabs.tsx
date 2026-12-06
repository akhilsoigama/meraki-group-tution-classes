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
}) => {
  const fallbackStandards: StandardOverviewItem[] = [
    { standard: "9th", label: "Class 9th", enrolledCount: 0, todayMarked: false, todayPresent: 0, todayAbsent: 0, todayRate: "0%" },
    { standard: "10th", label: "Class 10th", enrolledCount: 0, todayMarked: false, todayPresent: 0, todayAbsent: 0, todayRate: "0%" },
    { standard: "11th", label: "Class 11th", enrolledCount: 0, todayMarked: false, todayPresent: 0, todayAbsent: 0, todayRate: "0%" },
    { standard: "12th", label: "Class 12th", enrolledCount: 0, todayMarked: false, todayPresent: 0, todayAbsent: 0, todayRate: "0%" },
  ];

  const list = standards && standards.length > 0 ? standards : fallbackStandards;

  return (
    <div className="w-full select-none">
      {/* 4-Segmented Clean Minimal Grid: Zero Clutter, Zero Overlap */}
      <div className="grid grid-cols-4 p-1 sm:p-1.5 rounded-2xl bg-slate-100/90 dark:bg-zinc-800/80 border border-slate-200/80 dark:border-zinc-700/80 gap-1 sm:gap-1.5 shadow-2xs">
        {list.map((std) => {
          const isSelected = selectedStandard === std.standard;

          return (
            <button
              key={std.standard}
              type="button"
              onClick={() => onSelectStandard(std.standard)}
              className={`flex items-center justify-center py-2 sm:py-2.5 px-2 sm:px-3 rounded-xl transition-all duration-150 cursor-pointer min-h-[40px] touch-manipulation ${
                isSelected
                  ? "bg-meraki-teal text-white shadow-xs font-bold scale-[1.01]"
                  : "text-zinc-600 dark:text-zinc-400 hover:text-meraki-deep-teal dark:hover:text-white hover:bg-white/60 dark:hover:bg-zinc-700/40 font-medium"
              }`}
            >
              <span className="text-xs sm:text-sm font-heading font-bold whitespace-nowrap">
                <span className="hidden sm:inline">Class </span>
                {std.standard}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
};

export default AttendanceStandardTabs;
