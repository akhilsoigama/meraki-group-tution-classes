import React, { useState } from "react";
import { Card, CardHeader, CardBody, Divider, Button, Avatar, Chip } from "@heroui/react";
import {
  HeroPaperclipIcon as Paperclip,
  HeroCloseIcon as X,
  HeroSendIcon as Send,
} from "../../../../components/common/HeroIcons";
import { formatDateDMY } from "@meraki/shared";
import {
  CommonTextarea,
  CommonFileDropzone,
  DoubtMetadataChips,
  DoubtAnswerBox,
} from "../../../../components/common";
import { parseDoubtQuestion } from "../../../../utils/doubtParser";
import { AdminQueryItem } from "../queries.types";

interface AdminQueryCardProps {
  query: AdminQueryItem;
  isResolving: boolean;
  onResolve: (
    queryId: number | string,
    reply?: string,
    replyAttachmentUrl?: string
  ) => Promise<void>;
}

export const AdminQueryCard: React.FC<AdminQueryCardProps> = ({
  query,
  isResolving,
  onResolve,
}) => {
  const [replyText, setReplyText] = useState("");
  const [showDropzone, setShowDropzone] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [attachmentDataUrl, setAttachmentDataUrl] = useState("");
  const [isSendingCard, setIsSendingCard] = useState(false);

  const isResolved = query.status === "RESOLVED";
  const parsed = parseDoubtQuestion(query.question, query.chapter);

  const handleFileChange = (file: File | null) => {
    setSelectedFile(file);
    if (!file) {
      setAttachmentDataUrl("");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      setAttachmentDataUrl(reader.result as string);
    };
    reader.readAsDataURL(file);
  };

  const handleToggleDropzone = () => {
    if (showDropzone) {
      setSelectedFile(null);
      setAttachmentDataUrl("");
    }
    setShowDropzone((prev) => !prev);
  };

  const handleSend = async () => {
    const text = replyText.trim();
    if (!text && !attachmentDataUrl) return;

    setIsSendingCard(true);
    try {
      await onResolve(query.id, text || undefined, attachmentDataUrl || undefined);
      setReplyText("");
      setSelectedFile(null);
      setAttachmentDataUrl("");
      setShowDropzone(false);
    } finally {
      setIsSendingCard(false);
    }
  };

  const canSend = Boolean(replyText.trim() || attachmentDataUrl);

  return (
    <Card
      shadow="sm"
      radius="lg"
      className="bg-meraki-surface dark:bg-zinc-900 border-none"
    >
      <CardHeader className="px-4 sm:px-6 pt-4 sm:pt-5 pb-2">
        <DoubtMetadataChips
          subject={query.subject}
          chapter={parsed.chapter}
          pageRef={parsed.pageRef}
          isUrgent={parsed.isUrgent}
          isResolved={isResolved}
          statusLabel={isResolved ? "Resolved" : "Awaiting Reply"}
        />
      </CardHeader>

      <CardBody className="px-4 sm:px-6 py-3 space-y-3.5">
        {/* Student Identity Row */}
        <div className="flex items-center gap-3">
          <Avatar
            name={query.studentName || "Student"}
            size="sm"
            className="shrink-0 bg-meraki-teal/15 dark:bg-teal-950/70 text-meraki-teal dark:text-teal-300 font-bold font-heading"
          />
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2 flex-wrap">
              <h3 className="text-sm font-bold text-meraki-deep-teal dark:text-white font-heading truncate">
                {query.studentName || "Student"}
              </h3>
              <Chip
                size="sm"
                variant="flat"
                className="bg-meraki-soft-lavender dark:bg-purple-950/50 text-meraki-lavender dark:text-purple-300 font-bold text-[10px] h-5"
              >
                Class {query.className || "10th"}
              </Chip>
            </div>
            <p className="text-[11px] text-meraki-muted dark:text-zinc-400 font-mono">
              Roll {query.rollNo || "N/A"} • {formatDateDMY(query.createdAt)}
            </p>
          </div>
        </div>

        {/* Clean Doubt Statement */}
        <div className="bg-slate-50 dark:bg-zinc-800/60 p-3.5 sm:p-4 rounded-xl">
          <p className="text-xs sm:text-sm text-meraki-text dark:text-zinc-100 font-medium leading-relaxed whitespace-pre-line">
            {parsed.cleanQuestion}
          </p>
        </div>

        {/* Faculty Reply (Resolved) */}
        <DoubtAnswerBox
          title="Faculty Resolution Reply"
          answerText={query.reply}
          attachmentUrl={query.replyAttachmentUrl}
          resolvedAt={query.resolvedAt}
          subject={query.subject}
          variant="admin"
        />

        {/* Multi-line Reply + Optional Image/PDF Upload (Pending) */}
        {!isResolved && (
          <>
            <Divider className="bg-slate-100 dark:bg-zinc-800" />
            <div className="space-y-2.5 pt-1">
              <CommonTextarea
                value={replyText}
                onValueChange={setReplyText}
                placeholder="Write step-by-step solution or guidance (optional if attaching Image/PDF)..."
                minRows={2}
                maxRows={5}
              />

              {showDropzone && (
                <CommonFileDropzone
                  label="Solution Image or PDF (Optional)"
                  helperText="Max 15MB — JPG, PNG, WEBP, or PDF"
                  value={selectedFile}
                  onFileChange={handleFileChange}
                  disabled={isSendingCard || isResolving}
                />
              )}

              <div className="flex items-center justify-between gap-2 flex-wrap">
                <Button
                  size="sm"
                  variant="flat"
                  onPress={handleToggleDropzone}
                  startContent={
                    showDropzone ? (
                      <X className="w-3.5 h-3.5" />
                    ) : (
                      <Paperclip className="w-3.5 h-3.5 text-meraki-teal" />
                    )
                  }
                  className="bg-slate-100 dark:bg-zinc-800 text-meraki-deep-teal dark:text-zinc-200 font-bold rounded-xl text-xs font-heading cursor-pointer h-9"
                >
                  {showDropzone ? "Remove Attachment" : "Attach Image / PDF (Optional)"}
                </Button>

                <Button
                  size="sm"
                  startContent={!isSendingCard && <Send className="w-3.5 h-3.5" />}
                  className="bg-meraki-teal hover:bg-meraki-teal-hover text-white font-bold rounded-xl text-xs shadow-xs font-heading cursor-pointer px-4 h-9 ml-auto"
                  isDisabled={!canSend || isResolving}
                  isLoading={isSendingCard}
                  onPress={handleSend}
                >
                  Send Resolution
                </Button>
              </div>
            </div>
          </>
        )}
      </CardBody>
    </Card>
  );
};
