import React, { useState } from "react";
import { Button } from "@heroui/react";
import {
  HeroFileTextIcon as FileText,
  HeroImageIcon as ImageIcon,
  HeroEyeIcon as Eye,
  HeroSparklesIcon as Sparkles,
  HeroCheckCircleIcon as CheckCircle2,
} from "./HeroIcons";
import { formatDateDMY } from "@meraki/shared";
import DocumentPreviewModal from "./DocumentPreviewModal";

interface DoubtAnswerBoxProps {
  title: string;
  answerText?: string | null;
  attachmentUrl?: string | null;
  resolvedAt?: string | null;
  subject?: string;
  variant?: "student" | "admin";
}

/**
 * Shared borderless answer display with optional Image/PDF solution preview modal.
 */
export const DoubtAnswerBox: React.FC<DoubtAnswerBoxProps> = ({
  title,
  answerText,
  attachmentUrl,
  resolvedAt,
  subject,
  variant = "student",
}) => {
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);

  if (!answerText && !attachmentUrl) return null;

  const isPdf = Boolean(
    attachmentUrl &&
      (attachmentUrl.toLowerCase().includes(".pdf") ||
        attachmentUrl.toLowerCase().startsWith("data:application/pdf"))
  );

  return (
    <>
      <div className="p-3.5 sm:p-4 bg-meraki-teal/10 dark:bg-teal-950/40 rounded-xl space-y-2.5">
        <div className="flex items-center justify-between gap-2 text-xs">
          <span
            className={`font-bold font-heading flex items-center gap-1.5 ${
              variant === "admin"
                ? "text-meraki-teal dark:text-teal-300"
                : "text-meraki-deep-teal dark:text-teal-300"
            }`}
          >
            {variant === "admin" ? (
              <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
            ) : (
              <Sparkles className="w-3.5 h-3.5 text-meraki-teal shrink-0" />
            )}
            {title}
          </span>
          {resolvedAt && (
            <span className="text-[10px] text-meraki-muted dark:text-zinc-400 font-mono">
              {formatDateDMY(resolvedAt)}
            </span>
          )}
        </div>

        {answerText && (
          <p className="text-xs sm:text-sm text-meraki-text dark:text-zinc-200 leading-relaxed whitespace-pre-line">
            {answerText}
          </p>
        )}

        {attachmentUrl && (
          <div className="pt-0.5">
            <Button
              size="sm"
              variant="flat"
              onPress={() => setIsPreviewOpen(true)}
              startContent={
                isPdf ? (
                  <FileText className="w-3.5 h-3.5 text-meraki-teal" />
                ) : (
                  <ImageIcon className="w-3.5 h-3.5 text-meraki-teal" />
                )
              }
              endContent={<Eye className="w-3.5 h-3.5 ml-0.5" />}
              className="bg-white/80 dark:bg-zinc-900/80 hover:bg-white dark:hover:bg-zinc-900 text-meraki-deep-teal dark:text-teal-300 font-bold text-xs rounded-xl font-heading cursor-pointer h-8 px-3"
            >
              {isPdf ? "View Solution PDF" : "View Solution Image"}
            </Button>
          </div>
        )}
      </div>

      {attachmentUrl && (
        <DocumentPreviewModal
          isOpen={isPreviewOpen}
          onClose={() => setIsPreviewOpen(false)}
          title={subject ? `${subject} — Solution` : "Teacher Solution"}
          subtitle={title}
          badge={isPdf ? "PDF Solution" : "Image Solution"}
          fileUrl={attachmentUrl}
          fileName={isPdf ? "doubt-solution.pdf" : "doubt-solution.jpg"}
        />
      )}
    </>
  );
};
