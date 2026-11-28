import React from "react";
import { Bell } from "lucide-react";
import { useStudentAnnouncementsQuery } from "./announcements.queries";
import { StudentAnnouncementsDataView } from "./components";

export default function StudentAnnouncementsPage() {
  const { data: dbNotices = [], isLoading } = useStudentAnnouncementsQuery();

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="pb-4 border-b border-meraki-border dark:border-zinc-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-extrabold text-meraki-deep-teal dark:text-white tracking-tight flex items-center gap-2.5 font-heading">
            <div className="w-9 h-9 rounded-xl bg-meraki-teal/10 text-meraki-teal flex items-center justify-center">
              <Bell className="w-5 h-5" />
            </div>
            Announcements & Notice Board
          </h1>
          <p className="text-xs sm:text-sm text-meraki-muted dark:text-zinc-400 mt-1">
            Official announcements, holiday notifications, and exam schedules from the faculty head.
          </p>
        </div>
      </div>

      {/* Notices Feed */}
      <StudentAnnouncementsDataView notices={dbNotices} isLoading={isLoading} />
    </div>
  );
}
