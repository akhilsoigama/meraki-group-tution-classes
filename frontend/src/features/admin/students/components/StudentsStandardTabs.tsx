import React from "react";

export interface StudentsStandardTabsProps {
  selectedStandard: string;
  onSelectStandard: (std: string) => void;
  counts: {
    all: number;
    "9th": number;
    "10th": number;
    "11th": number;
    "12th": number;
  };
}

export const StudentsStandardTabs: React.FC<StudentsStandardTabsProps> = ({
  selectedStandard,
  onSelectStandard,
  counts,
}) => {
  const tabs = [
    { key: "all", label: "All Classes", count: counts.all },
    { key: "9th", label: "Class 9th", count: counts["9th"] },
    { key: "10th", label: "Class 10th", count: counts["10th"] },
    { key: "11th", label: "Class 11th", count: counts["11th"] },
    { key: "12th", label: "Class 12th", count: counts["12th"] },
  ];

  return (
    <div className="w-full">
      <div className="flex sm:grid sm:grid-cols-5 p-1 sm:p-1.5 rounded-2xl bg-slate-100/90 dark:bg-zinc-800/80 border border-slate-200/80 dark:border-zinc-700/80 gap-1 sm:gap-1.5 select-none shadow-2xs overflow-x-auto no-scrollbar scroll-smooth">
        {tabs.map((tab) => {
          const isSelected = selectedStandard === tab.key;
          return (
            <button
              key={tab.key}
              type="button"
              onClick={() => onSelectStandard(tab.key)}
              className={`flex items-center justify-center gap-1.5 sm:gap-2 py-2 sm:py-2.5 px-3 sm:px-2 rounded-xl text-xs sm:text-sm font-bold font-heading transition-all duration-150 cursor-pointer shrink-0 sm:shrink sm:w-full whitespace-nowrap min-h-[40px] touch-manipulation ${
                isSelected
                  ? "bg-meraki-teal text-white shadow-xs"
                  : "text-zinc-600 dark:text-zinc-400 hover:text-meraki-deep-teal dark:hover:text-white hover:bg-white/60 dark:hover:bg-zinc-700/40"
              }`}
            >
              <span>{tab.label}</span>
              <span
                className={`text-[10px] sm:text-[11px] font-mono px-2 py-0.5 rounded-md sm:rounded-lg shrink-0 leading-none transition-colors ${
                  isSelected
                    ? "bg-white/25 text-white font-bold"
                    : "bg-slate-200/70 dark:bg-zinc-700/60 text-zinc-600 dark:text-zinc-300 font-semibold"
                }`}
              >
                {tab.count}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
};
