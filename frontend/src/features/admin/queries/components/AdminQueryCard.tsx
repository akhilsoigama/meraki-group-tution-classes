import React, { useState } from "react";
import { Card, CardBody, Button, Avatar } from "@heroui/react";
import { SuccessIcon, SendFilledIcon } from "@heroui/shared-icons";
import { formatDateDMY } from "@meraki/shared";
import { AdminQueryItem } from "../queries.types";

interface AdminQueryCardProps {
  query: AdminQueryItem;
  isResolving: boolean;
  onResolve: (queryId: number | string, reply: string) => void;
}

export const AdminQueryCard: React.FC<AdminQueryCardProps> = ({
  query,
  isResolving,
  onResolve,
}) => {
  const [replyText, setReplyText] = useState("");

  const handleSend = () => {
    const text = replyText.trim();
    if (!text) return;
    onResolve(query.id, text);
    setReplyText("");
  };

  const isResolved = query.status === "RESOLVED";

  return (
    <Card className="bg-meraki-surface dark:bg-zinc-900 rounded-2xl border border-meraki-border shadow-2xs hover:border-meraki-teal/30 transition-colors">
      <CardBody className="p-5 sm:p-6 space-y-4">
        {/* Header: Student Info & Status Badge */}
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-2.5 sm:gap-4">
          <div className="flex items-center gap-3">
            <Avatar
              name={query.studentName}
              size="md"
              className="shrink-0 bg-meraki-teal/15 text-meraki-teal font-bold font-heading"
            />
            <div>
              <h3 className="text-sm font-bold text-meraki-deep-teal dark:text-white flex items-center gap-2 font-heading">
                {query.studentName || "Student"}
                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-meraki-soft-lavender text-meraki-lavender">
                  Class {query.className || "10th"}
                </span>
              </h3>
              <p className="text-xs text-meraki-muted font-mono">
                Roll #{query.rollNo || "N/A"} • {formatDateDMY(query.createdAt)}
              </p>
            </div>
          </div>

          <span
            className={`px-2.5 py-0.5 rounded-full font-bold text-[10px] ${
              isResolved
                ? "bg-meraki-soft-lavender text-meraki-lavender border border-purple-200/60"
                : "bg-amber-50 text-amber-700 border border-amber-200"
            }`}
          >
            {isResolved ? "Resolved" : "Awaiting Reply"}
          </span>
        </div>

        {/* Doubt statement */}
        <div className="bg-meraki-bg dark:bg-zinc-800/40 p-4 rounded-xl border border-meraki-border/60">
          <span className="text-[10px] font-black uppercase text-meraki-teal tracking-wider font-heading">
            Subject: {query.subject}
          </span>
          <p className="text-xs sm:text-sm text-meraki-text dark:text-zinc-200 mt-1 font-medium leading-relaxed">
            "{query.question}"
          </p>
        </div>

        {/* If resolved: display faculty reply */}
        {query.reply && (
          <div className="bg-meraki-teal/5 dark:bg-meraki-teal/10 border border-meraki-teal/20 p-4 rounded-xl text-xs space-y-1">
            <div className="flex items-center gap-1.5 text-meraki-teal font-bold font-heading">
              <SuccessIcon fill="currentColor" className="w-3.5 h-3.5" />
              <span>Faculty Resolution Reply:</span>
            </div>
            <p className="text-meraki-text dark:text-zinc-300 pl-5 leading-relaxed">{query.reply}</p>
          </div>
        )}

        {/* If pending: fast reply box */}
        {!isResolved && (
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 pt-2">
            <input
              type="text"
              value={replyText}
              onChange={(e) => setReplyText(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleSend()}
              placeholder="Type resolution reply or solution guidance..."
              className="flex-1 px-3.5 py-2.5 bg-meraki-bg dark:bg-zinc-800 border border-meraki-border dark:border-zinc-700 rounded-xl text-xs text-meraki-text dark:text-white focus:outline-none focus:ring-2 focus:ring-meraki-teal/30 focus:border-meraki-teal"
            />
            <Button
              startContent={<SendFilledIcon className="w-4 h-4" />}
              className="bg-meraki-teal hover:bg-meraki-teal-hover text-white font-bold rounded-xl text-xs shadow-xs font-heading cursor-pointer shrink-0"
              isLoading={isResolving}
              onPress={handleSend}
            >
              Reply
            </Button>
          </div>
        )}
      </CardBody>
    </Card>
  );
};
