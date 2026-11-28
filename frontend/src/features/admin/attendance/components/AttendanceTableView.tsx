import React, { useMemo } from "react";
import { Avatar } from "@heroui/react";
import {
  CommonTableView,
  TableColumnConfig,
  TableRowActions,
} from "../../../../components/common";
import { StudentAttendanceItem, AttendanceStatus } from "../attendance.types";

export interface AttendanceTableViewProps {
  students: StudentAttendanceItem[];
  attendanceMap: Record<number, { status: AttendanceStatus; remark: string }>;
  isLoading: boolean;
  onStatusChange: (studentId: number, status: AttendanceStatus) => void;
  onRemarkChange: (studentId: number, remark: string) => void;
}

export const AttendanceTableView: React.FC<AttendanceTableViewProps> = ({
  students,
  attendanceMap,
  isLoading,
  onStatusChange,
  onRemarkChange,
}) => {
  const columns: TableColumnConfig<StudentAttendanceItem>[] = useMemo(
    () => [
      {
        key: "student",
        label: "Student",
        renderCell: (s) => (
          <div className="flex items-center gap-3">
            <Avatar
              name={s.name?.charAt(0) || "S"}
              size="sm"
              className="bg-meraki-teal/15 text-meraki-teal dark:bg-teal-950/60 dark:text-teal-300 font-bold text-xs shrink-0"
            />
            <div className="min-w-0">
              <p className="font-bold text-sm text-meraki-deep-teal dark:text-white truncate font-heading leading-tight">
                {s.name}
              </p>
              <p className="text-[11px] font-mono text-meraki-muted dark:text-zinc-400 font-medium">
                Roll #{s.rollNo || s.id}
              </p>
            </div>
          </div>
        ),
      },
      {
        key: "batch",
        label: "Class & Batch",
        renderCell: (s) => (
          <span className="px-2.5 py-1 rounded-lg text-xs font-semibold bg-slate-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 inline-block font-sans">
            {s.batch || "General"}
          </span>
        ),
      },
      {
        key: "status",
        label: "Status (1-Tap)",
        align: "center",
        renderCell: (s) => {
          const cur = attendanceMap[s.id]?.status || "PRESENT";
          return (
            <div className="inline-flex items-center p-1 bg-slate-100 dark:bg-zinc-800/80 rounded-xl gap-1 border border-slate-200/60 dark:border-zinc-700/60">
              <button
                type="button"
                onClick={() => onStatusChange(s.id, "PRESENT")}
                title="Mark Present"
                className={`px-3 py-1 rounded-lg font-bold text-xs font-mono transition-all cursor-pointer ${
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
                title="Mark Absent"
                className={`px-3 py-1 rounded-lg font-bold text-xs font-mono transition-all cursor-pointer ${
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
                title="Mark Late"
                className={`px-3 py-1 rounded-lg font-bold text-xs font-mono transition-all cursor-pointer ${
                  cur === "LATE"
                    ? "bg-amber-500 text-white shadow-xs"
                    : "text-zinc-500 dark:text-zinc-400 hover:text-amber-500 hover:bg-amber-50 dark:hover:bg-amber-950/40"
                }`}
              >
                L
              </button>
            </div>
          );
        },
      },
      {
        key: "remark",
        label: "Remarks",
        renderCell: (s) => {
          const remark = attendanceMap[s.id]?.remark || "";
          return (
            <input
              type="text"
              placeholder="e.g. Doctor leave, bus delay..."
              value={remark}
              onChange={(e) => onRemarkChange(s.id, e.target.value)}
              className="w-full max-w-xs h-9 px-3 text-xs rounded-xl bg-slate-50 dark:bg-zinc-800/60 border border-slate-200/80 dark:border-zinc-700/60 text-zinc-900 dark:text-zinc-100 placeholder:text-zinc-400 dark:placeholder:text-zinc-500 focus:outline-none focus:border-meraki-teal dark:focus:border-meraki-teal transition-all font-heading"
            />
          );
        },
      },
      {
        key: "contact",
        label: "Contact",
        renderCell: (s) => (
          <span className="font-mono text-xs text-zinc-600 dark:text-zinc-400">
            {s.phone || s.parentPhone || "—"}
          </span>
        ),
      },
    ],
    [attendanceMap, onStatusChange, onRemarkChange]
  );

  const getRowActions = (s: StudentAttendanceItem): TableRowActions => ({
    editLabel: "Mark Present",
    onEdit: () => onStatusChange(s.id, "PRESENT"),
    createLabel: "Mark Absent",
    onCreateNew: () => onStatusChange(s.id, "ABSENT"),
    deleteLabel: "Mark Late",
    onDelete: () => onStatusChange(s.id, "LATE"),
  });

  return (
    <CommonTableView
      columns={columns}
      data={students}
      rowKey={(s) => String(s.id)}
      isLoading={isLoading}
      rowActions={getRowActions}
      emptyTitle="No students found"
      emptyMessage="No enrolled students match the selected date, class, or search filter."
    />
  );
};

export default AttendanceTableView;
