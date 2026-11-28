import React from "react";
import { Button } from "@heroui/react";
import {
  AlignHorizontallyBoldIcon,
  AlignLeftBoldIcon,
  CheckIcon,
} from "@heroui/shared-icons";
import {
  CommonInput,
  CommonSelect,
  CommonDatePicker,
  CommonSearchBar,
} from "../../../../components/common";
import { CLASS_OPTIONS, BATCH_OPTIONS } from "../attendance.types";

export interface AttendanceFilterBarProps {
  selectedDate: string;
  onDateChange: (date: string) => void;
  selectedClass: string;
  onClassChange: (val: string) => void;
  selectedBatch: string;
  onBatchChange: (val: string) => void;
  search: string;
  onSearchChange: (val: string) => void;
  viewMode: "table" | "card";
  onToggleViewMode: () => void;
  onMarkAll: (status: "PRESENT" | "ABSENT") => void;
  onSave: () => void;
  isSaving: boolean;
  isLoading: boolean;
  onRefresh?: () => void;
  studentCount: number;
}

export const AttendanceFilterBar: React.FC<AttendanceFilterBarProps> = ({
  selectedDate,
  onDateChange,
  selectedClass,
  onClassChange,
  selectedBatch,
  onBatchChange,
  search,
  onSearchChange,
  viewMode,
  onToggleViewMode,
  onMarkAll,
  onSave,
  isSaving,
  isLoading,
  onRefresh,
  studentCount,
}) => {
  return (
    <div className="bg-white dark:bg-zinc-900 p-3.5 sm:p-4 rounded-2xl border border-slate-200/80 dark:border-zinc-800 shadow-2xs">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          {/* Left: Search Student & Batch Filter */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 flex-1 max-w-xl">
            <div className="flex-1">
              <CommonSearchBar
                placeholder="Search student by name or roll no..."
                value={search}
                onValueChange={onSearchChange}
              />
            </div>

            <div className="w-full sm:w-40 shrink-0">
              <CommonSelect
                value={selectedBatch}
                onValueChange={onBatchChange}
                options={BATCH_OPTIONS}
                placeholder="All Batches"
              />
            </div>
          </div>

          {/* Right: Quick Actions, View Toggle & Save Button */}
          <div className="flex items-center justify-end gap-2 shrink-0">
            <Button
              size="sm"
              variant="flat"
              isIconOnly
              onPress={onToggleViewMode}
              className="h-10 w-10 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-zinc-800 text-meraki-deep-teal dark:text-zinc-200 cursor-pointer"
              title={viewMode === "table" ? "Switch to Cards" : "Switch to Table"}
            >
              {viewMode === "table" ? <AlignHorizontallyBoldIcon width={16} height={16} /> : <AlignLeftBoldIcon width={16} height={16} />}
            </Button>

            <Button
              size="sm"
              onPress={onSave}
              isLoading={isSaving}
              isDisabled={studentCount === 0}
              className="bg-meraki-teal hover:bg-meraki-teal-hover text-white font-bold shadow-xs rounded-xl h-10 px-4 text-xs font-heading cursor-pointer"
              startContent={!isSaving && <CheckIcon width={15} height={15} />}
            >
              Save Attendance
            </Button>
          </div>
        </div>
      </div>
  );
};

export default AttendanceFilterBar;
