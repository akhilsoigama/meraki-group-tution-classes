import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { timetableApi } from "./timetable.api";

export const timetableQueryKeys = {
  all: ["timetable"] as const,
};

export function useTimetableQuery() {
  return useQuery({
    queryKey: timetableQueryKeys.all,
    queryFn: async () => {
      const res = await timetableApi.get();
      return res.data;
    },
    staleTime: 1000 * 60 * 5,
  });
}

export function useUpdateTimetableSlotMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: Parameters<typeof timetableApi.updateSlot>[0]) =>
      timetableApi.updateSlot(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: timetableQueryKeys.all });
    },
  });
}
