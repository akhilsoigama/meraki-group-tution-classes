import React, { useMemo } from "react";
import { Button, Chip } from "@heroui/react";
import { HeroGraduationIcon as GraduationCap } from "../../../../components/common/HeroIcons";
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
  onPromoteStudent?: (student: StudentAttendanceItem) => void;
}

export const AttendanceTableView: React.FC<AttendanceTableViewProps> = ({
  students,
  attendanceMap,
  isLoading,
  onStatusChange,
  onRemarkChange,
  onPromoteStudent,
}) => {
  const columns: TableColumnConfig<StudentAttendanceItem>[] = useMemo(
    () => [
      {
        key: "student",
        label: "Student",
        renderCell: (s) => {
          const latestPromo = s.promotionHistory?.[0];
          return (
            <div className="min-w-0">
              <div className="flex items-center gap-1.5 flex-wrap">
                <p className="font-bold text-sm text-meraki-deep-teal dark:text-white truncate font-heading leading-tight">
                  {s.name}
                </p>
                {latestPromo && (
                  <Chip
                    size="sm"
                    variant="flat"
                    className="bg-purple-50 dark:bg-purple-950/50 text-purple-700 dark:text-purple-300 text-[10px] font-semibold h-5"
                  >
                    From {latestPromo.fromBatch}
                  </Chip>
                )}
              </div>
              <p className="text-[11px] font-mono text-meraki-muted dark:text-zinc-400 font-medium">
                Roll {s.rollNo || s.id}
              </p>
            </div>
          );
        },
      },
      {
        key: "batch",
        label: "Class & Batch",
        renderCell: (s) => (
          <div className="space-y-0.5">
            <span className="px-2.5 py-1 rounded-lg text-xs font-semibold bg-slate-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 inline-block font-sans">
              {s.batch || "General"}
            </span>
            {s.currentBatch && s.batch && s.currentBatch !== s.batch && (
              <p className="text-[10px] font-mono text-meraki-teal dark:text-teal-400">
                Now: {s.currentBatch}
              </p>
            )}
          </div>
        ),
      },
      {
        key: "status",
        label: "Status (1-Tap)",
        align: "center",
        renderCell: (s) => {
          const cur = attendanceMap[s.id]?.status || "PRESENT";
          return (
            <div className="inline-flex items-center p-1 bg-slate-100 dark:bg-zinc-800/80 rounded-xl gap-1">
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
              className="w-full max-w-xs h-9 px-3 text-xs rounded-xl bg-slate-50 dark:bg-zinc-800/60 border border-slate-200/80 dark:border-zinc-700/60 text-zinc-900 dark:text-zinc-100 placeholder:text-zinc-400 dark:placeholder:text-zinc-500 focus:outline-none focus:border-meraki-teal transition-all font-heading"
            />
          );
        },
      },
      ...(onPromoteStudent
        ? [
            {
              key: "promote",
              label: "Promotion",
              renderCell: (s: StudentAttendanceItem) => (
                <Button
                  size="sm"
                  variant="flat"
                  onPress={() => onPromoteStudent(s)}
                  startContent={<GraduationCap className="w-3.5 h-3.5 text-meraki-teal" />}
                  className="h-7 px-2.5 rounded-lg bg-meraki-teal/10 text-meraki-teal font-bold text-[11px] font-heading cursor-pointer"
                >
                  Promote
                </Button>
              ),
            },
          ]
        : []),
    ],
    [attendanceMap, onStatusChange, onRemarkChange, onPromoteStudent]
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
      emptyMessage="No students found for this date or batch."
    />
  );
};
