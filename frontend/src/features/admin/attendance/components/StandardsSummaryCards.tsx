import React from "react";
import { Card, CardBody, Button, Chip } from "@heroui/react";
import { TagUser, SuccessIcon, InfoCircleIcon, Plus, User } from "@heroui/shared-icons";
import { StandardOverviewItem } from "../attendance.types";

interface StandardsSummaryCardsProps {
  standards: StandardOverviewItem[];
  selectedStandard: string;
  onSelectStandard: (std: string) => void;
  onQuickTakeAttendance: (std: string) => void;
  isLoading?: boolean;
}

export const StandardsSummaryCards: React.FC<StandardsSummaryCardsProps> = ({
  standards,
  selectedStandard,
  onSelectStandard,
  onQuickTakeAttendance,
  isLoading = false,
}) => {
  const fallbackStandards: StandardOverviewItem[] = [
    { standard: "9th", label: "Class 9th", enrolledCount: 0, todayMarked: false, todayPresent: 0, todayAbsent: 0, todayRate: "0%" },
    { standard: "10th", label: "Class 10th", enrolledCount: 0, todayMarked: false, todayPresent: 0, todayAbsent: 0, todayRate: "0%" },
    { standard: "11th", label: "Class 11th", enrolledCount: 0, todayMarked: false, todayPresent: 0, todayAbsent: 0, todayRate: "0%" },
    { standard: "12th", label: "Class 12th", enrolledCount: 0, todayMarked: false, todayPresent: 0, todayAbsent: 0, todayRate: "0%" },
  ];

  const displayList = standards && standards.length > 0 ? standards : fallbackStandards;

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      {displayList.map((item) => {
        const isSelected = selectedStandard === item.standard;
        return (
          <Card
            key={item.standard}
            isPressable
            onPress={() => onSelectStandard(item.standard)}
            className={`transition-all duration-200 border rounded-2xl cursor-pointer text-left shadow-2xs ${
              isSelected
                ? "bg-teal-50/70 dark:bg-teal-950/30 border-meraki-teal dark:border-teal-500 ring-2 ring-meraki-teal/30"
                : "bg-white dark:bg-zinc-900 border-meraki-border dark:border-zinc-800 hover:border-slate-300 dark:hover:border-zinc-700"
            }`}
          >
            <CardBody className="p-4 sm:p-5 flex flex-col justify-between h-full gap-3">
              {/* Header: Class Badge & Selection Indicator */}
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-2.5">
                  <div
                    className={`w-10 h-10 rounded-xl flex items-center justify-center font-bold shrink-0 transition-colors ${
                      isSelected
                        ? "bg-meraki-teal text-white shadow-xs"
                        : "bg-meraki-teal/10 dark:bg-teal-950/60 text-meraki-teal dark:text-teal-400"
                    }`}
                  >
                    <TagUser fill="currentColor" className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="font-extrabold text-base text-meraki-deep-teal dark:text-white font-heading">
                      {item.label}
                    </h3>
                    <div className="flex items-center gap-1.5 text-xs text-meraki-muted font-mono mt-0.5">
                      <User fill="currentColor" className="w-3.5 h-3.5" />
                      <span>{item.enrolledCount} Enrolled</span>
                    </div>
                  </div>
                </div>

                {isSelected && (
                  <Chip
                    size="sm"
                    className="bg-meraki-teal text-white font-bold text-[10px] uppercase font-mono px-1.5"
                  >
                    Active
                  </Chip>
                )}
              </div>

              {/* Status Section: Today's Status */}
              <div className="pt-2 border-t border-slate-100 dark:border-zinc-800/80">
                <span className="text-[10px] font-semibold text-meraki-muted uppercase tracking-wider block mb-1.5">
                  Today's Attendance
                </span>

                {item.todayMarked ? (
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs font-mono">
                      <span className="inline-flex items-center gap-1 font-bold text-emerald-600 dark:text-emerald-400">
                        <SuccessIcon fill="currentColor" className="w-3.5 h-3.5" />
                        Marked ({item.todayRate})
                      </span>
                      <span className="text-zinc-500 dark:text-zinc-400 text-[11px]">
                        {item.todayPresent}P / {item.todayAbsent}A
                      </span>
                    </div>
                    {/* Progress Bar */}
                    <div className="w-full h-1.5 bg-slate-100 dark:bg-zinc-800 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-emerald-500 rounded-full transition-all"
                        style={{ width: item.todayRate || "0%" }}
                      />
                    </div>
                  </div>
                ) : (
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1 text-xs font-medium text-amber-600 dark:text-amber-400">
                      <InfoCircleIcon fill="currentColor" className="w-3.5 h-3.5" />
                      Pending Today
                    </span>
                    <Button
                      size="sm"
                      variant="flat"
                      startContent={<Plus fill="currentColor" className="w-3 h-3" />}
                      className="h-7 text-[11px] font-bold bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300 rounded-lg px-2.5 font-heading"
                      onPress={(e) => {
                        onQuickTakeAttendance(item.standard);
                      }}
                    >
                      Mark Now
                    </Button>
                  </div>
                )}
              </div>
            </CardBody>
          </Card>
        );
      })}
    </div>
  );
};
