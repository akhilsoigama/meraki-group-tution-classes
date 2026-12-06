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
    { key: "all", label: "All Classes", shortLabel: "All", count: counts.all },
    { key: "9th", label: "Class 9th", shortLabel: "Class 9", count: counts["9th"] },
    { key: "10th", label: "Class 10th", shortLabel: "Class 10", count: counts["10th"] },
    { key: "11th", label: "Class 11th", shortLabel: "Class 11", count: counts["11th"] },
    { key: "12th", label: "Class 12th", shortLabel: "Class 12", count: counts["12th"] },
  ];

  return (
    <div className="w-full select-none">
      {/* Contained horizontal scroll on mobile, responsive grid on tablets & desktop */}
      <div className="overflow-x-auto no-scrollbar flex sm:grid sm:grid-cols-5 p-1 rounded-2xl bg-slate-100/90 dark:bg-zinc-800/90 border border-slate-200/80 dark:border-zinc-700/80 gap-1 sm:gap-1.5 shadow-2xs">
        {tabs.map((tab) => {
          const isSelected = selectedStandard === tab.key;
          return (
            <button
              key={tab.key}
              type="button"
              onClick={() => onSelectStandard(tab.key)}
              className={`flex items-center justify-center gap-1.5 py-1.5 sm:py-2 px-3 sm:px-3 rounded-xl text-xs sm:text-sm font-heading transition-all duration-200 cursor-pointer shrink-0 sm:shrink min-h-[38px] sm:min-h-[40px] touch-manipulation whitespace-nowrap sm:w-full ${
                isSelected
                  ? "bg-meraki-teal text-white font-bold shadow-xs scale-[1.01]"
                  : "text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white hover:bg-white/60 dark:hover:bg-zinc-700/50 font-medium"
              }`}
            >
              <span className="hidden sm:inline truncate">{tab.label}</span>
              <span className="sm:hidden truncate">{tab.shortLabel}</span>
              <span
                className={`text-[10px] sm:text-[11px] font-mono px-1.5 py-0.5 rounded-md shrink-0 leading-none transition-colors ${
                  isSelected
                    ? "bg-white/20 text-white font-bold"
                    : "bg-slate-200/80 dark:bg-zinc-700 text-zinc-600 dark:text-zinc-300 font-semibold"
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

export default StudentsStandardTabs;
