import React from "react";
import { Card, CardBody } from "@heroui/react";
import { SuccessIcon, ClockCircleLinearIcon, Flash } from "@heroui/shared-icons";
import { formatDateDMY } from "@meraki/shared";
import { StudentQueryItem } from "../queries.types";

interface StudentQueryCardProps {
  doubt: StudentQueryItem;
}

export const StudentQueryCard: React.FC<StudentQueryCardProps> = ({ doubt }) => {
  const isResolved = doubt.status === "RESOLVED";

  return (
    <Card className="bg-meraki-surface dark:bg-zinc-900 rounded-2xl border border-meraki-border shadow-2xs overflow-hidden">
      <CardBody className="p-5 space-y-3">
        {/* Header row: Subject, Chapter & Status Badge */}
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-meraki-teal/10 text-meraki-teal font-heading">
              {doubt.subject}
            </span>
            {doubt.chapter && (
              <span className="text-xs font-semibold text-meraki-deep-teal dark:text-white font-heading">
                {doubt.chapter}
              </span>
            )}
          </div>

          <span
            className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
              isResolved
                ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800"
                : "bg-amber-50 text-amber-700 dark:bg-amber-950/60 dark:text-amber-400 border border-amber-200 dark:border-amber-800"
            }`}
          >
            {isResolved ? <SuccessIcon fill="currentColor" width={12} height={12} /> : <ClockCircleLinearIcon width={12} height={12} />}
            {isResolved ? "Answered" : "Under Review"}
          </span>
        </div>

        {/* Question Text */}
        <p className="text-sm text-meraki-text dark:text-zinc-200 leading-relaxed font-sans">
          {doubt.question}
        </p>

        {/* Submission Date */}
        <div className="text-[11px] text-meraki-muted font-mono">
          Submitted {formatDateDMY(doubt.submittedAt || doubt.createdAt)}
        </div>

        {/* Teacher's resolution reply box */}
        {(doubt.reply || doubt.resolution) && (
          <div className="mt-3 p-4 bg-meraki-soft-lavender/30 dark:bg-zinc-800/60 rounded-xl border border-purple-200/50 dark:border-zinc-700/60 space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="font-bold text-meraki-deep-teal dark:text-white font-heading flex items-center gap-1.5">
                <Flash className="w-3.5 h-3.5 text-meraki-lavender" />
                {doubt.resolution?.teacherName || "Faculty Answer"}
              </span>
              <span className="text-[10px] text-meraki-muted font-mono">
                {formatDateDMY(doubt.resolution?.resolvedAt || doubt.resolvedAt)}
              </span>
            </div>
            <p className="text-xs text-meraki-text dark:text-zinc-300 leading-relaxed">
              {doubt.reply || doubt.resolution?.answer}
            </p>
          </div>
        )}
      </CardBody>
    </Card>
  );
};
