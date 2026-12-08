import React, { useState, useMemo } from "react";
import { Skeleton } from "@heroui/react";
import {
  HeroCalendarIcon as Calendar,
  HeroChevronRightIcon as ChevronRight,
} from "../../../../components/common/HeroIcons";
import { AttendanceSessionSummaryItem, formatDateDMY } from "../attendance.types";
import {
  PrimaryActionButton,
  CommonSearchBar,
  CommonPagination,
  usePagination,
} from "../../../../components/common";

interface AttendanceSessionsCatalogProps {
  sessions: AttendanceSessionSummaryItem[];
  isLoading: boolean;
  selectedStandard: string;
  onSelectSession: (session: AttendanceSessionSummaryItem) => void;
  onTakeAttendance: () => void;
}

export const AttendanceSessionsCatalog: React.FC<AttendanceSessionsCatalogProps> = ({
  sessions,
  isLoading,
  selectedStandard,
  onSelectSession,
  onTakeAttendance,
}) => {
  const [searchQuery, setSearchQuery] = useState("");
  const [batchFilter, setBatchFilter] = useState<string>("ALL");
  const [monthFilter, setMonthFilter] = useState<string>("ALL");

  // Derive unique months for filtering
  const availableMonths = useMemo(() => {
    const months = new Set<string>();
    sessions.forEach((s) => {
      if (s.date) {
        const parts = s.date.split("-");
        if (parts.length >= 2) {
          months.add(`${parts[0]}-${parts[1]}`);
        }
      }
    });
    return Array.from(months).sort().reverse();
  }, [sessions]);

  // Filtered and deduplicated session records (Strictly 1 session per date and batch)
  const filteredSessions = useMemo(() => {
    const rawFiltered = sessions.filter((s) => {
      // Must match selected standard (e.g. 10th or 11th)
      if (selectedStandard && selectedStandard !== "ALL") {
        const batchLower = (s.batch || "").toLowerCase();
        if (!batchLower.includes(selectedStandard.toLowerCase())) {
          return false;
        }
      }
      if (batchFilter !== "ALL") {
        if (!s.batch?.toLowerCase().includes(batchFilter.toLowerCase())) {
          return false;
        }
      }
      if (monthFilter !== "ALL") {
        if (!s.date?.startsWith(monthFilter)) {
          return false;
        }
      }
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const dateStr = formatDateDMY(s.date).toLowerCase();
        const batchStr = (s.batch || "").toLowerCase();
        return dateStr.includes(q) || batchStr.includes(q);
      }
      return true;
    });

    // Deduplicate by (date + normalized batch) to guarantee strictly 1 session register per day/batch
    const map = new Map<string, AttendanceSessionSummaryItem>();
    rawFiltered.forEach((item) => {
      // Normalize batch: remove hyphens, parentheses, extra spaces
      const cleanBatch = (item.batch || "ALL")
        .replace(/[()\-]/g, " ")
        .replace(/\s+/g, " ")
        .trim()
        .toLowerCase();
      const key = `${item.date}_${cleanBatch}`;
      if (!map.has(key)) {
        map.set(key, { ...item });
      } else {
        const existing = map.get(key)!;
        const total = existing.totalMarked + item.totalMarked;
        const present = existing.presentCount + item.presentCount;
        const absent = existing.absentCount + item.absentCount;
        const late = existing.lateCount + item.lateCount;
        const rate = total > 0 ? `${Math.round(((present + late * 0.5) / total) * 100)}%` : "0%";
        map.set(key, {
          ...existing,
          totalMarked: total,
          presentCount: present,
          absentCount: absent,
          lateCount: late,
          rate,
        });
      }
    });

    return Array.from(map.values());
  }, [sessions, batchFilter, monthFilter, searchQuery, selectedStandard]);

  const {
    page,
    setPage,
    totalPages,
    pageSize,
    totalItems,
    paginatedItems: paginatedSessions,
  } = usePagination(
    filteredSessions,
    12,
    `${selectedStandard}|${batchFilter}|${monthFilter}|${searchQuery}`
  );

  const getDayOfWeek = (dateStr: string) => {
    try {
      const d = new Date(dateStr);
      return d.toLocaleDateString("en-IN", { weekday: "short" });
    } catch {
      return "";
    }
  };

  const getFormattedDayMonth = (dateStr: string) => {
    try {
      const d = new Date(dateStr);
      const day = String(d.getDate()).padStart(2, "0");
      const month = d.toLocaleDateString("en-IN", { month: "short" });
      return { day, month };
    } catch {
      return { day: "—", month: "" };
    }
  };

  return (
    <div className="space-y-4">
      {/* 1. Sleek Sessions Toolbar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-2.5 pt-1">
        {/* Row 1 on Mobile: Title + Batch Chips */}
        <div className="flex items-center justify-between gap-2 w-full md:w-auto">
          <div className="flex items-center gap-2">
            <h2 className="text-sm sm:text-base font-extrabold text-meraki-deep-teal dark:text-white font-heading">
              Class {selectedStandard} Sessions
            </h2>
           
          </div>

       
         
        </div>

        {/* Row 2 on Mobile (or Inline on Desktop): Search + Desktop Batch Chips + Month Chips */}
        <div className="flex items-center gap-2 w-full md:w-auto">
          {/* Quick Search */}
          <div className="flex-1 md:w-56">
            <CommonSearchBar
              size="sm"
              placeholder="Search date or batch..."
              value={searchQuery}
              onValueChange={setSearchQuery}
            />
          </div>

        

          {/* Month Selector */}
          {availableMonths.length > 1 && (
            <div className="flex items-center bg-slate-100 dark:bg-zinc-800/80 p-0.5 rounded-xl border border-slate-200/80 dark:border-zinc-700/80 text-xs font-heading shrink-0 overflow-x-auto scrollbar-none">
              {availableMonths.slice(0, 3).map((m) => {
                const [year, month] = m.split("-");
                const monthName = new Date(Number(year), Number(month) - 1).toLocaleString("en-IN", {
                  month: "short",
                });
                return (
                  <button
                    key={m}
                    type="button"
                    onClick={() => setMonthFilter(monthFilter === m ? "ALL" : m)}
                    className={`px-2 py-0.5 md:px-2.5 md:py-1 rounded-lg text-[11px] md:text-xs font-bold font-mono transition-all cursor-pointer ${
                      monthFilter === m
                        ? "bg-white dark:bg-zinc-900 text-meraki-teal dark:text-teal-400 shadow-2xs"
                        : "text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white"
                    }`}
                  >
                    {monthName}
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* 2. Loading Skeletons */}
      {isLoading && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
          {[1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
            <div
              key={i}
              className="p-3.5 rounded-2xl border border-slate-200/80 dark:border-zinc-800 bg-white dark:bg-zinc-900 flex flex-col justify-between gap-3 shadow-2xs"
            >
              <div className="flex items-center justify-between">
                <Skeleton className="w-10 h-10 rounded-xl" />
                <Skeleton className="h-6 w-14 rounded-lg" />
              </div>
              <div className="space-y-1.5 mt-1">
                <Skeleton className="h-4 w-28 rounded-md" />
                <Skeleton className="h-3 w-20 rounded-md" />
              </div>
            </div>
          ))}
        </div>
      )}

      {/* 3. Empty State */}
      {!isLoading && filteredSessions.length === 0 && (
        <div className="p-10 text-center bg-white dark:bg-zinc-900 border border-slate-200/80 dark:border-zinc-800 rounded-2xl shadow-2xs space-y-3">
          <Calendar className="w-10 h-10 text-meraki-muted mx-auto opacity-40" />
          <h3 className="text-sm font-bold text-meraki-deep-teal dark:text-white font-heading">
            No Attendance Sessions Found
          </h3>
          <p className="text-xs text-meraki-muted dark:text-zinc-400 max-w-sm mx-auto">
            No sessions match the current filter. Take daily attendance to create a new session register.
          </p>
          <PrimaryActionButton onPress={onTakeAttendance} className="h-9 text-xs">
            Take Attendance
          </PrimaryActionButton>
        </div>
      )}

      {/* 4. Professional Session Cards (4 columns on Desktop, Clean Proportions, No Present/Absent) */}
      {!isLoading && filteredSessions.length > 0 && (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
            {paginatedSessions.map((session, idx) => {
            const isToday =
              session.date === new Date().toISOString().split("T")[0];
            const rateNum = parseInt(session.rate) || 0;
            const isGood = rateNum >= 85;
            const { day, month } = getFormattedDayMonth(session.date);

            return (
              <div
                key={`${session.date}-${session.batch}-${idx}`}
                onClick={() => onSelectSession(session)}
                className="group p-4 rounded-2xl bg-white dark:bg-zinc-900 border border-slate-200/80 dark:border-zinc-800 hover:border-meraki-teal/50 dark:hover:border-teal-500/50 shadow-2xs transition-all duration-150 cursor-pointer hover:shadow-xs active:scale-[0.99] flex flex-col justify-between gap-3"
              >
                {/* Top: Date Badge & Today / Rate Pill */}
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <div className="w-10 h-10 rounded-xl bg-slate-100 dark:bg-zinc-800 text-meraki-deep-teal dark:text-white flex flex-col items-center justify-center shrink-0 border border-slate-200/80 dark:border-zinc-700/80 font-mono shadow-2xs">
                      <span className="text-sm font-black leading-none">{day}</span>
                      <span className="text-[10px] font-bold text-meraki-muted dark:text-zinc-400 uppercase mt-0.5 leading-none">
                        {month}
                      </span>
                    </div>
                    {isToday && (
                      <span className="px-2 py-0.5 rounded-full bg-teal-100 dark:bg-teal-950/80 text-meraki-teal dark:text-teal-400 font-extrabold text-[10px] uppercase font-mono">
                        Today
                      </span>
                    )}
                  </div>

                  <div
                    className={`px-2.5 py-1 rounded-xl font-bold font-mono text-xs border ${
                      isGood
                        ? "bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 border-emerald-200 dark:border-emerald-800"
                        : "bg-amber-50 dark:bg-amber-950/40 text-amber-600 dark:text-amber-400 border-amber-200 dark:border-amber-800"
                    }`}
                  >
                    {session.rate}
                  </div>
                </div>

                {/* Middle: Date string & Batch name (NO Present/Absent count per request) */}
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5 truncate">
                    <span className="font-bold text-xs sm:text-sm text-meraki-deep-teal dark:text-white font-heading group-hover:text-meraki-teal transition-colors truncate">
                      {formatDateDMY(session.date)}
                    </span>
                    <span className="text-xs text-meraki-muted dark:text-zinc-400 font-heading shrink-0">
                      ({getDayOfWeek(session.date)})
                    </span>
                  </div>

                  <div className="text-xs font-semibold text-zinc-700 dark:text-zinc-300 font-mono mt-1 truncate">
                    {session.batch || "All Batches"}
                  </div>
                </div>

                {/* Bottom: Action hint with smooth arrow */}
                <div className="pt-2 border-t border-slate-100 dark:border-zinc-800/80 flex items-center justify-between text-xs text-meraki-muted dark:text-zinc-400 font-heading group-hover:text-meraki-teal transition-colors">
                  <span className="text-[11px] font-semibold">Open Register</span>
                  <ChevronRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-1 text-zinc-400 group-hover:text-meraki-teal" />
                </div>
              </div>
            );
          })}
          </div>
          <CommonPagination
            page={page}
            totalPages={totalPages}
            totalItems={totalItems}
            pageSize={pageSize}
            itemLabel="sessions"
            onPageChange={setPage}
          />
        </>
      )}
    </div>
  );
};

export default AttendanceSessionsCatalog;
