import React, { useState } from "react";
import { Button, useDisclosure } from "@heroui/react";
import { Notification, Plus } from "@heroui/shared-icons";
import {
  useAnnouncementsQuery,
  useCreateAnnouncementMutation,
  useUpdateAnnouncementMutation,
  useDeleteAnnouncementMutation,
} from "./announcements.queries";
import { AnnouncementItem, CreateAnnouncementDTO } from "./announcements.types";
import {
  AnnouncementsDataView,
  AnnouncementFormModal,
} from "./components";

export default function AnnouncementsPage() {
  const { data: dbNotices = [], isLoading } = useAnnouncementsQuery();
  const createMutation = useCreateAnnouncementMutation();
  const updateMutation = useUpdateAnnouncementMutation();
  const deleteMutation = useDeleteAnnouncementMutation();

  const {
    isOpen: isModalOpen,
    onOpen: openModal,
    onClose: closeModal,
  } = useDisclosure();

  const [activeEditingNotice, setActiveEditingNotice] = useState<AnnouncementItem | null>(null);
  const [deletingId, setDeletingId] = useState<number | string | null>(null);

  const handleOpenCreate = () => {
    setActiveEditingNotice(null);
    openModal();
  };

  const handleOpenEdit = (notice: AnnouncementItem) => {
    setActiveEditingNotice(notice);
    openModal();
  };

  const handleFormSubmit = (dto: CreateAnnouncementDTO) => {
    if (activeEditingNotice) {
      updateMutation.mutate(
        { id: activeEditingNotice.id, data: dto },
        {
          onSuccess: () => {
            closeModal();
            setActiveEditingNotice(null);
          },
        }
      );
    } else {
      createMutation.mutate(dto, {
        onSuccess: () => {
          closeModal();
        },
      });
    }
  };

  const handleDelete = (id: number | string) => {
    setDeletingId(id);
    deleteMutation.mutate(id, {
      onSettled: () => setDeletingId(null),
    });
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-200/80 dark:border-zinc-800">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-meraki-teal/10 dark:bg-teal-950/60 text-meraki-teal dark:text-teal-400 flex items-center justify-center shrink-0 shadow-2xs">
            <Notification fill="currentColor" width={20} height={20} />
          </div>
          <div>
            <h1 className="text-lg sm:text-2xl font-extrabold text-meraki-deep-teal dark:text-white tracking-tight font-heading">
              Announcements & Broadcast Notices
            </h1>
            <p className="text-xs sm:text-sm text-meraki-muted dark:text-zinc-400 mt-0.5">
              Publish holiday alerts, celebration photos, and urgent schedule changes directly to student portal.
            </p>
          </div>
        </div>

        <Button
          size="sm"
          startContent={<Plus fill="currentColor" width={15} height={15} />}
          className="w-full sm:w-auto bg-meraki-teal hover:bg-meraki-teal-hover text-white font-bold shadow-xs rounded-xl h-9 px-4 text-xs font-heading cursor-pointer shrink-0"
          onPress={handleOpenCreate}
        >
          New Announcement
        </Button>
      </div>

      {/* Broadcast Feed with Read More toggle & Edit actions */}
      <AnnouncementsDataView
        notices={dbNotices}
        isLoading={isLoading}
        onEdit={handleOpenEdit}
        onDelete={handleDelete}
        deletingId={deletingId}
      />

      {/* Unified Create / Edit Announcement Modal */}
      <AnnouncementFormModal
        isOpen={isModalOpen}
        onClose={closeModal}
        onSubmit={handleFormSubmit}
        isLoading={createMutation.isPending || updateMutation.isPending}
        initialData={activeEditingNotice}
      />
    </div>
  );
}
