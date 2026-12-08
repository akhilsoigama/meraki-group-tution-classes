import React from "react";
import { Button } from "@heroui/react";
import {
  HeroCheckIcon as CheckIcon,
  HeroGridIcon as LayoutGrid,
  HeroListIcon as List,
} from "../../../../components/common/HeroIcons";
import {
  CommonSelect,
  CommonSearchBar,
} from "../../../../components/common";
import { BATCH_OPTIONS } from "../attendance.types";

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
  selectedBatch,
  onBatchChange,
  search,
  onSearchChange,
  viewMode,
  onToggleViewMode,
  onSave,
  isSaving,
  studentCount,
}) => {
  return (
    <div className="bg-white dark:bg-zinc-900 p-3 sm:p-4 rounded-2xl border border-slate-200/80 dark:border-zinc-800 shadow-2xs space-y-3">
      {/* Tier 1 on Mobile: Full-width search */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-2.5 sm:gap-3">
        <div className="flex-1 w-full">
          <CommonSearchBar
            placeholder="Search student by name or roll number..."
            value={search}
            onValueChange={onSearchChange}
          />
        </div>

        {/* Tier 2: Batch Select + Unified Segmented Switcher + Save Button */}
        <div className="flex items-center gap-2 flex-wrap sm:flex-nowrap justify-between sm:justify-end shrink-0 w-full md:w-auto">
          {/* Batch Selector */}
          <div className="w-[140px] sm:w-40 shrink-0">
            <CommonSelect
              value={selectedBatch}
              onValueChange={onBatchChange}
              options={BATCH_OPTIONS}
              placeholder="All Batches"
            />
          </div>

          {/* Unified Segmented View Switcher */}
          <div className="inline-flex items-center p-1 rounded-xl bg-slate-100 dark:bg-zinc-800 border border-slate-200/80 dark:border-zinc-700/80 shrink-0">
            <button
              type="button"
              onClick={() => viewMode !== "card" && onToggleViewMode()}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-heading font-bold transition-all cursor-pointer ${
                viewMode === "card"
                  ? "bg-white dark:bg-zinc-900 text-meraki-teal dark:text-teal-400 shadow-2xs"
                  : "text-zinc-500 dark:text-zinc-400 hover:text-zinc-800 dark:hover:text-zinc-200"
              }`}
              title="Cards View"
            >
              <LayoutGrid size={14} />
              <span className="hidden sm:inline">Cards</span>
            </button>
            <button
              type="button"
              onClick={() => viewMode !== "table" && onToggleViewMode()}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-heading font-bold transition-all cursor-pointer ${
                viewMode === "table"
                  ? "bg-white dark:bg-zinc-900 text-meraki-teal dark:text-teal-400 shadow-2xs"
                  : "text-zinc-500 dark:text-zinc-400 hover:text-zinc-800 dark:hover:text-zinc-200"
              }`}
              title="Table View"
            >
              <List size={14} />
              <span className="hidden sm:inline">Table</span>
            </button>
          </div>

          {/* Save Button */}
          <Button
            size="sm"
            onPress={onSave}
            isLoading={isSaving}
            isDisabled={studentCount === 0}
            className="flex-1 sm:flex-initial bg-meraki-teal hover:bg-meraki-teal-hover text-white font-bold shadow-xs rounded-xl h-10 px-4 text-xs font-heading cursor-pointer whitespace-nowrap"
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
