import React from "react";
import { Avatar, Skeleton } from "@heroui/react";
import { Activity } from "@heroui/shared-icons";
import { StudentScoreRow } from "../marks.types";

export interface MarksheetTableProps {
  students: StudentScoreRow[];
  totalMaxMarks: number;
  loading: boolean;
  rankMap: Map<number, number>;
  searchQuery?: string;
  onToggleAbsent: (studentId: number) => void;
  onUpdateRow: (studentId: number, field: keyof StudentScoreRow, value: any) => void;
}

export const MarksheetTable: React.FC<MarksheetTableProps> = ({
  students,
  totalMaxMarks,
  loading,
  rankMap,
  searchQuery = "",
  onToggleAbsent,
  onUpdateRow,
}) => {
  return (
    <div className="hidden md:block bg-white dark:bg-zinc-900 rounded-2xl overflow-hidden border border-meraki-border dark:border-zinc-800 shadow-xs dark:shadow-none">
      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead className="bg-meraki-soft-lavender/30 dark:bg-zinc-800/60 text-meraki-deep-teal dark:text-zinc-300 uppercase font-bold text-[10px] tracking-wider font-heading">
            <tr>
              <th className="py-3.5 px-4 w-16 text-center">Rank</th>
              <th className="py-3.5 px-4 w-20">Roll No</th>
              <th className="py-3.5 px-4 min-w-[170px]">Student Name</th>
              <th className="py-3.5 px-4 w-36">Status (Absent)</th>
              <th className="py-3.5 px-4 w-36">Marks (Max: {totalMaxMarks})</th>
              <th className="py-3.5 px-4 w-24">Score %</th>
              <th className="py-3.5 px-4 w-36">Remark (±)</th>
              <th className="py-3.5 px-4 min-w-[200px]">Teacher Feedback Note</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-zinc-800/50">
            {loading ? (
              Array.from({ length: 6 }).map((_, i) => (
                <tr key={`mark-skel-${i}`}>
                  <td className="py-3.5 px-4 text-center">
                    <Skeleton className="h-5 w-7 rounded-md mx-auto" />
                  </td>
                  <td className="py-3.5 px-4">
                    <Skeleton className="h-4 w-12 rounded-md" />
                  </td>
                  <td className="py-3.5 px-4">
                    <div className="flex items-center gap-2.5">
                      <Skeleton className="w-7 h-7 rounded-full" />
                      <Skeleton className="h-4 w-32 rounded-md" />
                    </div>
                  </td>
                  <td className="py-3.5 px-4">
                    <Skeleton className="h-7 w-24 rounded-lg" />
                  </td>
                  <td className="py-3.5 px-4">
                    <Skeleton className="h-8 w-24 rounded-lg" />
                  </td>
                  <td className="py-3.5 px-4">
                    <Skeleton className="h-4 w-14 rounded-md" />
                  </td>
                  <td className="py-3.5 px-4">
                    <Skeleton className="h-7 w-24 rounded-lg" />
                  </td>
                  <td className="py-3.5 px-4">
                    <Skeleton className="h-8 w-full rounded-lg" />
                  </td>
                </tr>
              ))
            ) : students.length > 0 ? (
              students.map((st) => {
                const rank = !st.isAbsent ? rankMap.get(st.studentId) : undefined;
                const marksNum =
                  !st.isAbsent && typeof st.marksObtained === "number"
                    ? st.marksObtained
                    : null;
                const percentage =
                  marksNum !== null && totalMaxMarks > 0
                    ? ((marksNum / totalMaxMarks) * 100).toFixed(1)
                    : null;

                return (
                  <tr
                    key={st.studentId}
                    className="hover:bg-slate-50/70 dark:hover:bg-zinc-800/40 transition-colors"
                  >
                    {/* Dynamic Calculated Rank */}
                    <td className="py-3 px-4 text-center font-bold font-mono text-xs text-meraki-deep-teal dark:text-teal-300">
                      {rank ? (
                        <span
                          className={
                            rank === 1
                              ? "text-amber-600 font-extrabold"
                              : rank === 2
                              ? "text-slate-600 font-bold"
                              : rank === 3
                              ? "text-purple-600 font-bold"
                              : "text-meraki-muted dark:text-zinc-400"
                          }
                        >
                          #{rank}
                        </span>
                      ) : (
                        <span className="text-meraki-muted dark:text-zinc-500">—</span>
                      )}
                    </td>

                    {/* Roll No: Monospace text */}
                    <td className="py-3 px-4 font-mono font-bold text-meraki-deep-teal dark:text-zinc-300">
                      {st.rollNo}
                    </td>

                    <td className="py-3 px-4">
                      <div className="flex items-center gap-2.5">
                        
                        <span className="font-bold text-meraki-deep-teal dark:text-white">
                          {st.name}
                        </span>
                      </div>
                    </td>

                    {/* Status: 1-Click Absent Toggle */}
                    <td className="py-3 px-4">
                      <button
                        type="button"
                        onClick={() => onToggleAbsent(st.studentId)}
                        className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 ${
                          st.isAbsent
                            ? "bg-rose-100 text-rose-700 dark:bg-rose-950/60 dark:text-rose-300 border border-rose-300 dark:border-rose-800 shadow-xs"
                            : "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300 hover:bg-emerald-100 border border-emerald-200 dark:border-emerald-800"
                        }`}
                        title={
                          st.isAbsent
                            ? "Student is Absent. Click to mark Present"
                            : "Click to mark Absent (Locks 0 marks)"
                        }
                      >
                        <span
                          className={`w-2 h-2 rounded-full ${
                            st.isAbsent ? "bg-rose-500 animate-pulse" : "bg-emerald-500"
                          }`}
                        />
                        {st.isAbsent ? "ABSENT (0)" : "PRESENT"}
                      </button>
                    </td>

                    {/* Marks Input */}
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-1.5">
                        <input
                          type="number"
                          min={0}
                          max={totalMaxMarks}
                          placeholder="—"
                          disabled={st.isAbsent}
                          value={st.isAbsent ? 0 : st.marksObtained}
                          onChange={(e) =>
                            onUpdateRow(
                              st.studentId,
                              "marksObtained",
                              e.target.value === "" ? "" : Number(e.target.value)
                            )
                          }
                          className={`w-20 px-2.5 py-1.5 rounded-lg border font-bold text-xs text-center focus:outline-none transition-all ${
                            st.isAbsent
                              ? "border-rose-200 bg-rose-50/70 text-rose-600 dark:bg-rose-950/30 dark:border-rose-900 cursor-not-allowed font-mono"
                              : "border-slate-200 dark:border-zinc-700 bg-meraki-bg dark:bg-zinc-800 text-meraki-deep-teal dark:text-white focus:ring-1 focus:ring-meraki-teal"
                          }`}
                        />
                        <span className="text-[11px] text-meraki-muted dark:text-zinc-400 font-medium">
                          / {totalMaxMarks}
                        </span>
                      </div>
                    </td>

                    {/* Calculated Percentage */}
                    <td className="py-3 px-4 font-mono font-bold text-xs">
                      {st.isAbsent ? (
                        <span className="text-rose-500 font-bold">0% (AB)</span>
                      ) : percentage !== null ? (
                        <span
                          className={
                            Number(percentage) >= 75
                              ? "text-meraki-teal dark:text-teal-400 font-extrabold"
                              : Number(percentage) >= 40
                              ? "text-meraki-text dark:text-zinc-200"
                              : "text-rose-500 font-bold"
                          }
                        >
                          {percentage}%
                        </span>
                      ) : (
                        <span className="text-meraki-muted dark:text-zinc-500">—</span>
                      )}
                    </td>

                    {/* Remark Buttons */}
                    <td className="py-3 px-4">
                      {st.isAbsent ? (
                        <span className="px-2.5 py-1 rounded-md text-[11px] font-bold bg-rose-100 text-rose-700 dark:bg-rose-950/40 dark:text-rose-400 font-mono">
                          ABSENT (AB)
                        </span>
                      ) : (
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => onUpdateRow(st.studentId, "remark", "+")}
                            className={`w-7 h-7 rounded-lg font-black text-xs transition-all ${
                              st.remark === "+"
                                ? "bg-meraki-teal text-white shadow-xs scale-105"
                                : "bg-meraki-teal/10 dark:bg-teal-950/50 text-meraki-teal dark:text-teal-400 hover:bg-meraki-teal/20"
                            }`}
                            title="Positive improvement remark (+)"
                          >
                            +
                          </button>
                          <button
                            type="button"
                            onClick={() => onUpdateRow(st.studentId, "remark", "-")}
                            className={`w-7 h-7 rounded-lg font-black text-xs transition-all ${
                              st.remark === "-"
                                ? "bg-rose-500 text-white shadow-xs scale-105"
                                : "bg-rose-50 text-rose-600 hover:bg-rose-100 dark:bg-rose-950/40 dark:text-rose-400"
                            }`}
                            title="Needs improvement remark (-)"
                          >
                            -
                          </button>
                          <button
                            type="button"
                            onClick={() => onUpdateRow(st.studentId, "remark", "OK")}
                            className={`px-2 h-7 rounded-lg font-bold text-[10px] transition-all ${
                              st.remark === "OK"
                                ? "bg-slate-700 text-white shadow-xs"
                                : "bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-zinc-800 dark:text-zinc-300"
                            }`}
                            title="Steady performance (OK)"
                          >
                            OK
                          </button>
                        </div>
                      )}
                    </td>

                    {/* Feedback Notes Input & Quick Chips */}
                    <td className="py-3 px-4">
                      <div className="space-y-1.5 min-w-[240px]">
                        <input
                          type="text"
                          placeholder="e.g. Excellent test score, keep it up"
                          value={st.notes}
                          onChange={(e) => onUpdateRow(st.studentId, "notes", e.target.value)}
                          className="w-full px-2.5 py-1.5 rounded-lg border border-transparent dark:border-zinc-700/60 bg-slate-100 dark:bg-zinc-800 text-xs text-meraki-text dark:text-white focus:outline-none focus:ring-1 focus:ring-meraki-teal"
                        />
                        {/* 1-Click Quick Remark Chips */}
                        <div className="flex items-center gap-1 flex-wrap">
                          {[
                            "Formulas revision needed",
                            "Excellent score",
                            "Handwriting improve karo",
                            "Calculation mistake",
                          ].map((chip) => (
                            <button
                              key={chip}
                              type="button"
                              onClick={() => {
                                const current = (st.notes || "").trim();
                                const updated = current ? `${current}; ${chip}` : chip;
                                onUpdateRow(st.studentId, "notes", updated);
                              }}
                              className="px-1.5 py-0.5 rounded text-[10px] font-semibold bg-slate-200/60 hover:bg-meraki-teal/15 hover:text-meraki-teal dark:bg-zinc-800 dark:hover:bg-zinc-700 transition-colors text-zinc-600 dark:text-zinc-400 cursor-pointer"
                            >
                              + {chip}
                            </button>
                          ))}
                        </div>
                      </div>
                    </td>
                  </tr>
                );
              })
            ) : (
              <tr>
                <td colSpan={8} className="py-12 text-center text-meraki-muted dark:text-zinc-400">
                  <div className="flex flex-col items-center justify-center gap-2">
                    <Activity fill="currentColor" className="w-8 h-8 text-meraki-muted/60" />
                    <p className="text-xs font-semibold font-heading">
                      {searchQuery
                        ? "No students match your search query."
                        : "No enrolled students found in this batch."}
                    </p>
                  </div>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default MarksheetTable;
