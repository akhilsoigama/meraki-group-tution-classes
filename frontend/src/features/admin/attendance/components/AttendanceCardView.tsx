import React from "react";
import { Skeleton, Button, Chip } from "@heroui/react";
import {
  HeroHelpCircleIcon as MessageCircle,
  HeroGraduationIcon as GraduationCap,
} from "../../../../components/common/HeroIcons";
import { StudentAttendanceItem, AttendanceStatus } from "../attendance.types";

export interface AttendanceCardViewProps {
  students: StudentAttendanceItem[];
  attendanceMap: Record<number, { status: AttendanceStatus; remark: string }>;
  isLoading: boolean;
  onStatusChange: (studentId: number, status: AttendanceStatus) => void;
  onRemarkChange: (studentId: number, remark: string) => void;
  onPromoteStudent?: (student: StudentAttendanceItem) => void;
}

export const AttendanceCardView: React.FC<AttendanceCardViewProps> = ({
  students,
  attendanceMap,
  isLoading,
  onStatusChange,
  onRemarkChange,
  onPromoteStudent,
}) => {
  if (isLoading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5 sm:gap-4">
        {[1, 2, 3, 4, 5, 6].map((i) => (
          <div
            key={`skel-att-${i}`}
            className="p-4 rounded-2xl bg-white dark:bg-zinc-900 border border-slate-200/80 dark:border-zinc-800 space-y-3 shadow-2xs"
          >
            <div className="flex items-center gap-3">
              <Skeleton className="w-11 h-11 rounded-xl" />
              <div className="space-y-1.5 flex-1">
                <Skeleton className="h-4 w-28 rounded-md" />
                <Skeleton className="h-3 w-16 rounded-md" />
              </div>
            </div>
            <Skeleton className="h-10 w-full rounded-xl" />
          </div>
        ))}
      </div>
    );
  }

  if (students.length === 0) {
    return (
      <div className="p-8 sm:p-12 text-center bg-white dark:bg-zinc-900 rounded-2xl border border-slate-200/80 dark:border-zinc-800 shadow-2xs">
        <p className="text-sm font-heading font-semibold text-zinc-500 dark:text-zinc-400">
          No students match the current filters.
        </p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2.5 sm:gap-4 select-none">
      {students.map((student) => {
        const cur = attendanceMap[student.id]?.status || "PRESENT";
        const remark = attendanceMap[student.id]?.remark || "";

        return (
          <div
            key={student.id}
            className={`flex flex-col justify-between p-3 sm:p-4 rounded-2xl bg-white dark:bg-zinc-900 border transition-all duration-150 shadow-2xs ${
              cur === "PRESENT"
                ? "border-emerald-200/90 dark:border-emerald-900/50 hover:border-emerald-300"
                : cur === "ABSENT"
                ? "border-rose-200/90 dark:border-rose-900/50 hover:border-rose-300 bg-rose-50/20 dark:bg-rose-950/10"
                : "border-amber-200/90 dark:border-amber-900/50 hover:border-amber-300 bg-amber-50/20 dark:bg-amber-950/10"
            }`}
          >
            <div className="space-y-2.5 sm:space-y-3">
              {/* Identity Header (Name & Roll No Only) */}
              <div className="flex items-start justify-between gap-2.5">
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span
                      className={`w-2.5 h-2.5 rounded-full shrink-0 ${
                        cur === "PRESENT"
                          ? "bg-emerald-500"
                          : cur === "ABSENT"
                          ? "bg-rose-500"
                          : "bg-amber-500"
                      }`}
                    />
                    <h4
                      className="font-heading font-bold text-sm sm:text-base text-zinc-900 dark:text-white truncate"
                      title={student.name}
                    >
                      {student.name}
                    </h4>
                    <span className="font-mono font-bold text-xs px-1.5 py-0.5 rounded-md bg-slate-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-200 shrink-0">
                      Roll {student.rollNo || student.id}
                    </span>
                  </div>
                  {student.promotionHistory?.[0] && (
                    <Chip
                      size="sm"
                      variant="flat"
                      className="mt-1.5 bg-purple-50 dark:bg-purple-950/50 text-purple-700 dark:text-purple-300 text-[10px] font-semibold h-5"
                    >
                      Promoted from {student.promotionHistory[0].fromBatch}
                    </Chip>
                  )}
                </div>

                {onPromoteStudent && (
                  <Button
                    isIconOnly
                    size="sm"
                    variant="flat"
                    onPress={() => onPromoteStudent(student)}
                    className="w-8 h-8 min-w-8 rounded-xl bg-meraki-teal/10 text-meraki-teal cursor-pointer shrink-0"
                    title="Promote Student"
                  >
                    <GraduationCap size={14} />
                  </Button>
                )}
              </div>

              {/* Tactile 1-Tap Status Switcher: P / A / L */}
              <div className="grid grid-cols-3 gap-1.5 p-1 rounded-xl bg-slate-100/90 dark:bg-zinc-800/90 border border-slate-200/80 dark:border-zinc-700/80">
                <button
                  type="button"
                  onClick={() => onStatusChange(student.id, "PRESENT")}
                  className={`flex items-center justify-center gap-1.5 py-2 px-2 rounded-lg font-heading font-bold text-xs transition-all cursor-pointer min-h-[40px] touch-manipulation ${
                    cur === "PRESENT"
                      ? "bg-emerald-600 text-white shadow-xs font-black scale-[1.02]"
                      : "text-zinc-600 dark:text-zinc-400 hover:text-emerald-700 hover:bg-emerald-50 dark:hover:bg-emerald-950/40"
                  }`}
                >
                  <span className="w-1.5 h-1.5 rounded-full bg-current shrink-0" />
                  <span>Present</span>
                </button>

                <button
                  type="button"
                  onClick={() => onStatusChange(student.id, "ABSENT")}
                  className={`flex items-center justify-center gap-1.5 py-2 px-2 rounded-lg font-heading font-bold text-xs transition-all cursor-pointer min-h-[40px] touch-manipulation ${
                    cur === "ABSENT"
                      ? "bg-rose-600 text-white shadow-xs font-black scale-[1.02]"
                      : "text-zinc-600 dark:text-zinc-400 hover:text-rose-700 hover:bg-rose-50 dark:hover:bg-rose-950/40"
                  }`}
                >
                  <span className="w-1.5 h-1.5 rounded-full bg-current shrink-0" />
                  <span>Absent</span>
                </button>

                <button
                  type="button"
                  onClick={() => onStatusChange(student.id, "LATE")}
                  className={`flex items-center justify-center gap-1.5 py-2 px-2 rounded-lg font-heading font-bold text-xs transition-all cursor-pointer min-h-[40px] touch-manipulation ${
                    cur === "LATE"
                      ? "bg-amber-500 text-white shadow-xs font-black scale-[1.02]"
                      : "text-zinc-600 dark:text-zinc-400 hover:text-amber-600 hover:bg-amber-50 dark:hover:bg-amber-950/40"
                  }`}
                >
                  <span className="w-1.5 h-1.5 rounded-full bg-current shrink-0" />
                  <span>Late</span>
                </button>
              </div>

              {/* Optional Remarks Input */}
              <div className="pt-0.5">
                <input
                  type="text"
                  placeholder="Remarks (e.g. Doctor note, late 15m)..."
                  value={remark}
                  onChange={(e) => onRemarkChange(student.id, e.target.value)}
                  className="w-full h-8 px-2.5 text-xs rounded-xl bg-slate-50 dark:bg-zinc-800/60 border border-slate-200/80 dark:border-zinc-700/80 text-zinc-900 dark:text-zinc-100 placeholder:text-zinc-400 dark:placeholder:text-zinc-500 focus:outline-none focus:border-meraki-teal dark:focus:border-meraki-teal transition-all font-sans"
                />
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
};

export default AttendanceCardView;
