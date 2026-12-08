import React from "react";
import { Button, Chip } from "@heroui/react";
import {
  Plus,
  SearchIcon,
  CloseIcon,
} from "@heroui/shared-icons";
import { HeroGraduationIcon as GraduationCap } from "../../../../components/common/HeroIcons";
import { CommonInput, CommonSelect } from "../../../../components/common";

export interface StudentsFilterBarProps {
  search: string;
  onSearchChange: (value: string) => void;
  selectedBatch: string;
  onBatchChange: (value: string) => void;
  selectedStatus: string;
  onStatusChange: (value: string) => void;
  onAddNew: () => void;
  onBulkPromote?: () => void;
  isLoading: boolean;
  totalCount?: number;
  viewMode?: "card" | "table";
  onToggleViewMode?: () => void;
}

export const StudentsFilterBar: React.FC<StudentsFilterBarProps> = ({
  search,
  onSearchChange,
  selectedBatch,
  onBatchChange,
  selectedStatus,
  onStatusChange,
  onAddNew,
  onBulkPromote,
  isLoading,
  totalCount,
}) => {
  return (
    <div className="space-y-3 sm:space-y-4">
      {/* 1. Header with Title, Count & Primary Action Button */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4 pb-3 sm:pb-4 border-b border-slate-200/80 dark:border-zinc-800">
        <div className="min-w-0">
          <div className="flex items-center gap-2 sm:gap-2.5 flex-wrap">
            <h1 className="text-lg sm:text-2xl font-black text-meraki-deep-teal dark:text-white tracking-tight font-heading truncate">
              Student Directory
            </h1>
            {typeof totalCount === "number" && (
              <Chip
                size="sm"
                variant="flat"
                className="bg-meraki-teal/10 dark:bg-teal-950/60 text-meraki-teal dark:text-teal-400 font-mono font-bold text-[11px] sm:text-xs h-6 px-2"
              >
                {totalCount} Enrolled
              </Chip>
            )}
          </div>
          <p className="text-xs sm:text-sm text-zinc-500 dark:text-zinc-400 font-normal mt-0.5 truncate">
            Manage registrations, class batches, attendance rates, and fee schedules.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 w-full sm:w-auto shrink-0">
          {onBulkPromote && (
            <Button
              size="sm"
              variant="flat"
              startContent={<GraduationCap className="w-4 h-4 shrink-0" />}
              onPress={onBulkPromote}
              className="w-full sm:w-auto bg-meraki-teal/10 hover:bg-meraki-teal/20 text-meraki-teal dark:bg-teal-950/60 dark:hover:bg-teal-900/60 dark:text-teal-300 font-bold h-9 sm:h-10 px-4 text-xs rounded-xl font-heading shrink-0 transition-transform active:scale-95 cursor-pointer border border-meraki-teal/20"
            >
              Promote All (Standard)
            </Button>
          )}
          <Button
            size="sm"
            startContent={<Plus fill="currentColor" width={15} height={15} />}
            onPress={onAddNew}
            className="w-full sm:w-auto bg-meraki-teal hover:bg-meraki-teal-hover text-white font-bold shadow-xs h-9 sm:h-10 px-4 text-xs rounded-xl font-heading shrink-0 transition-transform active:scale-95 cursor-pointer"
          >
            Enroll New Student
          </Button>
        </div>
      </div>

      {/* 2. Responsive Search & Filter Toolbar */}
      <div className="flex flex-col md:flex-row gap-2.5 sm:gap-3 items-stretch md:items-center justify-between">
        {/* Search input: Full width on mobile, flex-1 on desktop */}
        <div className="flex-1 min-w-0 w-full">
          <CommonInput
            type="search"
            name="studentSearchQuery"
            autoComplete="off"
            value={search}
            onValueChange={onSearchChange}
            placeholder="Search by name, roll no, phone..."
            startContent={<SearchIcon width={16} height={16} className="text-zinc-400 shrink-0" />}
            endContent={
              search ? (
                <button
                  type="button"
                  onClick={() => onSearchChange("")}
                  className="p-1 rounded-lg hover:bg-slate-200 dark:hover:bg-zinc-700 text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 transition-colors cursor-pointer"
                  title="Clear search"
                >
                  <CloseIcon className="w-3.5 h-3.5" />
                </button>
              ) : undefined
            }
          />
        </div>

        {/* Filters: 2-column compact grid on mobile (50% each), inline on desktop */}
        <div className="grid grid-cols-2 gap-2 sm:flex sm:items-center sm:gap-3 shrink-0">
          <div className="w-full sm:w-48">
            <CommonSelect
              value={selectedBatch}
              onValueChange={onBatchChange}
              options={[
                { value: "all", label: "All Batches" },
                { value: "Batch A", label: "Batch A (Slot 1)" },
                { value: "Batch B", label: "Batch B (Slot 2)" },
              ]}
            />
          </div>

          <div className="w-full sm:w-40">
            <CommonSelect
              value={selectedStatus}
              onValueChange={onStatusChange}
              options={[
                { value: "ALL", label: "All Statuses" },
                { value: "ACTIVE", label: "Active" },
                { value: "INACTIVE", label: "Inactive" },
              ]}
            />
          </div>
        </div>
      </div>
    </div>
  );
};

export default StudentsFilterBar;
