import React from "react";
import { Button } from "@heroui/react";
import { Plus, Search, Loader2, Table2, LayoutGrid } from "lucide-react";
import { CommonInput, CommonSelect } from "../../../../components/common";

interface StudentsFilterBarProps {
  search: string;
  onSearchChange: (value: string) => void;
  selectedBatch: string;
  onBatchChange: (value: string) => void;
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
  viewMode,
  onToggleViewMode,
  onAddNew,
  isLoading,
}) => {
  return (
    <div className="space-y-4">
      {/* Header with Title and Add Button */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-meraki-border dark:border-zinc-800">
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
          className="bg-meraki-teal hover:bg-meraki-teal-hover text-white font-bold shadow-xs h-9 px-4 text-xs rounded-xl font-heading"
        >
          Add New Student
        </Button>
      </div>

      <div className="flex flex-col md:flex-row gap-3 items-stretch md:items-center justify-between">
        <div className="w-full md:max-w-xl">
          <CommonInput
            value={search}
            onValueChange={onSearchChange}
            placeholder="Search by name, roll no, phone..."
            startContent={<Search size={16} className="text-meraki-muted shrink-0" />}
          />
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="w-56">
            <CommonSelect
              value={selectedBatch}
              onValueChange={onBatchChange}
              options={[
                { value: "all", label: "All Batches / Slots" },
                { value: "Batch A", label: "Batch A (Slot 1: 3:30–5:30 PM)" },
                { value: "Batch B", label: "Batch B (Slot 2: 5:30–7:30 PM)" },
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
            className="h-10 px-3.5 rounded-xl border-meraki-border hover:border-meraki-teal bg-meraki-surface dark:bg-zinc-900 text-xs font-bold text-meraki-deep-teal dark:text-zinc-200 font-heading shadow-2xs"
          >
            {viewMode === "card" ? "Table View" : "Cards View"}
          </Button>
        </div>
      </div>
    </div>
  );
};
