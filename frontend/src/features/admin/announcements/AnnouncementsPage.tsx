import React, { useState } from "react";
import { Button, useDisclosure } from "@heroui/react";
import { Bell, Plus } from "lucide-react";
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
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-meraki-border dark:border-zinc-800">
        <div>
          <h1 className="text-xl sm:text-2xl font-extrabold text-meraki-deep-teal dark:text-white tracking-tight flex items-center gap-2.5 font-heading">
            <div className="w-9 h-9 rounded-xl bg-meraki-teal/10 text-meraki-teal flex items-center justify-center">
              <Bell className="w-5 h-5" />
            </div>
            Announcements & Broadcast Notices
          </h1>
          <p className="text-xs sm:text-sm text-meraki-muted dark:text-zinc-400 mt-1">
            Publish holiday alerts, celebration photos, and urgent schedule changes directly to student portal.
          </p>
        </div>

        <Button
          startContent={<Plus className="w-4 h-4" />}
          className="bg-meraki-teal hover:bg-meraki-teal-hover text-white font-bold shadow-xs rounded-xl text-xs font-heading cursor-pointer shrink-0"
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
