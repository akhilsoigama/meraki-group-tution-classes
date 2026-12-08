import React from "react";
import { Card, CardHeader, CardBody, CardFooter, Divider } from "@heroui/react";
import { HeroClockIcon as Clock } from "../../../../components/common/HeroIcons";
import { formatDateDMY } from "@meraki/shared";
import { DoubtMetadataChips, DoubtAnswerBox } from "../../../../components/common";
import { parseDoubtQuestion } from "../../../../utils/doubtParser";
import { StudentQueryItem } from "../queries.types";

interface StudentQueryCardProps {
  doubt: StudentQueryItem;
}

export const StudentQueryCard: React.FC<StudentQueryCardProps> = ({ doubt }) => {
  const isResolved = doubt.status === "RESOLVED";
  const parsed = parseDoubtQuestion(doubt.question, doubt.chapter);
  const answerText = doubt.reply || doubt.resolution?.answer;

  return (
    <Card
      shadow="sm"
      radius="lg"
      className="bg-meraki-surface dark:bg-zinc-900 border-none"
    >
      <CardHeader className="px-4 sm:px-5 pt-4 pb-2">
        <DoubtMetadataChips
          subject={doubt.subject}
          chapter={parsed.chapter}
          pageRef={parsed.pageRef}
          isUrgent={parsed.isUrgent}
          isResolved={isResolved}
          statusLabel={isResolved ? "Answered" : "Under Review"}
        />
      </CardHeader>

      <CardBody className="px-4 sm:px-5 py-2 space-y-3">
        <p className="text-sm text-meraki-text dark:text-zinc-100 leading-relaxed whitespace-pre-line font-medium">
          {parsed.cleanQuestion}
        </p>

        <DoubtAnswerBox
          title={doubt.resolution?.teacherName || "Teacher's Answer"}
          answerText={answerText}
          attachmentUrl={doubt.replyAttachmentUrl}
          resolvedAt={doubt.resolution?.resolvedAt || doubt.resolvedAt}
          subject={doubt.subject}
          variant="student"
        />
      </CardBody>

      <Divider className="bg-slate-100 dark:bg-zinc-800/80 mt-1" />

      <CardFooter className="px-4 sm:px-5 py-2.5 flex items-center justify-between text-[11px] text-meraki-muted dark:text-zinc-400 font-mono">
        <span>Asked on {formatDateDMY(doubt.submittedAt || doubt.createdAt)}</span>
        {!isResolved && (
          <span className="inline-flex items-center gap-1 text-amber-600 dark:text-amber-400 font-sans font-semibold">
            <Clock className="w-3 h-3" />
            Waiting for reply
          </span>
        )}
      </CardFooter>
    </Card>
  );
};
