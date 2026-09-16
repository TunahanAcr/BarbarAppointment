import { useQuery, useQueryClient, useMutation } from "@tanstack/react-query";
import {
  getStaffList,
  addStaff,
  toggleStaffStatus,
  deleteStaff,
} from "../constants/staffApi";

export const useStaffList = () => {
  return useQuery({
    queryKey: ["staffList"],
    queryFn: getStaffList,
  });
};

export const useAddStaff = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: addStaff,
    onSuccess: () => {
      queryClient.invalidateQueries(["staffList"]);
    },
    onError: (error) => {
      console.error("Staff add error:", error);
    },
  });
};

export const useToggleStaffStatus = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: toggleStaffStatus,
    onMutate: async (staffId) => {
      // Cancel any outgoing refetches (so they don't overwrite our optimistic update)
      await queryClient.cancelQueries(["staffList"]);

      // Snapshot the previous value
      const previousStaffList = queryClient.getQueryData(["staffList"]);

      // Optimistically update to the new value
      queryClient.setQueryData(["staffList"], (oldStaffList) => {
        if (!oldStaffList) return [];
        return oldStaffList.map((staff) =>
          staff.id === staffId
            ? { ...staff, isActive: !staff.isActive }
            : staff,
        );
      });

      // If the mutation fails, use the context returned from onMutate to roll back
      return { previousStaffList };
    },
    onError: (error) => {
      console.error("Staff status toggle error:", error);
    },
    // Always refetch after error or success:
    onSettled: () => {
      queryClient.invalidateQueries({
        queryKey: ["staffList"],
        refetchType: "none",
      });
    },
  });
};

export const useDeleteStaff = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: deleteStaff,
    onSuccess: () => {
      queryClient.invalidateQueries(["staffList"]);
    },
    onError: (error) => {
      console.error("Staff delete error:", error);
    },
  });
};
