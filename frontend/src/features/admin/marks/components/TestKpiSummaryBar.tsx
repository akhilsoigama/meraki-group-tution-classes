import React from "react";
import { Card, CardBody } from "@heroui/react";
import { TestItem, StudentScoreRow, formatDateDMY } from "../marks.types";

export interface TestKpiSummaryBarProps {
  test: TestItem;
  studentsList: StudentScoreRow[];
}

export const TestKpiSummaryBar: React.FC<TestKpiSummaryBarProps> = ({
  test,
  studentsList,
}) => {
  const totalMaxMarks = Number(test.totalMarks) || 25;
  const totalStudents = studentsList.length;
  const absentCount = studentsList.filter((s) => s.isAbsent || s.remark === "AB").length;
  const presentCount = totalStudents - absentCount;
  const scoredCount = studentsList.filter((s) => s.marksObtained !== "" && !s.isAbsent).length;
  const scoredMarks = studentsList
    .filter((s) => typeof s.marksObtained === "number" && !s.isAbsent)
    .map((s) => s.marksObtained as number);
  const avgMarks =
    scoredMarks.length > 0
      ? (scoredMarks.reduce((a, b) => a + b, 0) / scoredMarks.length).toFixed(1)
      : "0";
  const highestMarks = scoredMarks.length > 0 ? Math.max(...scoredMarks) : 0;
  const avgPercentage =
    totalMaxMarks > 0 && scoredMarks.length > 0
      ? ((Number(avgMarks) / totalMaxMarks) * 100).toFixed(1)
      : "0";

  return (
    <Card
      shadow="none"
      className="bg-white dark:bg-zinc-900 border border-meraki-border dark:border-zinc-800 rounded-2xl p-1 shadow-xs dark:shadow-none"
    >
      <CardBody className="p-4 grid grid-cols-2 sm:grid-cols-4 gap-4">
        {/* Test Date & Batch */}
        <div className="space-y-0.5">
          <span className="text-[11px] font-semibold text-meraki-muted dark:text-zinc-400">
            Test Date & Batch
          </span>
          <p className="text-sm font-extrabold text-meraki-deep-teal dark:text-white font-heading">
            📅 {formatDateDMY(test.testDate)}
          </p>
          <p className="text-[11px] text-meraki-teal dark:text-teal-400 font-semibold">
            {test.subject} • {test.batch}
          </p>
        </div>

        {/* Attendance (Present vs Absent) */}
        <div className="space-y-0.5 sm:pl-4 pt-2 sm:pt-0">
          <span className="text-[11px] font-semibold text-meraki-muted dark:text-zinc-400">
            Attendance (Appeared)
          </span>
          <p className="text-sm font-extrabold text-meraki-deep-teal dark:text-white font-heading flex items-center gap-2">
            <span className="text-emerald-600 dark:text-emerald-400">
              {presentCount} Present
            </span>
            <span className="text-rose-500 font-bold">({absentCount} Absent)</span>
          </p>
          <p className="text-[11px] text-meraki-muted dark:text-zinc-400">
            {totalStudents} Enrolled on {formatDateDMY(test.testDate)}
          </p>
        </div>

        {/* Max Marks & Graded Count */}
        <div className="space-y-0.5 sm:pl-4 pt-2 sm:pt-0">
          <span className="text-[11px] font-semibold text-meraki-muted dark:text-zinc-400">
            Max Marks & Evaluation
          </span>
          <p className="text-sm font-extrabold text-meraki-deep-teal dark:text-white font-heading">
            {totalMaxMarks} Marks
          </p>
          <p className="text-[11px] text-meraki-teal dark:text-teal-400 font-semibold">
            {scoredCount} / {presentCount} Graded
          </p>
        </div>

        {/* Class Performance */}
        <div className="space-y-0.5 sm:pl-4 pt-2 sm:pt-0">
          <span className="text-[11px] font-semibold text-meraki-muted dark:text-zinc-400">
            Class Performance
          </span>
          <p className="text-sm font-extrabold text-meraki-deep-teal dark:text-white font-heading">
            Avg: {avgMarks} ({avgPercentage}%)
          </p>
          <p className="text-[11px] text-meraki-lavender dark:text-purple-400 font-semibold">
            Top Score: {highestMarks} Marks
          </p>
        </div>
      </CardBody>
    </Card>
  );
};

export default TestKpiSummaryBar;
