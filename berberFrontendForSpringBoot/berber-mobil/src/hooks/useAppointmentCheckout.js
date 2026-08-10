import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import api from "../api";

export const useAppointmentCheckout = (appointmentId) => {
  const queryClient = useQueryClient();

  const fetchAppointmentDetails = async () => {
    const response = await api.get(`/dashboard/appointments/${appointmentId}`);

    return response.data;
  };

  const { data, isLoading, isFetching, refetch } = useQuery({
    queryKey: ["appointmentDetails", appointmentId],
    queryFn: fetchAppointmentDetails,
    enabled: !!appointmentId,
  });

  const checkoutMutation = useMutation({
    mutationFn: async (payload) => {
      const response = await api.patch(
        `/dashboard/appointments/${appointmentId}/checkout`,
        payload,
      );

      return response.data;
    },

    onSuccess: () => {
      console.log("Adisyon başarıyla kapatıldı");

      queryClient.invalidateQueries({
        queryKey: ["appointmentDetails", appointmentId],
      });
      queryClient.invalidateQueries({ queryKey: ["financeData"] });
      queryClient.invalidateQueries({ queryKey: ["dashboardData"] });
    },

    onError: () => {
      console.log("Adisyon kaydedilirken sorun çıktı");
    },
  });

  return {
    appointment: data,
    isFetching,
    checkoutMutation,
    isLoading,
  };
};
