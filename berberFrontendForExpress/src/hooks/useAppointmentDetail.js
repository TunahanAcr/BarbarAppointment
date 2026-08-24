import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  fetchAppointmentById,
  cancelAppointment,
  cancelAndRefundAppointemnt,
} from "../constants/appointmentApi";
import { Alert } from "react-native";
import api from "../../api";

export const useAppointmentDetail = (appointmentId) => {
  const queryClient = useQueryClient();

  // Veri çekme
  const {
    data: appointment,
    isLoading,
    isFetching,
    refetch,
    error,
  } = useQuery({
    queryKey: ["appointmentDetail", appointmentId],
    queryFn: fetchAppointmentById(appointmentId),
    enabled: !!appointmentId, // appointmentId yoksa fonksonu tetikleme
  });

  const cancelMutation = useMutation({
    mutationFn: cancelAppointment,
    onSuccess: () => {
      Alert.alert("Başarılı", "Randevu iptal edildi");

      queryClient.invalidateQueries({
        queryKey: ["appointmentDetail", appointmentId],
      });
      queryClient.invalidateQueries({
        queryKey: ["appointments"],
      });
    },
    onError: (error) => {
      Alert.alert(
        "Hata",
        error.response?.data?.message ||
          "Randevu iptal edilirken bir hata oluştu",
      );
    },
  });

  const cancelWithRefundMutation = useMutation({
    mutationFn: cancelAndRefundAppointemnt,
    onSuccess: () => {
      Alert.alert(
        "Başarılı",
        "Randevu iptal edildi, para iadeniz yapılacaktır",
      );
      queryClient.invalidateQueries({
        queryKey: ["appointmentDetail", appointmentId],
      });
      queryClient.invalidateQueries({
        queryKey: ["appointments"],
      });
    },
    onError: (error) => {
      Alert.alert(
        "Hata",
        error.response?.data?.message || "İade yapılırken bir hata oluştu",
      );
    },
  });

  // Detaylar için ek hesaplamalar
  const getAppointmentDetails = () => {
    if (!appointment) {
      return null;
    }

    return {
      ...appointment,
      isPast:
        new Date(appointment.fullDate) <
        new Date(new Date().setHours(0, 0, 0, 0)),
      isUpcoming:
        new Date(appointment.fullDate) >
        new Date(new Date().setHours(0, 0, 0, 0)),
      duration:
        appointment.services?.reduce(
          (total, service) => total + (service.duration || 0),
          0,
        ) || 0,
      totalServices: appointment.services?.length || 0,
    };
  };

  return {
    appointment,
    appointmentDetails: getAppointmentDetails(),
    isLoading,
    isFetching,
    error,
    refetch,
    cancelMutation,
    cancelWithRefundMutation,
    isCancelling: cancelMutation.isLoading,
    isRefunding: cancelWithRefundMutation.isLoading,
  };
};
