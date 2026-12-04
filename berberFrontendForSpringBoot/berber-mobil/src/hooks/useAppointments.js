import api from "../api";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { Alert } from "react-native";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState, useEffect } from "react";
import { useContext } from "react";
import { AuthContext } from "../../context/AuthContext";

export const useAppointments = (selectedDate) => {
  const { user } = useContext(AuthContext); // AuthContext'ten user bilgilerini alıyoruz
  const barberId = user?.barberId; // Berber ID'sini user objesinden alıyoruz

  const queryClient = useQueryClient(); //Global cache managera erişim aynı ugulamada 1 kere oluşturulur ve tüm componentlerde kullanılır

  // 🔄 Veri Çekme Fonksiyonu
  const fetchDashboardData = async (date) => {
    try {
      // BarberIdlerini backend token'den alıyoruz, bu yüzden URL'de kullanmamıza gerek yok. Backend zaten token ile hangi berberin verilerini çekmesi gerektiğini biliyor.
      const requests = [
        api.get(
          `/dashboard/appointments/barber/price?status=pending&fullDate=${date}`,
        ),
        api.get(
          `/dashboard/appointments/barber/price?status=approved&fullDate=${date}`,
        ),
        api.get(
          `/dashboard/appointments/barber/price?status=completed&fullDate=${date}`,
        ),
        api.get(`/dashboard/appointments/barber/daily?fullDate=${date}`),
      ];

      const [pendingRes, approvedRes, netRevenueRes, appointmentsRes] =
        await Promise.all(requests);

      const totalPendingRevenue =
        (pendingRes.data || 0) + (approvedRes.data || 0);

      return {
        appointments: appointmentsRes.data,
        pendingDailyRevenue: totalPendingRevenue,
        netDailyRevenue: netRevenueRes.data || 0,
      };
    } catch (error) {
      // İŞTE BURASI BİZE GERÇEK SUÇLUYU SÖYLEYECEK!
      console.error("FRONTEND İSTEK PATLADI:", error.message);
      console.error("Backend'den gelen hata detayı:", error.response?.data);
      console.error("Hangi URL'de patladı?", error.config?.url);

      throw error; // TanStack'e hatayı geri fırlat ki sonsuz döngüyü görelim
    }
  };
  // bu dördü otomatik olarak oluşturulur ve biz sadece fonksiyonları tanımlarız. data : api den gelen veri, isLoading: ilk veri çekilirken true olur, isFetching: her veri güncellemesinde true olur, refetch: manuel olarak tekrar API çağırır
  const { data, isLoading, isFetching, refetch } = useQuery({
    queryKey: ["dashboardData", barberId, selectedDate], // Verinin benzersiz anahtarı
    queryFn: () => fetchDashboardData(selectedDate), // Veriyi çekme fonksiyonu
    refetchOnWindowFocus: true, // Taba geri döndüğünde veriyi otomatik tazeler
    enabled: !!barberId, // berberId varsa çalıştır yoksa çalıştırma
  });

  // ✅ Onaylama Fonksiyonu

  const handleAccept = async (id) => {
    console.log("Onaylanacak ID:", id);
    Alert.alert(
      "Randevu Onayı",
      "Bu randevuyu onaylamak istediğinize emin misiniz?",
      [
        { text: "İptal", style: "cancel" },
        { text: "Onayla", onPress: () => onAccept.mutate(id) },
      ],
    );
  };

  const onAccept = useMutation({
    // API Request
    mutationFn: (id) =>
      console.log("Onaylama mutation fonksiyonu çağrıldı, ID:", id) ||
      api.patch(`/dashboard/appointments/${id}`, { status: "approved" }),

    // Başarılı Onaylama
    onSuccess: () => {
      console.log("Randevu onaylandı!");
      invalidateDashboard(); // Dashboard verilerini güncelle
    },

    onError: (err) => {
      console.log("Onaylama hatası:", err);
    },
  });

  // ❌ İptal Fonksiyonu
  const handleCancel = async (id) => {
    Alert.alert(
      "Randevu İptali",
      "Bu randevuyu iptal etmek istediğinize emin misiniz?",
      [
        { text: "İptal", style: "cancel" },
        { text: "Onayla", onPress: () => onCancel.mutate(id) },
      ],
    );
  };
  const onCancel = useMutation({
    mutationFn: (id) =>
      api.patch(`/dashboard/appointments/${id}`, {
        status: "cancelled",
        isActive: false,
      }),

    onSuccess: () => {
      console.log("Randevu iptal edildi!");
      invalidateDashboard(); // Dashboard verilerini güncelle
    },

    onError: (err) => {
      console.log("İptal hatası:", err);
    },
  });

  const handleCancelAndRefund = async (id) => {
    Alert.alert(
      "Randevuyu iptal et",
      "Bu randevuyu iptal etmek istediğinize emin misiniz? Online ödemed yapıldyısa müşteriye iade edilecektir.",
      [
        { text: "Vazgeç", style: "cancel" },
        {
          text: "Evet, İptal et",
          style: "destructive",
          onPress: () => onCancelAndRefund.mutate(id),
        },
      ],
    );
  };

  const onCancelAndRefund = useMutation({
    mutationFn: (id) => api.post(`/dashboard/appointments/${id}/cancel`),
    onSuccess: () => {
      Alert.alert(
        "Başarılı",
        "Randevu başarıyla iptal edildi ve iade başlatıldı",
      );
    },
    onError: (err) => {
      Alert.alert("Hata", "İade işlemi başarısız oldu");
      console.log("Hata", err);
    },
  });

  const invalidateDashboard = () => {
    queryClient.invalidateQueries({
      queryKey: ["dashboardData", barberId, selectedDate],
    });

    // Randevu iptal veya onaylandıktan sonra finans verilerini de güncellemek için
    queryClient.invalidateQueries({
      queryKey: ["financeData", barberId],
    });
  };

  // Dışarıya neleri kullandıracağız?
  return {
    appointments: data?.appointments || [],
    netDailyRevenue: data?.netDailyRevenue || 0,
    pendingDailyRevenue: data?.pendingDailyRevenue || 0,
    isLoading, // Sadece ilk kez veri .çekilirken true olur
    isFetching, // Her güncellemede true olur
    refetch,
    handleAccept,
    handleCancel,
    handleCancelAndRefund,
    invalidateDashboard,
  };
};
