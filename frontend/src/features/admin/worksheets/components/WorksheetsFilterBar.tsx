import React from "react";
import { Button } from "@heroui/react";
import {
  HeroPlusIcon as Plus,
  HeroSearchIcon as SearchIcon,
  HeroLoaderIcon as LoadingIcon,
  HeroListIcon as AlignLeftBoldIcon,
  HeroGridIcon as AlignHorizontallyBoldIcon,
} from "../../../../components/common/HeroIcons";
import { CommonInput, CommonSelect } from "../../../../components/common";

interface WorksheetsFilterBarProps {
  search: string;
  onSearchChange: (value: string) => void;
  selectedClass: string;
  onClassChange: (value: string) => void;
  viewMode: "card" | "table";
  onToggleViewMode: () => void;
  onAddNew: () => void;
  isLoading?: boolean;
}

export const WorksheetsFilterBar: React.FC<WorksheetsFilterBarProps> = ({
  search,
  onSearchChange,
  selectedClass,
  onClassChange,
  viewMode,
  onToggleViewMode,
  onAddNew,
  isLoading = false,
}) => {
  return (
    <div className="space-y-4">
      {/* Header with Title and Add Button */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-meraki-border dark:border-zinc-800">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl md:text-2xl font-extrabold text-meraki-deep-teal dark:text-white tracking-tight font-heading">
              Worksheets Manager
            </h1>
            {isLoading && <LoadingIcon width={16} height={16} className="animate-spin text-meraki-teal" />}
          </div>
          <p className="text-xs md:text-sm text-meraki-muted dark:text-zinc-400 mt-0.5">
            Chapter-wise practice problem sets and numerical sheets for students.
          </p>
        </div>

        <Button
          size="sm"
          startContent={<Plus fill="currentColor" width={16} height={16} />}
          onPress={onAddNew}
          className="w-full sm:w-auto bg-meraki-teal hover:bg-meraki-teal-hover text-white font-bold shadow-xs h-9 px-4 text-xs rounded-xl font-heading"
        >
          Upload Worksheet
        </Button>
      </div>

      <div className="flex flex-col md:flex-row gap-3 items-stretch md:items-center justify-between">
        <div className="w-full md:max-w-xl">
          <CommonInput
            value={search}
            onValueChange={onSearchChange}
            placeholder="Search by chapter name or topic title..."
            startContent={<SearchIcon width={16} height={16} className="text-meraki-muted shrink-0" />}
          />
        </div>

        <div className="flex items-center gap-2.5 w-full md:w-auto">
          <div className="flex-1 sm:w-48 sm:flex-none">
            <CommonSelect
              value={selectedClass}
              onValueChange={onClassChange}
              options={[
                { value: "ALL", label: "All Classes" },
                { value: "9th", label: "Class 9th" },
                { value: "10th", label: "Class 10th" },
                { value: "11th", label: "Class 11th" },
                { value: "12th", label: "Class 12th" },
              ]}
            />
          </div>

          <Button
            size="sm"
            variant="bordered"
            onPress={onToggleViewMode}
            startContent={
              viewMode === "card" ? (
                <AlignLeftBoldIcon width={15} height={15} className="text-meraki-teal" />
              ) : (
                <AlignHorizontallyBoldIcon width={15} height={15} className="text-meraki-teal" />
              )
            }
            className="h-10 px-3.5 rounded-xl border-meraki-border hover:border-meraki-teal bg-meraki-surface dark:bg-zinc-900 text-xs font-bold text-meraki-deep-teal dark:text-zinc-200 font-heading shadow-2xs"
          >
            {viewMode === "card" ? "Table View" : "Cards View"}
          </Button>
        </div>
      </div>
    </div>
  );
};

export default WorksheetsFilterBar;
