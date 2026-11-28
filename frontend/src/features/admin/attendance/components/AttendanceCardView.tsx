import React from "react";
import { CommonCardView, CommonCardConfig } from "../../../../components/common";
import { StudentAttendanceItem, AttendanceStatus } from "../attendance.types";

export interface AttendanceCardViewProps {
  students: StudentAttendanceItem[];
  attendanceMap: Record<number, { status: AttendanceStatus; remark: string }>;
  isLoading: boolean;
  onStatusChange: (studentId: number, status: AttendanceStatus) => void;
  onRemarkChange: (studentId: number, remark: string) => void;
}

export const AttendanceCardView: React.FC<AttendanceCardViewProps> = ({
  students,
  attendanceMap,
  isLoading,
  onStatusChange,
  onRemarkChange,
}) => {
  const getCardConfig = (s: StudentAttendanceItem): CommonCardConfig => {
    const cur = attendanceMap[s.id]?.status || "PRESENT";
    const remark = attendanceMap[s.id]?.remark || "";

    return {
      title: s.name,
      subtitle: `Roll #${s.rollNo || s.id}`,
      avatarText: s.name.charAt(0),
      badge: {
        label: s.batch || "General",
        color: "primary",
      },
      customBody: (
        <div className="space-y-3 pt-1">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-meraki-muted dark:text-zinc-400 font-heading">
              Status (1-Tap):
            </span>
            <div className="inline-flex items-center p-1 bg-slate-100 dark:bg-zinc-800/80 rounded-xl gap-1 border border-slate-200/60 dark:border-zinc-700/60">
              <button
                type="button"
                onClick={() => onStatusChange(s.id, "PRESENT")}
                className={`min-h-[38px] px-3.5 rounded-lg font-bold font-mono text-xs transition-all cursor-pointer ${
                  cur === "PRESENT"
                    ? "bg-emerald-600 text-white shadow-xs"
                    : "text-zinc-500 dark:text-zinc-400 hover:text-emerald-600 hover:bg-emerald-50 dark:hover:bg-emerald-950/40"
                }`}
              >
                P
              </button>
              <button
                type="button"
                onClick={() => onStatusChange(s.id, "ABSENT")}
                className={`min-h-[38px] px-3.5 rounded-lg font-bold font-mono text-xs transition-all cursor-pointer ${
                  cur === "ABSENT"
                    ? "bg-rose-600 text-white shadow-xs"
                    : "text-zinc-500 dark:text-zinc-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40"
                }`}
              >
                A
              </button>
              <button
                type="button"
                onClick={() => onStatusChange(s.id, "LATE")}
                className={`min-h-[38px] px-3.5 rounded-lg font-bold font-mono text-xs transition-all cursor-pointer ${
                  cur === "LATE"
                    ? "bg-amber-500 text-white shadow-xs"
                    : "text-zinc-500 dark:text-zinc-400 hover:text-amber-500 hover:bg-amber-50 dark:hover:bg-amber-950/40"
                }`}
              >
                L
              </button>
            </div>
          </div>
          <input
            type="text"
            placeholder="Remarks (e.g. Doctor leave)..."
            value={remark}
            onChange={(e) => onRemarkChange(s.id, e.target.value)}
            className="w-full h-9 px-3 text-xs rounded-xl bg-slate-50 dark:bg-zinc-800/60 border border-slate-200/80 dark:border-zinc-700/60 text-zinc-900 dark:text-zinc-100 placeholder:text-zinc-400 dark:placeholder:text-zinc-500 focus:outline-none focus:border-meraki-teal dark:focus:border-meraki-teal transition-all font-heading"
          />
        </div>
      ),
      footer: {
        left: s.phone ? `Phone: ${s.phone}` : "No phone",
        right: `Marked: ${cur}`,
      },
      actions: {
        editLabel: "Mark Present",
        onEdit: () => onStatusChange(s.id, "PRESENT"),
        createLabel: "Mark Absent",
        onCreateNew: () => onStatusChange(s.id, "ABSENT"),
        deleteLabel: "Mark Late",
        onDelete: () => onStatusChange(s.id, "LATE"),
      },
    };
  };

  return (
    <CommonCardView
      data={students}
      cardConfig={getCardConfig}
      rowKey={(s) => String(s.id)}
      isLoading={isLoading}
      emptyContent={
        <div className="p-8 text-center text-xs text-meraki-muted">
          No students match the current filters.
        </div>
      }
    />
  );
};

export default AttendanceCardView;
