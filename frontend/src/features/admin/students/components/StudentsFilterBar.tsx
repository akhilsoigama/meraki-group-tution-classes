import React from "react";
import { Button } from "@heroui/react";
import { Plus, Search, Loader2, Table2, LayoutGrid } from "lucide-react";
import { CommonInput, CommonSelect } from "../../../../components/common";

interface StudentsFilterBarProps {
  search: string;
  onSearchChange: (value: string) => void;
  selectedBatch: string;
  onBatchChange: (value: string) => void;
  selectedStatus: string;
  onStatusChange: (value: string) => void;
  viewMode: "card" | "table";
  onToggleViewMode: () => void;
  onAddNew: () => void;
  isLoading: boolean;
}

export const StudentsFilterBar: React.FC<StudentsFilterBarProps> = ({
  search,
  onSearchChange,
  selectedBatch,
  onBatchChange,
  selectedStatus,
  onStatusChange,
  viewMode,
  onToggleViewMode,
  onAddNew,
  isLoading,
}) => {
  return (
    <div className="space-y-4">
      {/* Header with Title and Add Button */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4 pb-4 border-b border-meraki-border dark:border-zinc-800">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl md:text-2xl font-extrabold text-meraki-deep-teal dark:text-white tracking-tight font-heading">
              Meraki Student Directory
            </h1>
            {isLoading && <Loader2 size={16} className="animate-spin text-meraki-teal" />}
          </div>
          <p className="text-xs md:text-sm text-meraki-muted dark:text-zinc-400 mt-0.5">
            Manage student registrations, parent contacts, and Batch A / Batch B assignments.
          </p>
        </div>

        <Button
          size="sm"
          startContent={<Plus size={16} />}
          onPress={onAddNew}
          className="w-full sm:w-auto bg-meraki-teal hover:bg-meraki-teal-hover text-white font-bold shadow-xs h-10 px-4 text-xs rounded-xl font-heading touch-manipulation"
        >
          Add New Student
        </Button>
      </div>

      <div className="flex flex-col sm:flex-row gap-2.5 sm:gap-3 items-stretch sm:items-center justify-between">
        <div className="w-full sm:max-w-md lg:max-w-xl">
          <CommonInput
            value={search}
            onValueChange={onSearchChange}
            placeholder="Search by name, roll no, phone..."
            startContent={<Search size={16} className="text-meraki-muted shrink-0" />}
          />
        </div>

        <div className="flex flex-wrap sm:flex-nowrap items-center gap-2 w-full sm:w-auto">
          <div className="flex-1 sm:w-52 sm:flex-initial">
            <CommonSelect
              value={selectedBatch}
              onValueChange={onBatchChange}
              options={[
                { value: "all", label: "All Batches / Slots" },
                { value: "Batch A", label: "Batch A (Slot 1)" },
                { value: "Batch B", label: "Batch B (Slot 2)" },
              ]}
            />
          </div>

          <div className="w-36 sm:w-36">
            <CommonSelect
              value={selectedStatus}
              onValueChange={onStatusChange}
              options={[
                { value: "ALL", label: "All Status" },
                { value: "ACTIVE", label: "Active Students" },
                { value: "INACTIVE", label: "Inactive / Left" },
              ]}
            />
          </div>

          <Button
            size="sm"
            variant="bordered"
            onPress={onToggleViewMode}
            startContent={
              viewMode === "card" ? (
                <Table2 size={15} className="text-meraki-teal" />
              ) : (
                <LayoutGrid size={15} className="text-meraki-teal" />
              )
            }
            className="h-10 px-3.5 rounded-xl border-meraki-border hover:border-meraki-teal bg-meraki-surface dark:bg-zinc-900 text-xs font-bold text-meraki-deep-teal dark:text-zinc-200 font-heading shadow-2xs shrink-0 touch-manipulation"
          >
            <span className="hidden sm:inline">{viewMode === "card" ? "Table View" : "Cards View"}</span>
            <span className="sm:hidden">{viewMode === "card" ? "Table" : "Cards"}</span>
          </Button>
        </div>
      </div>
    </div>
  );
};
