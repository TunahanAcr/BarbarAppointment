import {
  StyleSheet,
  Text,
  View,
  Platform,
  ScrollView,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Colors } from "../constants/colors";
import api from "../../api";
import useAppointmentStore from "../store/useAppointmentStore";
import { useState } from "react";

export default function SummaryScreen({ navigation }) {
  // Zustanddan gelen veriyi karşılıyoruz
  const {
    barber,
    date,
    time,
    services,
    totalPrice,
    fullDate,
    bookingPaymentMethod,
    setBookingPaymentMethod,
  } = useAppointmentStore();

  const [isLoading, setIsLoading] = useState(false);

  //Randevuyu Kaydetme Fonskiyonu
  const handleConfirm = async () => {
    setIsLoading(true); // Yükleniyor durumunu başlat

    console.log("Ham servis:", services);
    try {
      //1- Gönderilecek veriyi paketle
      const cleanServices = services.map((service) => ({
        name: service.name,
        duration: service.duration,
        _id: service._id,
        price: service.price,
      }));
      console.log("Temiz servis:", cleanServices);

      //Gönderilecek Paket Backend Şemasına Uygun
      const appointmentData = {
        barberId: barber._id, //Zustand dan alınıyor
        barberName: barber.name, //Zustand dan alınıyor
        date: date, //Zustand dan alınıyor
        time: time, //Zustand dan alınıyor
        services: cleanServices,
        fullDate: fullDate, //Zustand dan alınıyor
        bookingPaymentMethod: bookingPaymentMethod,
      };

      //2- API ye POST REQUEST
      const response = await api.post("/appointments", appointmentData);

      //3- Sonucu Kontrol Et
      if (response.status === 200 || response.status === 201) {
        //Gelen hhtp kodu 200-299 arasında mı diye bakar

        // Kaydettiğimiz randevunun id sini alıyoruz iyzicoya göndermek için
        const newAppointmentId = response.data.data._id;

        console.log(response.data);
        console.log("Gönderilen randevu ıd:", newAppointmentId);

        if (bookingPaymentMethod === "online") {
          const paymentRes = await api.post("/payment/initialize", {
            // sadece randevu id sini gönderiyorum iyziconun istedği service bilgilerini backendde db den bu idye göre çekcem
            appointmentId: newAppointmentId,
          });

          console.log("IYZICO CEVAP:", paymentRes.data);
          const paymentUrl = paymentRes.data.paymentPageUrl;

          if (paymentUrl) {
            navigation.navigate("PaymentScreen", { url: paymentUrl });
          } else {
            throw new Error("Ödeme linki alınamadı");
          }
        } else {
          // Salonda ödeme yapılacaksa direkt success ekranına gönder
          // Replace yapıyorum ki desteden summary ekranını silsin geri diyip gidemesin
          navigation.replace("Success");
        }
      }
    } catch (err) {
      // BÜTÜN HATAYI KONSOLA BAS
      console.log("🔥 DEV HATA OBJESİ:", err);

      if (err.response) {
        console.log("BACKEND'DEN GELEN CEVAP:", err.response.data);
      } else {
        console.log("FRONTEND (REACT NATIVE) HATASI:", err.message);
      }

      const msg = err.response?.data?.message || err.message || "Hata oluştu";
      Alert.alert("Hata", String(msg));
    } finally {
      setIsLoading(false);
    }
  };
  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Text style={styles.backLink}>← Geri</Text>
        </TouchableOpacity>
        <Text style={styles.title}>Randevu Özeti</Text>
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* İşletme bilgisi */}
        <Text style={styles.sectionTitle}>İşletme</Text>
        <View style={styles.summaryCard}>
          <Text style={styles.summaryTitle}>{barber?.name}</Text>
          <Text style={styles.mutedText}>{barber?.address.fullAddress}</Text>
        </View>

        {/* Tarih ve Saat */}
        <Text style={styles.sectionTitle}>Zaman</Text>
        <View style={styles.summaryCard}>
          <View style={styles.row}>
            <Text style={styles.rowLabel}>Tarih:</Text>
            <Text style={styles.summaryValue}>{date} Kasım</Text>
          </View>
          <View style={[styles.row, { marginTop: 10 }]}>
            <Text style={styles.rowLabel}>Saat:</Text>
            <Text style={styles.summaryValue}>{time}</Text>
          </View>
        </View>

        {/* Seçilen Hizmetler */}
        <Text style={styles.sectionTitle}>Hizmetler</Text>
        <View style={styles.summaryCard}>
          {services.map((service, index) => (
            <View key={index} style={[styles.row, { marginBottom: 8 }]}>
              <Text style={styles.serviceName}>{service.name}</Text>
              <Text style={styles.servicePrice}>{service.price} TL</Text>
            </View>
          ))}
          <View style={styles.divider} />
          <View style={styles.row}>
            <Text style={styles.totalLabel}>Toplam:</Text>
            <Text style={styles.totalValue}>{totalPrice} TL</Text>
          </View>
        </View>

        {/* YENİ: Ödeme Yöntemi Seçimi */}
        <Text style={styles.sectionTitle}>Ödeme Yöntemi</Text>
        <View style={styles.paymentContainer}>
          <TouchableOpacity
            style={[
              styles.paymentCard,
              bookingPaymentMethod === "online" && styles.selectedPaymentCard,
            ]}
            onPress={() => setBookingPaymentMethod("online")}
            activeOpacity={0.8}
          >
            <View style={styles.paymentHeader}>
              <Text style={styles.paymentTitle}>💳 Online Ödeme</Text>
              <View
                style={[
                  styles.radioCircle,
                  bookingPaymentMethod === "online" && styles.radioSelected,
                ]}
              />
            </View>
            <Text style={styles.paymentDesc}>
              Randevunu güvence altına al. Ücret kartından anında çekilir.
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[
              styles.paymentCard,
              bookingPaymentMethod === "at_salon" && styles.selectedPaymentCard,
            ]}
            onPress={() => setBookingPaymentMethod("at_salon")}
            activeOpacity={0.8}
          >
            <View style={styles.paymentHeader}>
              <Text style={styles.paymentTitle}>🏪 Salonda Ödeme</Text>
              <View
                style={[
                  styles.radioCircle,
                  bookingPaymentMethod === "at_salon" && styles.radioSelected,
                ]}
              />
            </View>
            <Text style={styles.paymentDesc}>
              Hizmet sonrası ücreti dükkanda nakit veya kart ile öde.
            </Text>
          </TouchableOpacity>
        </View>

        {/* Scroll boşluğu */}
        <View style={{ height: 40 }} />
      </ScrollView>

      {/* Onay Butonu */}
      <View style={styles.footer}>
        <View style={styles.footerPriceContainer}>
          <Text style={styles.footerTotalLabel}>Toplam Tutar</Text>
          <Text style={styles.footerTotalPrice}>{totalPrice} ₺</Text>
        </View>

        <TouchableOpacity
          style={[
            styles.confirmButton,
            isLoading && styles.confirmButtonDisabled,
          ]}
          activeOpacity={0.85}
          onPress={handleConfirm}
          disabled={isLoading}
        >
          {isLoading ? (
            <View style={styles.loadingRow}>
              <ActivityIndicator
                size="small"
                color={Colors.background}
                style={{ marginRight: 10 }}
              />
              <Text style={styles.confirmButtonText}>İşleniyor...</Text>
            </View>
          ) : (
            <Text style={styles.confirmButtonText}>
              {bookingPaymentMethod === "online"
                ? "Ödemeye Geç"
                : "Randevuyu Onayla"}
            </Text>
          )}
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
    paddingTop: Platform.OS === "android" ? 20 : 0,
  },
  header: {
    paddingHorizontal: 20,
    paddingVertical: 20,
    marginBottom: 4,
  },
  backLink: {
    color: Colors.textMuted,
    fontSize: 15,
    fontWeight: "600",
  },
  content: {
    flex: 1,
    paddingHorizontal: 20,
  },
  sectionTitle: {
    color: Colors.text,
    fontSize: 19,
    fontWeight: "800",
    marginTop: 25,
    marginBottom: 15,
  },
  title: {
    color: Colors.text,
    fontSize: 27,
    fontWeight: "800",
    letterSpacing: 0.4,
    marginTop: 8,
  },
  subtitle: {
    fontSize: 16,
    color: Colors.textMuted,
    marginTop: 5,
  },
  mutedText: {
    color: Colors.textMuted,
  },
  rowLabel: {
    color: Colors.textMuted,
  },
  serviceName: {
    color: Colors.text,
  },
  servicePrice: {
    color: Colors.text,
    fontWeight: "700",
  },
  divider: {
    height: 1,
    backgroundColor: Colors.border,
    marginVertical: 10,
  },
  totalLabel: {
    color: Colors.textMuted,
    fontSize: 16,
  },
  totalValue: {
    color: Colors.primary,
    fontSize: 20,
    fontWeight: "800",
  },

  // --- Ödeme Yöntemi Kartları ---
  paymentContainer: {
    gap: 12,
  },
  paymentCard: {
    backgroundColor: Colors.surface,
    borderRadius: 14,
    padding: 16,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  selectedPaymentCard: {
    borderColor: Colors.primary,
    backgroundColor: Colors.surfaceElevated,
  },
  paymentHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  paymentTitle: {
    color: Colors.text,
    fontSize: 15,
    fontWeight: "700",
  },
  paymentDesc: {
    color: Colors.textMuted,
    fontSize: 13,
    marginTop: 8,
    lineHeight: 18,
  },
  radioCircle: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: Colors.border,
  },
  radioSelected: {
    borderColor: Colors.primary,
    backgroundColor: Colors.primary,
  },

  // Alt Buton Stilleri
  footer: {
    padding: 20,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
  },
  footerPriceContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 14,
  },
  footerTotalLabel: {
    color: Colors.textMuted,
    fontSize: 14,
    fontWeight: "600",
  },
  footerTotalPrice: {
    color: Colors.text,
    fontSize: 22,
    fontWeight: "800",
  },
  loadingRow: {
    flexDirection: "row",
    alignItems: "center",
  },

  //Özet Ekranı Kart Stilleri
  summaryCard: {
    backgroundColor: Colors.surface,
    padding: 18,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  summaryTitle: {
    color: Colors.text,
    fontSize: 18,
    fontWeight: "800",
    marginBottom: 5,
  },
  summaryValue: {
    color: Colors.text,
    fontSize: 16,
    fontWeight: "700",
  },
  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  confirmButton: {
    backgroundColor: Colors.primary,
    padding: 18,
    borderRadius: 12,
    alignItems: "center",
    shadowColor: Colors.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  confirmButtonDisabled: {
    opacity: 0.7,
    shadowOpacity: 0,
    elevation: 0,
  },
  confirmButtonText: {
    color: Colors.background,
    fontSize: 18,
    fontWeight: "800",
  },
});
