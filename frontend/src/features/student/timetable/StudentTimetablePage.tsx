import React, { useState } from "react";
import { Card, CardBody, Chip, Button, Tabs, Tab, Skeleton } from "@heroui/react";
import {
  CalendarBoldIcon,
  ClockCircleLinearIcon,
  AnchorIcon,
  Lock,
  LoadingIcon,
  TagUser,
} from "@heroui/shared-icons";
import { toast } from "sonner";
import { getSession } from "../../../lib/auth";
import { useStudentTimetableQuery as useTimetableQuery } from "./timetable.queries";

// Fallback matching Photo 2
const fallbackPhoto2 = {
  MWF: [
    {
      slotId: 1,
      slotLabel: "Slot A",
      time: "3:30 PM - 5:30 PM",
      classes: {
        "9th": { batchA: "Mathematics", batchB: "Science (Physics / Chem)" },
        "10th": { batchA: "Social Science (S.S)", batchB: "English" },
        "11th": { batchA: "Mathematics / Biology", batchB: "Mathematics / Biology" },
        "12th": { batchA: "Physics", batchB: "Chemistry" },
      },
    },
    {
      slotId: 2,
      slotLabel: "Slot B",
      time: "5:30 PM - 7:30 PM",
      classes: {
        "9th": { batchA: "Social Science (S.S)", batchB: "English" },
        "10th": { batchA: "Mathematics", batchB: "Science (Physics / Chem)" },
        "11th": { batchA: "Physics", batchB: "Chemistry" },
        "12th": { batchA: "Revision & Doubt Clearing", batchB: "Mathematics / Biology" },
      },
    },
  ],
  TTS: [
    {
      slotId: 1,
      slotLabel: "Slot A",
      time: "3:30 PM - 5:30 PM",
      classes: {
        "9th": { batchA: "Science (Physics / Chem)", batchB: "Mathematics" },
        "10th": { batchA: "English", batchB: "Social Science (S.S)" },
        "11th": { batchA: "Chemistry", batchB: "Physics" },
        "12th": { batchA: "Mathematics / Biology", batchB: "Mathematics / Biology" },
      },
    },
    {
      slotId: 2,
      slotLabel: "Slot B",
      time: "5:30 PM - 7:30 PM",
      classes: {
        "9th": { batchA: "English", batchB: "Social Science (S.S)" },
        "10th": { batchA: "Science (Physics / Chem)", batchB: "Mathematics" },
        "11th": { batchA: "Revision Session", batchB: "Chemistry" },
        "12th": { batchA: "Chemistry", batchB: "Physics" },
      },
    },
  ],
};

export default function StudentTimetablePage() {
  const { user } = getSession();
  const [selectedCycle, setSelectedCycle] = useState<"MWF" | "TTS">("MWF");

  // Fetch live timetable with automatic caching and background revalidation
  const { data: rawSchedule, isLoading, isFetching, refetch } = useTimetableQuery();
  const scheduleData = rawSchedule || fallbackPhoto2;

  // Strictly locked to the student's enrolled class and batch (determined at login)
  const studentClass = user?.className || "9th";
  const studentBatch = user?.batch || "Batch A";
  const batchKey = /(batch\s*b|\bB\b)/i.test(studentBatch) ? "batchB" : "batchA";

  const activeSlots = scheduleData[selectedCycle] || fallbackPhoto2[selectedCycle];
  const slot1 = activeSlots[0] || {};
  const slot2 = activeSlots[1] || {};

  const slot1Subject = slot1.classes?.[studentClass]?.[batchKey] || "Subject Slot 1";
  const slot2Subject = slot2.classes?.[studentClass]?.[batchKey] || "Subject Slot 2";

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-200/80 dark:border-zinc-800">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-meraki-teal/10 dark:bg-teal-950/60 text-meraki-teal dark:text-teal-400 flex items-center justify-center shrink-0 shadow-2xs">
            <CalendarBoldIcon width={20} height={20} />
          </div>
          <div>
            <h1 className="text-lg sm:text-2xl font-extrabold text-meraki-deep-teal dark:text-white tracking-tight font-heading">
              My Class Schedule (Meraki Timetable)
            </h1>
            <p className="text-xs sm:text-sm text-meraki-muted dark:text-zinc-400 mt-0.5">
              Live synchronized schedule for Slot A (3:30 - 5:30 PM) and Slot B (5:30 - 7:30 PM).
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 self-start sm:self-auto">
          <Button
            size="sm"
            variant="flat"
            isIconOnly
            className="rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-zinc-800"
            onPress={() => refetch()}
            title="Refresh Schedule"
          >
            <LoadingIcon width={15} height={15} className={isFetching ? "animate-spin text-meraki-teal" : "text-meraki-muted"} />
          </Button>

          {/* Locked Enrollment Badge */}
          <Chip
            startContent={<Lock fill="currentColor" width={12} height={12} className="text-meraki-lavender ml-1" />}
            variant="flat"
            className="bg-meraki-soft-lavender dark:bg-purple-950/60 text-meraki-lavender dark:text-purple-300 text-xs font-bold h-8 px-3 font-heading border-none"
          >
            Class {studentClass} ({studentBatch})
          </Chip>
        </div>
      </div>

      {/* Day Cycle Selector via HeroUI Tabs */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 bg-meraki-surface dark:bg-zinc-900 rounded-2xl border border-slate-200/80 dark:border-zinc-800 shadow-xs dark:shadow-none">
        <div>
          <span className="text-[10px] font-bold uppercase tracking-wider text-meraki-muted block">Current Day Cycle</span>
          <p className="text-xs font-bold text-meraki-deep-teal dark:text-white mt-0.5 font-heading">
            {selectedCycle === "MWF" ? "Monday, Wednesday, Friday" : "Tuesday, Thursday, Saturday"}
          </p>
        </div>

        <Tabs
          selectedKey={selectedCycle}
          onSelectionChange={(key) => setSelectedCycle(key as "MWF" | "TTS")}
          color="primary"
          variant="solid"
          radius="lg"
          size="sm"
          className="w-full sm:w-auto"
          classNames={{
            tabList: "bg-slate-100 dark:bg-zinc-800 p-1 w-full sm:w-auto",
            cursor: "bg-meraki-teal shadow-xs",
            tab: "text-xs font-bold font-heading h-8 px-3 sm:px-4 flex-1 sm:flex-none",
            tabContent: "group-data-[selected=true]:text-white text-meraki-muted dark:text-zinc-400",
          }}
        >
          <Tab key="MWF" title="MWF (Mon-Wed-Fri)" />
          <Tab key="TTS" title="TTS (Tue-Thu-Sat)" />
        </Tabs>
      </div>

      {/* Skeleton Loading State */}
      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {[1, 2].map((i) => (
            <Card key={i} className="bg-white dark:bg-zinc-900 rounded-2xl border-none shadow-xs dark:shadow-none p-5 space-y-4">
              <div className="flex items-center justify-between">
                <Skeleton className="h-6 w-32 rounded-lg" />
                <Skeleton className="h-6 w-24 rounded-full" />
              </div>
              <div className="space-y-2 py-2">
                <Skeleton className="h-4 w-28 rounded-md" />
                <Skeleton className="h-8 w-4/5 rounded-lg" />
              </div>
              <div className="pt-3 flex items-center justify-between">
                <Skeleton className="h-4 w-24 rounded-md" />
                <Skeleton className="h-4 w-32 rounded-md" />
              </div>
            </Card>
          ))}
        </div>
      ) : (
        /* Two Slots View (Scoped to this student's class and batch) */
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Slot 1: Meraki Teal Accent */}
          <Card className="bg-white dark:bg-zinc-900 rounded-2xl border-none shadow-xs dark:shadow-none overflow-hidden">
            <div className="p-4 bg-meraki-teal/10 dark:bg-teal-950/40 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-meraki-teal text-white flex items-center justify-center">
                  <ClockCircleLinearIcon className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-xs font-black uppercase tracking-wider text-meraki-deep-teal dark:text-white font-heading">
                    {slot1.slotLabel || "Slot A"}
                  </h3>
                  <span className="text-[11px] text-meraki-muted font-mono">Lecture & Concepts</span>
                </div>
              </div>
              <Chip size="sm" variant="flat" className="bg-meraki-teal/15 text-meraki-teal font-mono font-bold text-xs border-none">
                {slot1.time || "3:30 PM - 5:30 PM"}
              </Chip>
            </div>

            <CardBody className="p-6 space-y-4">
              <div>
                <span className="text-[10px] uppercase font-bold text-meraki-muted block">Enrolled Class & Batch</span>
                <p className="text-xs font-bold text-meraki-teal mt-0.5 font-heading">
                  Class {studentClass} • {studentBatch}
                </p>
              </div>

              <div>
                <span className="text-[10px] uppercase font-bold text-meraki-muted block">Assigned Subject</span>
                <h3 className="text-2xl font-black text-meraki-deep-teal dark:text-white mt-0.5 font-heading">
                  {slot1Subject}
                </h3>
              </div>

              <div className="pt-4 flex items-center justify-between text-xs text-meraki-muted">
                <span className="flex items-center gap-1.5 font-medium">
                  <AnchorIcon className="w-3.5 h-3.5 text-meraki-teal" /> Ground Floor Hall 1
                </span>
                <Chip size="sm" variant="dot" color="primary" className="text-[11px] font-bold">
                  Mandatory Lecture
                </Chip>
              </div>
            </CardBody>
          </Card>

          {/* Slot 2: Meraki Lavender Accent */}
          <Card className="bg-white dark:bg-zinc-900 rounded-2xl border-none shadow-xs dark:shadow-none overflow-hidden">
            <div className="p-4 bg-meraki-soft-lavender dark:bg-purple-950/40 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-meraki-lavender text-white flex items-center justify-center">
                  <TagUser className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-xs font-black uppercase tracking-wider text-meraki-lavender dark:text-purple-300 font-heading">
                    {slot2.slotLabel || "Slot B"}
                  </h3>
                  <span className="text-[11px] text-meraki-muted font-mono">Practice & Doubts</span>
                </div>
              </div>
              <Chip size="sm" variant="flat" className="bg-meraki-lavender/15 text-meraki-lavender font-mono font-bold text-xs border-none">
                {slot2.time || "5:30 PM - 7:30 PM"}
              </Chip>
            </div>

            <CardBody className="p-6 space-y-4">
              <div>
                <span className="text-[10px] uppercase font-bold text-meraki-muted block">Enrolled Class & Batch</span>
                <p className="text-xs font-bold text-meraki-lavender mt-0.5 font-heading">
                  Class {studentClass} • {studentBatch}
                </p>
              </div>

              <div>
                <span className="text-[10px] uppercase font-bold text-meraki-muted block">Assigned Subject</span>
                <h3 className="text-2xl font-black text-meraki-deep-teal dark:text-white mt-0.5 font-heading">
                  {slot2Subject}
                </h3>
              </div>

              <div className="pt-4 flex items-center justify-between text-xs text-meraki-muted">
                <span className="flex items-center gap-1.5 font-medium">
                  <AnchorIcon className="w-3.5 h-3.5 text-meraki-lavender" /> First Floor Hall 2
                </span>
                <Chip size="sm" variant="dot" color="secondary" className="text-[11px] font-bold">
                  Daily Test / Doubt Session
                </Chip>
              </div>
            </CardBody>
          </Card>
        </div>
      )}
    </div>
  );
}
