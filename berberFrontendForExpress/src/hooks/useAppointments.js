import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  fetchAppointments,
  cancelAppointment,
  cancelAppointmentWithRefund,
} from "../constants/appointmentApi";
import { Alert } from "react-native";

export const useAppointments = () => {
  const queryClient = useQueryClient();

  // Randevuları çekme
  const {
    data: appointments = [],
    isLoading,
    isFetching,
    refetch,
  } = useQuery({
    queryKey: ["appointments"],
    queryFn: fetchAppointments,
  });

  // İptal mutationu
  const cancelMutation = useMutation({
    mutationFn: cancelAppointment,
    onSuccess: () => {
      Alert.alert("Başarılı", "Randevunuz iptal edildi");
      queryClient.invalidateQueries({ queryKey: ["appointment"] });
    },
    onError: (err) => {
      console.error("Randevu iptal hatası", err);
      Alert.alert(
        "Hata",
        error.response?.data?.message ||
          "Randevu iptal edilirken bir hata oluştu",
      );
    },
  });

  // İptal ve iade mutationu
  const cancelWithRefundMutation = useMutation({
    mutationFn: cancelAppointmentWithRefund,
    onSuccess: () => {
      Alert.alert(
        "Başarılı",
        "Randevunuz iptal edildi ve para iade süreciniz başladı",
      );
      queryClient.invalidateQueries({ queryKey: ["appointment"] });
    },
    onError: (err) => {
      console.error("İade hatası", err);
      Alert.alert(
        "Hata",
        error.response?.data?.message ||
          "Randevu iade edilirken bir hata oluştu",
      );
    },
  });

  const now = new Date();
  now.setHours(0, 0, 0, 0);

  //Gelecekteki randevular
  const upcomingAppointments = appointments.filter((app) => {
    if (!app.fullDate) return false;
    return new Date(app.fullDate) >= now;
  });

  //Geçmiş randevular
  const pastAppointments = appointments.filter((app) => {
    if (!app.fullDate) return false;
    return new Date(app.fullDate) < now;
  });

  const handleCancel = (appointmentId) => {
    Alert.alert(
      "Randevu iptali",
      "Bu randevuyu iptal etmek istediğinize emin misiniz?",
      [
        { text: "Vazgeç", style: "cancel" },
        {
          text: "Evet, İptal Et",
          style: "destructive",
          onPress: () => cancelMutation.mutate(appointmentId),
        },
      ],
    );
  };

  const handleCancelAndRefund = (appointmentId) => {
    console.log("Fonksiyon çalıştı");

    // Alert'in etrafındaki try-catch'i kaldırdık
    Alert.alert(
      "Randevu iptali",
      "Bu randevuyu iptal edip iade almak istediğinize emin misiniz?",
      [
        { text: "Vazgeç", style: "cancel" },
        {
          text: "Evet, İptal Et",
          style: "destructive",
          onPress: () => cancelWithRefundMutation.mutate(appointmentId),
        },
      ],
    );
  };

  return {
    appointments,
    upcomingAppointments,
    pastAppointments,
    isLoading,
    isFetching,
    refetch,
    handleCancel,
    handleCancelAndRefund,
    isCancelling: cancelMutation.isLoading,
    isRefunding: cancelWithRefundMutation.isLoading,
  };
};
