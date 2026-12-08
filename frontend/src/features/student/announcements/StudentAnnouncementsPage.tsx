import React from "react";
import { HeroBellIcon as Notification } from "../../../components/common/HeroIcons";
import { useStudentAnnouncementsQuery } from "./announcements.queries";
import { StudentAnnouncementsDataView } from "./components";

export default function StudentAnnouncementsPage() {
  const { data: dbNotices = [], isLoading } = useStudentAnnouncementsQuery();

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="pb-3 border-b border-slate-200/80 dark:border-zinc-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-meraki-teal/10 dark:bg-teal-950/60 text-meraki-teal dark:text-teal-400 flex items-center justify-center shrink-0 shadow-2xs">
            <Notification fill="currentColor" width={20} height={20} />
          </div>
          <div>
            <h1 className="text-lg sm:text-2xl font-extrabold text-meraki-deep-teal dark:text-white tracking-tight font-heading">
              Announcements & Notice Board
            </h1>
            <p className="text-xs sm:text-sm text-meraki-muted dark:text-zinc-400 mt-0.5">
              Official announcements, holiday notifications, and exam schedules from the faculty head.
            </p>
          </div>
        </div>
      </div>

      {/* Notices Feed */}
      <StudentAnnouncementsDataView notices={dbNotices} isLoading={isLoading} />
    </div>
  );
}
