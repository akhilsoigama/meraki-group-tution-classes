import React from "react";
import { Card, CardBody, Tabs, Tab, Chip, Button } from "@heroui/react";
import CommonSearchBar from "./CommonSearchBar";
import { DOUBT_SUBJECT_FILTERS, DoubtSubjectFilter } from "../../utils/doubtParser";

export type DoubtStatusTab = "ALL" | "PENDING" | "RESOLVED";

interface DoubtFilterBarProps {
  statusFilter: DoubtStatusTab;
  onStatusChange: (status: DoubtStatusTab) => void;
  subjectFilter: DoubtSubjectFilter;
  onSubjectChange: (subject: DoubtSubjectFilter) => void;
  searchQuery: string;
  onSearchChange: (value: string) => void;
  counts: {
    total: number;
    pending: number;
    resolved: number;
  };
  labels?: {
    all: string;
    pending: string;
    resolved: string;
  };
  searchPlaceholder?: string;
}

/**
 * Shared borderless HeroUI filter toolbar for Student and Admin doubts feeds.
 */
export const DoubtFilterBar: React.FC<DoubtFilterBarProps> = ({
  statusFilter,
  onStatusChange,
  subjectFilter,
  onSubjectChange,
  searchQuery,
  onSearchChange,
  counts,
  labels = {
    all: "All Doubts",
    pending: "Pending",
    resolved: "Answered",
  },
  searchPlaceholder = "Search by question, chapter, or subject...",
}) => {
  const statusTabs: { key: DoubtStatusTab; label: string; count: number }[] = [
    { key: "ALL", label: labels.all, count: counts.total },
    { key: "PENDING", label: labels.pending, count: counts.pending },
    { key: "RESOLVED", label: labels.resolved, count: counts.resolved },
  ];

  return (
    <Card shadow="sm" radius="lg" className="bg-meraki-surface dark:bg-zinc-900 border-none">
      <CardBody className="p-3.5 sm:p-4 space-y-3">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <Tabs
            aria-label="Doubt status filter"
            selectedKey={statusFilter}
            onSelectionChange={(key) => onStatusChange(key as DoubtStatusTab)}
            size="sm"
            variant="solid"
            classNames={{
              tabList: "bg-slate-100 dark:bg-zinc-800/90 p-1 rounded-xl w-full md:w-auto",
              cursor: "bg-meraki-teal rounded-lg shadow-xs",
              tab: "h-8 px-3 text-xs font-bold font-heading",
              tabContent:
                "group-data-[selected=true]:text-white text-meraki-muted dark:text-zinc-400 flex items-center gap-1.5",
            }}
          >
            {statusTabs.map((tab) => (
              <Tab
                key={tab.key}
                title={
                  <div className="flex items-center gap-1.5">
                    <span>{tab.label}</span>
                    <Chip
                      size="sm"
                      variant="flat"
                      className={`h-4 px-1 text-[10px] font-mono ${
                        statusFilter === tab.key
                          ? "bg-white/20 text-white"
                          : "bg-slate-200/80 dark:bg-zinc-700 text-meraki-muted dark:text-zinc-300"
                      }`}
                    >
                      {tab.count}
                    </Chip>
                  </div>
                }
              />
            ))}
          </Tabs>

          <CommonSearchBar
            value={searchQuery}
            onValueChange={onSearchChange}
            placeholder={searchPlaceholder}
            size="sm"
            className="md:max-w-xs"
          />
        </div>

        {/* HeroUI Subject Filter Pills */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5 no-scrollbar">
          {DOUBT_SUBJECT_FILTERS.map((subj) => {
            const active = subjectFilter === subj;
            return (
              <Button
                key={subj}
                size="sm"
                radius="full"
                variant={active ? "solid" : "flat"}
                onPress={() => onSubjectChange(subj)}
                className={`h-7 px-3 text-[11px] font-bold whitespace-nowrap shrink-0 font-heading cursor-pointer ${
                  active
                    ? "bg-meraki-deep-teal dark:bg-meraki-teal text-white"
                    : "bg-slate-100 dark:bg-zinc-800 text-meraki-muted dark:text-zinc-400 hover:text-meraki-deep-teal dark:hover:text-zinc-200"
                }`}
              >
                {subj === "ALL" ? "All Subjects" : subj}
              </Button>
            );
          })}
        </div>
      </CardBody>
    </Card>
  );
};
