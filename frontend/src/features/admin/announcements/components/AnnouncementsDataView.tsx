import React, { useState } from "react";
import { Notification, ChevronDownIcon, ChevronUpIcon } from "@heroui/shared-icons";
import { CommonCardView } from "../../../../components/common";
import { formatDateDMY } from "@meraki/shared";
import { AnnouncementItem } from "../announcements.types";

interface AnnouncementsDataViewProps {
  notices: AnnouncementItem[];
  isLoading: boolean;
  onEdit: (notice: AnnouncementItem) => void;
  onDelete: (id: number | string) => void;
  deletingId: number | string | null;
}

export const AnnouncementsDataView: React.FC<AnnouncementsDataViewProps> = ({
  notices,
  isLoading,
  onEdit,
  onDelete,
  deletingId,
}) => {
  // State for toggling "Read More" on long announcements
  const [expandedIds, setExpandedIds] = useState<Set<string | number>>(new Set());

  const toggleExpand = (id: string | number) => {
    setExpandedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  };

  const getBadgeColor = (type?: string): "default" | "primary" | "secondary" | "success" | "warning" | "danger" => {
    switch (type) {
      case "HOLIDAY":
        return "secondary";
      case "EXAM_ALERT":
        return "warning";
      case "CELEBRATION":
        return "success";
      default:
        return "primary";
    }
  };

  const getAvatarText = (type?: string): string => {
    switch (type) {
      case "HOLIDAY":
        return "H";
      case "EXAM_ALERT":
        return "!";
      case "CELEBRATION":
        return "★";
      default:
        return "N";
    }
  };

  const emptyContent = (
    <div className="p-12 text-center border border-dashed border-meraki-border dark:border-zinc-800 rounded-2xl bg-meraki-surface dark:bg-zinc-900">
      <Notification fill="currentColor" className="w-8 h-8 text-meraki-muted mx-auto mb-2 opacity-50" />
      <p className="text-sm font-bold text-meraki-text dark:text-zinc-300 font-heading">
        No announcements published
      </p>
      <p className="text-xs text-meraki-muted dark:text-zinc-500 mt-1">
        Broadcast a new notice to notify students about exams, holidays, or events.
      </p>
    </div>
  );

  return (
    <CommonCardView<AnnouncementItem>
      data={notices}
      isLoading={isLoading}
      emptyContent={emptyContent}
      rowKey={(n) => n.id}
      gridClassName="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4"
      cardConfig={(notice) => {
        const isLongText = (notice.message || "").length > 140;
        const isExpanded = expandedIds.has(notice.id);

        return {
          title: notice.title,
          subtitle: `Published on ${formatDateDMY(notice.createdAt || notice.date)}`,
          avatarText: getAvatarText(notice.type),
          badge: {
            label: (notice.type || "GENERAL").replace("_", " "),
            color: getBadgeColor(notice.type),
          },
          customBody: (
            <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-zinc-800/50 border border-slate-100 dark:border-zinc-800/80 my-1">
              <p
                className={`text-xs sm:text-sm text-meraki-text dark:text-zinc-300 leading-relaxed whitespace-pre-line ${
                  isLongText && !isExpanded ? "line-clamp-3" : ""
                }`}
              >
                {notice.message}
              </p>

              {/* Dynamic Read More / Show Less Accordion Toggle */}
              {isLongText && (
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    toggleExpand(notice.id);
                  }}
                  className="mt-2 text-[11px] font-bold text-meraki-teal hover:underline flex items-center gap-1 cursor-pointer font-heading"
                >
                  {isExpanded ? (
                    <>
                      Show Less <ChevronUpIcon className="w-3.5 h-3.5" />
                    </>
                  ) : (
                    <>
                      Read More <ChevronDownIcon className="w-3.5 h-3.5" />
                    </>
                  )}
                </button>
              )}
            </div>
          ),
          footer: {
            left: "Notice Board",
            right: formatDateDMY(notice.createdAt || notice.date),
          },
          actions: {
            onEdit: () => onEdit(notice),
            editLabel: "Edit Notice",
            onDelete: () => onDelete(notice.id),
            deleteLabel: deletingId === notice.id ? "Deleting..." : "Delete Notice",
          },
        };
      }}
    />
  );
};
