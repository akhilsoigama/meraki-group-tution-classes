import React, { useState } from "react";
import {
  HeroBellIcon as Notification,
  HeroChevronDownIcon as ChevronDownIcon,
  HeroChevronUpIcon as ChevronUpIcon,
} from "../../../../components/common/HeroIcons";
import { CommonCardView } from "../../../../components/common";
import { formatDateDMY } from "@meraki/shared";
import { AnnouncementItem } from "../announcements.types";

interface StudentAnnouncementsDataViewProps {
  notices: AnnouncementItem[];
  isLoading: boolean;
}

export const StudentAnnouncementsDataView: React.FC<StudentAnnouncementsDataViewProps> = ({
  notices,
  isLoading,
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
    <div className="p-10 text-center border border-dashed border-meraki-border dark:border-zinc-800 rounded-2xl bg-meraki-surface dark:bg-zinc-900">
      <div className="w-12 h-12 rounded-2xl bg-meraki-teal/10 text-meraki-teal flex items-center justify-center mx-auto mb-2.5">
        <Notification fill="currentColor" className="w-6 h-6" />
      </div>
      <h3 className="text-sm font-bold text-meraki-deep-teal dark:text-white font-heading">
        No Announcements Right Now
      </h3>
      <p className="text-xs text-meraki-muted dark:text-zinc-400 max-w-sm mx-auto mt-1">
        Stay tuned! Upcoming holiday schedules, test alerts, and celebration notices will be broadcasted here.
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
            left: "Faculty Notice",
            right: formatDateDMY(notice.createdAt || notice.date),
          },
        };
      }}
    />
  );
};
