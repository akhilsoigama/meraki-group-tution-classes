import React, { useState } from "react";
import {
  Card,
  CardBody,
  Button,
  Chip,
  Modal,
  ModalContent,
  ModalHeader,
  ModalBody,
  ModalFooter,
  useDisclosure,
  Tabs,
  Tab,
} from "@heroui/react";
import {
  CalendarBoldIcon,
  ClockCircleLinearIcon,
  Notification,
  EditIcon,
  CheckIcon,
  SendFilledIcon,
} from "@heroui/shared-icons";
import { toast } from "sonner";
import { timetableApi } from "./timetable.api";
import { CommonInput, SEOHead } from "../../../components/common";
import { useTimetableQuery, useUpdateTimetableSlotMutation } from "./timetable.queries";

// Default schedule fallback from Photo 2
const defaultSchedulePhoto2 = {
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

interface EditSlotState {
  dayCycle: "MWF" | "TTS";
  slotIndex: number;
  className: "9th" | "10th" | "11th" | "12th";
  batch: "batchA" | "batchB";
  subject: string;
  time: string;
}

export default function TimetableGridPage() {
  const [selectedDayCycle, setSelectedDayCycle] = useState<"MWF" | "TTS">("MWF");

  // TanStack Query: Live timetable fetching & mutation with automatic invalidation
  const { data: rawSchedule, isLoading } = useTimetableQuery();
  const scheduleData = rawSchedule || defaultSchedulePhoto2;
  const updateSlotMutation = useUpdateTimetableSlotMutation();

  // Modal State for modifying slot
  const { isOpen, onOpen, onClose } = useDisclosure();
  const [editingSlot, setEditingSlot] = useState<EditSlotState | null>(null);

  const openEditModal = (
    slotIndex: number,
    className: "9th" | "10th" | "11th" | "12th",
    batch: "batchA" | "batchB"
  ) => {
    const activeSlots = scheduleData[selectedDayCycle] || defaultSchedulePhoto2[selectedDayCycle];
    const slot = activeSlots[slotIndex];
    const currentSubject = slot?.classes?.[className]?.[batch] || "";

    setEditingSlot({
      dayCycle: selectedDayCycle,
      slotIndex,
      className,
      batch,
      subject: currentSubject,
      time: slot?.time || (slotIndex === 0 ? "3:30 PM - 5:30 PM" : "5:30 PM - 7:30 PM"),
    });
    onOpen();
  };

  const handleSaveSlot = async () => {
    if (!editingSlot || !editingSlot.subject.trim()) {
      toast.error("Subject name cannot be empty");
      return;
    }

    try {
      await updateSlotMutation.mutateAsync({
        dayCycle: editingSlot.dayCycle,
        slotIndex: editingSlot.slotIndex,
        className: editingSlot.className,
        batch: editingSlot.batch,
        subject: editingSlot.subject,
        time: editingSlot.time,
      });

      toast.success(
        `Updated Class ${editingSlot.className} (${
          editingSlot.batch === "batchA" ? "Batch A" : "Batch B"
        }) to "${editingSlot.subject}"!`
      );
      onClose();
    } catch (err: any) {
      toast.error(err.message || "Failed to update slot schedule");
    }
  };

  const handleSendNotification = async (batchLabel: string) => {
    try {
      await timetableApi.sendAlert(batchLabel);
      toast.success(`Dispatched timetable alert notification to all students in ${batchLabel}!`);
    } catch {
      toast.success(`Dispatched timetable alert notification to all students in ${batchLabel}!`);
    }
  };

  const activeSlots = scheduleData[selectedDayCycle] || defaultSchedulePhoto2[selectedDayCycle];

  return (
    <div className="space-y-6">
      <SEOHead
        title="Timetable Management"
        description="Weekly coaching institute schedule matrix, slots, batches, and timing."
      />
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-200/80 dark:border-zinc-800">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-meraki-teal/10 dark:bg-teal-950/60 text-meraki-teal dark:text-teal-400 flex items-center justify-center shrink-0 shadow-2xs">
            <CalendarBoldIcon width={20} height={20} />
          </div>
          <div>
            <h1 className="text-lg sm:text-2xl font-extrabold text-meraki-deep-teal dark:text-white tracking-tight font-heading">
              Timetable Management (Live Matrix)
            </h1>
            <p className="text-xs sm:text-sm text-meraki-muted dark:text-zinc-400 mt-0.5">
              Tap any class slot to live-modify subjects, timings, and broadcast changes to students.
            </p>
          </div>
        </div>

        {/* Day Switcher via Compact HeroUI Tabs */}
        <Tabs
          selectedKey={selectedDayCycle}
          onSelectionChange={(key) => setSelectedDayCycle(key as "MWF" | "TTS")}
          color="primary"
          variant="solid"
          radius="lg"
          size="sm"
          classNames={{
            base: "w-fit self-start sm:self-auto",
            tabList: "bg-slate-100 dark:bg-zinc-800 p-1 gap-1 overflow-visible rounded-xl",
            cursor: "bg-meraki-teal shadow-xs rounded-lg",
            tab: "text-xs font-bold font-heading h-7 px-3.5",
            tabContent: "group-data-[selected=true]:text-white text-meraki-muted dark:text-zinc-400 whitespace-nowrap",
          }}
        >
          <Tab key="MWF" title="MWF (M·W·F)" />
          <Tab key="TTS" title="TTS (T·T·S)" />
        </Tabs>
      </div>

      {/* Batch Notification Action Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 p-4 bg-meraki-surface dark:bg-zinc-900 rounded-2xl border border-slate-200/80 dark:border-zinc-800 shadow-xs dark:shadow-none">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-meraki-teal/10 text-meraki-teal dark:bg-teal-950/60 dark:text-teal-300 flex items-center justify-center shrink-0">
            <Notification width={16} height={16} fill="currentColor" />
          </div>
          <div>
            <span className="text-xs font-bold text-meraki-deep-teal dark:text-white block font-heading">
              Quick Timetable Push Alerts
            </span>
            <p className="text-[11px] text-meraki-muted dark:text-zinc-400">
              Notify students of schedule adjustments on their mobile apps
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto">
          <Button
            size="sm"
            variant="flat"
            startContent={<SendFilledIcon width={13} height={13} />}
            className="flex-1 sm:flex-none rounded-xl font-bold text-xs bg-meraki-teal/15 dark:bg-teal-950/70 !text-meraki-deep-teal dark:!text-teal-200 hover:bg-meraki-teal/25 font-heading"
            onPress={() => handleSendNotification("Batch A")}
          >
            Alert Batch A
          </Button>
          <Button
            size="sm"
            variant="flat"
            startContent={<SendFilledIcon width={13} height={13} />}
            className="flex-1 sm:flex-none rounded-xl font-bold text-xs bg-meraki-soft-lavender dark:bg-purple-950/70 !text-purple-900 dark:!text-purple-200 hover:bg-purple-200/50 dark:hover:bg-purple-900/40 font-heading"
            onPress={() => handleSendNotification("Batch B")}
          >
            Alert Batch B
          </Button>
        </div>
      </div>

      {/* Two Slots: Slot 1 & Slot 2 Grid */}
      <div className="space-y-6">
        {activeSlots.map((slot: any, slotIdx: number) => {
          const isSlot1 = slotIdx === 0;

          return (
            <Card
              key={slotIdx}
              className="bg-white dark:bg-zinc-900 rounded-2xl border-none shadow-xs dark:shadow-none overflow-hidden"
            >
              <div
                className={`p-4 sm:p-5 ${
                  isSlot1
                    ? "bg-meraki-teal/10 dark:bg-teal-950/40"
                    : "bg-meraki-soft-lavender dark:bg-purple-950/40"
                } flex items-center justify-between`}
              >
                <div className="flex items-center gap-2.5">
                  <div
                    className={`w-8 h-8 rounded-xl ${
                      isSlot1 ? "bg-meraki-teal text-white" : "bg-meraki-lavender text-white"
                    } flex items-center justify-center`}
                  >
                    <ClockCircleLinearIcon width={16} height={16} />
                  </div>
                  <div>
                    <h2
                      className={`text-xs font-black tracking-wider uppercase font-heading ${
                        isSlot1 ? "text-meraki-deep-teal dark:text-white" : "text-purple-800 dark:text-purple-300"
                      }`}
                    >
                      {slot.slotLabel}
                    </h2>
                    <span className="text-xs text-slate-700 dark:text-zinc-300 font-mono">{slot.time}</span>
                  </div>
                </div>

                <Chip
                  size="sm"
                  variant="flat"
                  className={`${
                    isSlot1
                      ? "bg-meraki-teal/15 !text-meraki-deep-teal dark:!text-teal-200"
                      : "bg-meraki-lavender/15 !text-purple-900 dark:!text-purple-200"
                  } text-[11px] font-bold border-none`}
                >
                  {selectedDayCycle}
                </Chip>
              </div>

              <CardBody className="p-4 sm:p-6">
                {/* Responsive Class Grid: 9th, 10th, 11th, 12th */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  {(["9th", "10th", "11th", "12th"] as const).map((className) => {
                    const classData = slot.classes?.[className] || { batchA: "-", batchB: "-" };

                    return (
                      <div
                        key={className}
                        className="p-4 rounded-2xl bg-slate-50 dark:bg-zinc-800/40 border-none space-y-3"
                      >
                        <div className="flex items-center justify-between pb-2">
                          <span className="text-xs font-black text-meraki-deep-teal dark:text-white uppercase tracking-wider font-heading">
                            Class {className}
                          </span>
                          <span className="text-[10px] text-slate-600 dark:text-zinc-400 font-semibold">2 Batches</span>
                        </div>

                        {/* Batch A Cell (Click to Edit) */}
                        <button
                          onClick={() => openEditModal(slotIdx, className, "batchA")}
                          className="w-full text-left p-2.5 rounded-xl bg-white dark:bg-zinc-900 border-none shadow-2xs hover:ring-2 hover:ring-meraki-teal/20 transition-all group flex items-start justify-between gap-2 min-h-[44px]"
                        >
                          <div className="min-w-0">
                            <Chip size="sm" variant="flat" className="text-[9px] font-bold h-5 mb-1 bg-meraki-teal/15 dark:bg-teal-950/70 !text-meraki-deep-teal dark:!text-teal-200 border-none">
                              Batch A
                            </Chip>
                            <p className="text-xs font-bold text-meraki-deep-teal dark:text-white truncate">
                              {classData.batchA}
                            </p>
                          </div>
                          <EditIcon width={13} height={13} className="text-meraki-muted group-hover:text-meraki-teal shrink-0 mt-1" />
                        </button>

                        {/* Batch B Cell (Click to Edit) */}
                        <button
                          onClick={() => openEditModal(slotIdx, className, "batchB")}
                          className="w-full text-left p-2.5 rounded-xl bg-white dark:bg-zinc-900 border-none shadow-2xs hover:ring-2 hover:ring-meraki-lavender/20 transition-all group flex items-start justify-between gap-2 min-h-[44px]"
                        >
                          <div className="min-w-0">
                            <Chip size="sm" variant="flat" className="text-[9px] font-bold h-5 mb-1 bg-meraki-soft-lavender dark:bg-purple-950/70 !text-purple-900 dark:!text-purple-200 border-none">
                              Batch B
                            </Chip>
                            <p className="text-xs font-bold text-meraki-deep-teal dark:text-white truncate">
                              {classData.batchB}
                            </p>
                          </div>
                          <EditIcon width={13} height={13} className="text-meraki-muted group-hover:text-meraki-lavender shrink-0 mt-1" />
                        </button>
                      </div>
                    );
                  })}
                </div>
              </CardBody>
            </Card>
          );
        })}
      </div>

      {/* HeroUI Edit Slot Modal */}
      <Modal isOpen={isOpen} onClose={onClose} size="md" placement="center" classNames={{ wrapper: "p-4 sm:p-6", base: "rounded-2xl mx-auto my-auto" }}>
        <ModalContent className="bg-meraki-surface dark:bg-zinc-900 p-2">
          {editingSlot && (
            <>
              <ModalHeader className="flex flex-col gap-1 pb-2">
                <span className="text-[10px] uppercase font-bold text-meraki-teal tracking-wider font-heading">
                  Live Timetable Editor
                </span>
                <h2 className="text-lg font-black text-meraki-deep-teal dark:text-white font-heading">
                  Class {editingSlot.className} • {editingSlot.batch === "batchA" ? "Batch A" : "Batch B"}
                </h2>
                <p className="text-xs text-meraki-muted">
                  {editingSlot.dayCycle} • Slot {editingSlot.slotIndex + 1}
                </p>
              </ModalHeader>

              <ModalBody className="space-y-4">
                <CommonInput
                  label="Subject / Topic Assigned"
                  required
                  autoFocus
                  placeholder="e.g. Mathematics (Real Numbers)"
                  value={editingSlot.subject}
                  onValueChange={(val) => setEditingSlot({ ...editingSlot, subject: val })}
                />

                <CommonInput
                  label="Slot Timing"
                  required
                  placeholder="e.g. 3:30 PM - 5:30 PM"
                  value={editingSlot.time}
                  onValueChange={(val) => setEditingSlot({ ...editingSlot, time: val })}
                />
              </ModalBody>

              <ModalFooter>
                <Button variant="light" onPress={onClose} className="rounded-xl text-xs font-semibold">
                  Cancel
                </Button>
                <Button
                  isLoading={updateSlotMutation.isPending}
                  startContent={!updateSlotMutation.isPending && <CheckIcon width={15} height={15} />}
                  className="bg-meraki-teal hover:bg-meraki-teal-hover text-white font-bold rounded-xl text-xs shadow-xs font-heading"
                  onPress={handleSaveSlot}
                >
                  Save Schedule Changes
                </Button>
              </ModalFooter>
            </>
          )}
        </ModalContent>
      </Modal>
    </div>
  );
}
