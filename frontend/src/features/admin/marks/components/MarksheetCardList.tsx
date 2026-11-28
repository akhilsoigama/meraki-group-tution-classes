import React from "react";
import { Card, Avatar, Skeleton } from "@heroui/react";
import { Activity } from "@heroui/shared-icons";
import { StudentScoreRow } from "../marks.types";

export interface MarksheetCardListProps {
  students: StudentScoreRow[];
  totalMaxMarks: number;
  loading: boolean;
  rankMap: Map<number, number>;
  searchQuery?: string;
  onToggleAbsent: (studentId: number) => void;
  onUpdateRow: (studentId: number, field: keyof StudentScoreRow, value: any) => void;
}

export const MarksheetCardList: React.FC<MarksheetCardListProps> = ({
  students,
  totalMaxMarks,
  loading,
  rankMap,
  searchQuery = "",
  onToggleAbsent,
  onUpdateRow,
}) => {
  return (
    <div className="block md:hidden space-y-3 pb-16">
      {loading ? (
        Array.from({ length: 4 }).map((_, i) => (
          <Card
            key={`m-skel-${i}`}
            className="bg-white dark:bg-zinc-900 border border-meraki-border dark:border-zinc-800 p-4 space-y-3 rounded-2xl shadow-xs dark:shadow-none"
          >
            <div className="flex justify-between items-center">
              <Skeleton className="h-5 w-24 rounded-lg" />
              <Skeleton className="h-6 w-16 rounded-full" />
            </div>
            <Skeleton className="h-10 w-full rounded-xl" />
          </Card>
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
            <Card
              key={st.studentId}
              className="bg-white dark:bg-zinc-900 border border-meraki-border dark:border-zinc-800 p-4 space-y-3 rounded-2xl shadow-xs dark:shadow-none"
            >
              {/* Header: Student Info & Absent Toggle */}
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Avatar
                    name={st.name}
                    size="sm"
                    className="bg-meraki-teal/15 text-meraki-teal font-bold text-xs"
                  />
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-extrabold text-xs text-meraki-deep-teal dark:text-white font-heading">
                        {st.name}
                      </span>
                      {rank && (
                        <span className="font-mono text-[10px] font-extrabold text-amber-600 bg-amber-50 dark:bg-amber-950/40 px-1.5 py-0.2 rounded-md">
                          #{rank}
                        </span>
                      )}
                    </div>
                    <span className="text-[10px] font-mono font-bold text-meraki-muted dark:text-zinc-400">
                      Roll {st.rollNo} • {st.batch}
                    </span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => onToggleAbsent(st.studentId)}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition-all flex items-center gap-1.5 shrink-0 ${
                    st.isAbsent
                      ? "bg-rose-100 text-rose-700 dark:bg-rose-950/60 dark:text-rose-300 border border-rose-300 dark:border-rose-800"
                      : "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800"
                  }`}
                >
                  <span
                    className={`w-1.5 h-1.5 rounded-full ${
                      st.isAbsent ? "bg-rose-500 animate-pulse" : "bg-emerald-500"
                    }`}
                  />
                  {st.isAbsent ? "ABSENT (0)" : "PRESENT"}
                </button>
              </div>

              {/* Middle: Marks Input + % Badge + Remarks */}
              <div className="grid grid-cols-12 gap-3 items-center">
                {/* Marks input */}
                <div className="col-span-5">
                  <div className="flex items-center justify-between mb-1">
                    <label className="text-[10px] font-bold text-meraki-muted dark:text-zinc-400 uppercase font-heading">
                      Marks (/{totalMaxMarks})
                    </label>
                    {percentage !== null && !st.isAbsent && (
                      <span className="text-[10px] font-bold font-mono text-meraki-teal dark:text-teal-400">
                        {percentage}%
                      </span>
                    )}
                  </div>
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
                    className={`w-full h-10 px-3 rounded-xl border font-bold text-sm text-center focus:outline-none transition-all ${
                      st.isAbsent
                        ? "border-rose-200 bg-rose-50/70 text-rose-600 dark:bg-rose-950/30 dark:border-rose-900 cursor-not-allowed font-mono"
                        : "border-slate-200 dark:border-zinc-700 bg-slate-100 dark:bg-zinc-800 text-meraki-deep-teal dark:text-white focus:ring-2 focus:ring-meraki-teal/30"
                    }`}
                  />
                </div>

                {/* Remark Buttons */}
                <div className="col-span-7">
                  <label className="text-[10px] font-bold text-meraki-muted dark:text-zinc-400 uppercase block mb-1 font-heading">
                    Remark (±)
                  </label>
                  {st.isAbsent ? (
                    <div className="h-10 px-3 rounded-xl bg-rose-100/70 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900/50 flex items-center justify-center text-xs font-bold text-rose-700 dark:text-rose-400 font-mono">
                      ABSENT (0 Marks)
                    </div>
                  ) : (
                    <div className="grid grid-cols-3 gap-1.5 h-10">
                      <button
                        type="button"
                        onClick={() => onUpdateRow(st.studentId, "remark", "+")}
                        className={`h-full rounded-xl font-black text-sm flex items-center justify-center transition-all ${
                          st.remark === "+"
                            ? "bg-meraki-teal text-white shadow-xs"
                            : "bg-meraki-teal/10 dark:bg-teal-950/50 text-meraki-teal dark:text-teal-400 hover:bg-meraki-teal/20"
                        }`}
                        title="Positive improvement remark (+)"
                      >
                        +
                      </button>
                      <button
                        type="button"
                        onClick={() => onUpdateRow(st.studentId, "remark", "-")}
                        className={`h-full rounded-xl font-black text-sm flex items-center justify-center transition-all ${
                          st.remark === "-"
                            ? "bg-rose-500 text-white shadow-xs"
                            : "bg-rose-50 text-rose-600 hover:bg-rose-100 dark:bg-rose-950/40 dark:text-rose-400"
                        }`}
                        title="Needs improvement remark (-)"
                      >
                        -
                      </button>
                      <button
                        type="button"
                        onClick={() => onUpdateRow(st.studentId, "remark", "OK")}
                        className={`h-full rounded-xl font-bold text-xs flex items-center justify-center transition-all ${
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
                </div>
              </div>

              {/* Feedback Note Input */}
              <div>
                <input
                  type="text"
                  placeholder="Feedback note (e.g. Excellent test score, focus on speed)..."
                  value={st.notes}
                  onChange={(e) => onUpdateRow(st.studentId, "notes", e.target.value)}
                  className="w-full h-9 px-3 rounded-xl border border-transparent dark:border-zinc-700/60 bg-slate-100 dark:bg-zinc-800 text-xs text-meraki-text dark:text-white focus:outline-none focus:ring-1 focus:ring-meraki-teal"
                />
              </div>
            </Card>
          );
        })
      ) : (
        <Card className="bg-white dark:bg-zinc-900 border border-meraki-border dark:border-zinc-800 shadow-xs dark:shadow-none p-8 text-center rounded-2xl">
          <Activity fill="currentColor" className="w-8 h-8 text-meraki-muted/60 mx-auto mb-2" />
          <p className="text-xs font-semibold font-heading text-meraki-muted dark:text-zinc-400">
            {searchQuery ? "No students match your search." : "No enrolled students found in this batch."}
          </p>
        </Card>
      )}
    </div>
  );
};

export default MarksheetCardList;
