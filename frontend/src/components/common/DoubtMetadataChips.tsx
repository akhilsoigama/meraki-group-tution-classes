import React from "react";
import { Chip } from "@heroui/react";
import {
  HeroBookIcon as BookOpen,
  HeroFileTextIcon as FileText,
  HeroZapIcon as Zap,
  HeroCheckCircleIcon as CheckCircle2,
  HeroClockIcon as Clock,
} from "./HeroIcons";

interface DoubtMetadataChipsProps {
  subject: string;
  chapter?: string;
  pageRef?: string;
  isUrgent?: boolean;
  isResolved: boolean;
  statusLabel: string;
}

/**
 * Shared badge strip displaying subject, chapter, reference, urgency, and resolution status.
 */
export const DoubtMetadataChips: React.FC<DoubtMetadataChipsProps> = ({
  subject,
  chapter,
  pageRef,
  isUrgent = false,
  isResolved,
  statusLabel,
}) => {
  return (
    <div className="flex items-center justify-between gap-2 flex-wrap w-full">
      <div className="flex items-center gap-1.5 flex-wrap">
        <Chip
          size="sm"
          variant="flat"
          className="bg-meraki-teal/10 dark:bg-teal-950/60 text-meraki-teal dark:text-teal-300 font-bold text-[11px] font-heading h-6"
        >
          {subject}
        </Chip>

        {chapter && (
          <Chip
            size="sm"
            variant="flat"
            startContent={<BookOpen className="w-3 h-3 ml-1 text-meraki-muted dark:text-zinc-400" />}
            className="bg-slate-100 dark:bg-zinc-800 text-meraki-deep-teal dark:text-zinc-200 font-semibold text-[11px] font-heading h-6"
          >
            {chapter}
          </Chip>
        )}

        {pageRef && (
          <Chip
            size="sm"
            variant="flat"
            startContent={<FileText className="w-3 h-3 ml-1 text-meraki-muted dark:text-zinc-400" />}
            className="bg-slate-100/80 dark:bg-zinc-800/80 text-meraki-muted dark:text-zinc-400 font-mono text-[10px] h-6"
          >
            {pageRef}
          </Chip>
        )}

        {isUrgent && !isResolved && (
          <Chip
            size="sm"
            variant="flat"
            color="danger"
            startContent={<Zap className="w-3 h-3 ml-1 fill-current" />}
            className="font-bold text-[10px] font-heading h-6"
          >
            Urgent
          </Chip>
        )}
      </div>

      <Chip
        size="sm"
        variant="flat"
        startContent={
          isResolved ? (
            <CheckCircle2 className="w-3.5 h-3.5 ml-1" />
          ) : (
            <Clock className="w-3.5 h-3.5 ml-1" />
          )
        }
        className={`font-bold text-[11px] h-6 shrink-0 ${
          isResolved
            ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-400"
            : "bg-amber-50 text-amber-700 dark:bg-amber-950/60 dark:text-amber-400"
        }`}
      >
        {statusLabel}
      </Chip>
    </div>
  );
};
