import React, { useState, useEffect } from "react";
import {
  Modal,
  ModalContent,
  ModalHeader,
  ModalBody,
  ModalFooter,
  Button,
} from "@heroui/react";
import { Notification, SendFilledIcon, CheckIcon } from "@heroui/shared-icons";
import { toast } from "sonner";
import { CommonInput, CommonSelect, CommonTextarea } from "../../../../components/common";
import { AnnouncementType, AnnouncementItem, CreateAnnouncementDTO } from "../announcements.types";

interface AnnouncementFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (dto: CreateAnnouncementDTO) => void;
  isLoading: boolean;
  initialData?: AnnouncementItem | null;
}

export const AnnouncementFormModal: React.FC<AnnouncementFormModalProps> = ({
  isOpen,
  onClose,
  onSubmit,
  isLoading,
  initialData,
}) => {
  const [title, setTitle] = useState("");
  const [type, setType] = useState<AnnouncementType>("GENERAL");
  const [message, setMessage] = useState("");

  const isEdit = Boolean(initialData);

  useEffect(() => {
    if (initialData) {
      setTitle(initialData.title || "");
      setType((initialData.type as AnnouncementType) || "GENERAL");
      setMessage(initialData.message || "");
    } else {
      setTitle("");
      setType("GENERAL");
      setMessage("");
    }
  }, [initialData, isOpen]);

  const typeOptions = [
    { value: "GENERAL", label: "General Notice" },
    { value: "HOLIDAY", label: "Holiday Alert" },
    { value: "EXAM_ALERT", label: "Exam / Schedule Alert" },
    { value: "CELEBRATION", label: "Celebration / Achievement" },
  ];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || title.trim().length < 3) {
      toast.error("Please enter a valid announcement title (min 3 chars)");
      return;
    }
    if (!message.trim() || message.trim().length < 3) {
      toast.error("Please enter announcement message details (min 3 chars)");
      return;
    }

    onSubmit({
      title: title.trim(),
      type,
      message: message.trim(),
    });
  };

  return (
    <Modal
      isOpen={isOpen}
      onOpenChange={(open) => !open && onClose()}
      placement="center"
      size="lg"
      classNames={{
        wrapper: "p-4 sm:p-6",
        base: "rounded-2xl border border-meraki-border dark:border-zinc-800 bg-white dark:bg-zinc-900 mx-auto my-auto max-h-[85vh]",
        header: "border-b border-meraki-border dark:border-zinc-800 pb-3",
        footer: "border-t border-meraki-border dark:border-zinc-800 pt-3",
      }}
    >
      <ModalContent>
        <form onSubmit={handleSubmit}>
          <ModalHeader className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-meraki-teal/10 text-meraki-teal flex items-center justify-center shrink-0">
              <Notification fill="currentColor" className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-extrabold text-meraki-deep-teal dark:text-white font-heading">
                {isEdit ? "Edit Announcement Notice" : "Broadcast New Announcement"}
              </h2>
              <p className="text-xs text-meraki-muted font-normal">
                {isEdit
                  ? "Update broadcast headline, category, or instructions."
                  : "Publish updates directly to the student portal notice board."}
              </p>
            </div>
          </ModalHeader>

          <ModalBody className="p-4 sm:p-5 gap-3.5">
            <CommonInput
              label="Announcement Title"
              placeholder="e.g. Diwali Holiday Schedule / Grand Test Hall Tickets"
              value={title}
              onValueChange={setTitle}
              required
            />

            <CommonSelect
              label="Notice Category"
              options={typeOptions}
              value={type}
              onValueChange={(val) => setType(val as AnnouncementType)}
              required
            />

            <CommonTextarea
              label="Notice Message Details"
              placeholder="Write detailed broadcast notice, schedule instructions, or holiday dates..."
              value={message}
              onValueChange={setMessage}
              rows={5}
              required
            />
          </ModalBody>

          <ModalFooter>
            <Button variant="light" size="sm" onPress={onClose} className="rounded-xl text-xs">
              Cancel
            </Button>
            <Button
              type="submit"
              isLoading={isLoading}
              startContent={!isLoading && (isEdit ? <CheckIcon className="w-4 h-4" /> : <SendFilledIcon className="w-4 h-4" />)}
              className="bg-meraki-teal hover:bg-meraki-teal-hover text-white font-bold rounded-xl text-xs shadow-xs font-heading cursor-pointer"
            >
              {isEdit ? "Update Notice" : "Broadcast Notice"}
            </Button>
          </ModalFooter>
        </form>
      </ModalContent>
    </Modal>
  );
};
