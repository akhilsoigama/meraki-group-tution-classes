import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { announcementsApi } from "./announcements.api";
import { CreateAnnouncementDTO } from "./announcements.types";
import { toast } from "sonner";

export const adminAnnouncementsQueryKeys = {
  all: ["admin", "announcements"] as const,
  list: () => ["admin", "announcements", "list"] as const,
};

export function useAnnouncementsQuery() {
  return useQuery({
    queryKey: adminAnnouncementsQueryKeys.list(),
    queryFn: () => announcementsApi.list(),
    staleTime: 1000 * 60 * 2,
  });
}

export function useCreateAnnouncementMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (dto: CreateAnnouncementDTO) => announcementsApi.create(dto),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: adminAnnouncementsQueryKeys.all });
      toast.success("Announcement broadcasted successfully to all students!");
    },
    onError: (err: any) => {
      toast.error(err.message || "Failed to broadcast announcement");
    },
  });
}

export function useUpdateAnnouncementMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }: { id: number | string; data: Partial<CreateAnnouncementDTO> }) =>
      announcementsApi.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: adminAnnouncementsQueryKeys.all });
      toast.success("Announcement updated successfully!");
    },
    onError: (err: any) => {
      toast.error(err.message || "Failed to update announcement");
    },
  });
}

export function useDeleteAnnouncementMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: number | string) => announcementsApi.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: adminAnnouncementsQueryKeys.all });
      toast.success("Announcement deleted successfully!");
    },
    onError: (err: any) => {
      toast.error(err.message || "Failed to delete announcement");
    },
  });
}
