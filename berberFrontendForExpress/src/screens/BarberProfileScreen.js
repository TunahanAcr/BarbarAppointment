import React from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  SafeAreaView,
  Platform,
  Linking,
  Alert,
  Image,
  ScrollView,
} from "react-native";
import { Colors } from "../constants/colors";
import useAppointmentStore from "../store/useAppointmentStore";
import { useSafeAreaInsets } from "react-native-safe-area-context";

export default function BarberProfileScreen({ navigation }) {
  const insets = useSafeAreaInsets();
  console.log("İnsets:", insets);
  const barber = useAppointmentStore((state) => state.barber);
  const setStoreBarber = useAppointmentStore((state) => state.setBarber);

  // MongoDB sırasına göre (long lat) koordinatları aldık storedan
  const longitude = barber.location?.coordinates[0];
  const latitude = barber.location?.coordinates[1];

  const openTime = barber.workingHours?.open || "05:00";
  const closeTime = barber.workingHours?.close || "17:00";

  // Harita uygulamasını açmak için fonksiyon
  const openDirections = () => {
    if (!longitude || !latitude) {
      Alert.alert("Berberin konumu mevcut değil.");
      return;
    }

    // Platforma göre URL oluşturma
    const scheme = Platform.select({
      ios: "maps://0,0?q=",
      android: "geo:0,0?q=",
    });
    const latLng = `${latitude},${longitude}`;
    const label = barber.name || "Berber";

    // Harita uygulamasını açmak için URL oluşturma
    const url = Platform.select({
      ios: `http://maps.apple.com/?daddr=${latLng}&q=${label}`,
      android: `http://www.google.com/maps/dir/?api=1&destination=${latLng}`,
    });

    // Harita uygulamasını açma
    Linking.openURL(url).catch((err) => console.error("Hata oluştu:", err));
  };

  const isShopOpen = (openTime, closeTime) => {
    const now = new Date();
    const currentTime = now.getHours() * 60 + now.getMinutes(); // Şu anki zamanı dakika cinsinden al

    const [openHour, openMinute] = openTime.split(":").map(Number);
    const openTimeInMinutes = openHour * 60 + openMinute;

    const [closeHour, closeMinute] = closeTime.split(":").map(Number);
    const closeTimeInMinutes = closeHour * 60 + closeMinute;

    return (
      currentTime >= openTimeInMinutes && currentTime <= closeTimeInMinutes
    );
  };

  const isOpen = isShopOpen(openTime, closeTime);

  const startBooking = () => {
    setStoreBarber(barber);
    navigation.navigate("Detail");
  };
  return (
    <SafeAreaView style={styles.container}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {/* Üst Kısım: Berber Bilgileri */}
        <View style={styles.header}>
          <View style={styles.imagePlaceholder}>
            <Image source={{ uri: barber.image }} style={styles.image} />
          </View>
          <Text style={styles.title}>{barber.name}</Text>
          <Text style={styles.subtitle}>Erkek Kuaförü & Bakım Salonu</Text>
        </View>

        <View style={styles.infoContainer}>
          <Text style={styles.infoTitle}>Çalışma Saatleri</Text>

          <View
            style={{ flexDirection: "row", alignItems: "center", marginTop: 5 }}
          >
            {/* Açık/Kapalı Rozeti */}
            <View
              style={{
                backgroundColor: isOpen ? "#e8f8f5" : "#fdedec",
                paddingHorizontal: 10,
                paddingVertical: 5,
                borderRadius: 15,
                marginRight: 10,
              }}
            >
              <Text
                style={{
                  color: isOpen ? "#27ae60" : "#e74c3c",
                  fontWeight: "bold",
                  fontSize: 14,
                }}
              >
                {isOpen ? "🟢 Şu an Açık" : "🔴 Şu an Kapalı"}
              </Text>
            </View>

            {/* Saat Aralığı */}
            <Text style={styles.infoText}>
              {openTime} - {closeTime}
            </Text>
          </View>
        </View>

        <View style={styles.infoContainer}>
          <Text style={styles.infoTitle}>Adres</Text>
          <Text style={styles.infoText}>
            {barber.address?.fullAddress}, {barber.address?.district} /{" "}
            {barber.address?.city}
          </Text>
        </View>

        {/* Orta Kısım: Aksiyon Butonları */}
        <View style={styles.actionContainer}>
          {/* Yol Tarifi Butonu */}
          <TouchableOpacity
            style={styles.mapButton}
            onPress={openDirections}
            activeOpacity={0.8}
          >
            <Text style={styles.mapButtonText}>📍 Yol Tarifi Al</Text>
          </TouchableOpacity>
        </View>

        {/* İleride buraya hizmetler, çalışma saatleri veya yorumlar eklenebilir */}
        <View style={styles.infoContainer}>
          <Text style={styles.infoTitle}>Hakkında</Text>
          <Text style={styles.infoText}>
            Bursa'nın en iyi erkek kuaförlerinden biri. Saç, sakal ve cilt
            bakımı hizmetleri sunulmaktadır.
          </Text>
        </View>
      </ScrollView>

      {/* Alt Kısım: Randevu Al Butonu (Ana Eylem) */}
      <View
        style={[styles.footer, { paddingBottom: Math.max(insets.bottom, 20) }]}
      >
        <TouchableOpacity
          style={styles.bookButton} // Eğer berber kapalıysa buton biraz soluklaşsın
          onPress={startBooking}
          activeOpacity={0.85}
        >
          <Text style={styles.bookButtonText}>Randevu Al</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  scrollContent: {
    paddingBottom: 110, // sabit alt buton içeriği örtmesin diye
  },
  header: {
    alignItems: "center",
    padding: 20,
    backgroundColor: Colors.surface,
    borderBottomWidth: 1,
    borderColor: Colors.border,
  },
  image: {
    width: "100%",
    height: "100%",
    borderRadius: 14,
    resizeMode: "cover",
  },
  imagePlaceholder: {
    width: "100%",
    height: 200,
    backgroundColor: Colors.surfaceElevated,
    borderRadius: 14,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 16,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: Colors.border,
  },
  placeholderText: { fontSize: 18, color: Colors.textMuted },
  title: { fontSize: 23, fontWeight: "800", color: Colors.text },
  subtitle: { fontSize: 14, color: Colors.textMuted, marginTop: 5 },
  actionContainer: {
    padding: 20,
    flexDirection: "row",
    justifyContent: "center",
  },
  mapButton: {
    backgroundColor: Colors.primaryMuted,
    borderWidth: 1,
    borderColor: Colors.primary,
    paddingVertical: 12,
    paddingHorizontal: 25,
    borderRadius: 25,
    flexDirection: "row",
    alignItems: "center",
  },
  mapButtonText: { color: Colors.primary, fontSize: 16, fontWeight: "700" },
  infoContainer: {
    padding: 20,
    backgroundColor: Colors.surface,
    marginTop: 10,
    marginHorizontal: 16,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  infoTitle: {
    fontSize: 17,
    fontWeight: "800",
    marginBottom: 10,
    color: Colors.text,
  },
  infoText: { fontSize: 14, color: Colors.textMuted, lineHeight: 22 },
  footer: {
    position: "absolute",
    bottom: 0,
    width: "100%",
    padding: 20,
    backgroundColor: Colors.surface,
    borderTopWidth: 1,
    borderColor: Colors.border,
  },
  bookButton: {
    backgroundColor: Colors.primary,
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: "center",
    shadowColor: Colors.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  bookButtonText: { color: Colors.background, fontSize: 18, fontWeight: "800" },
});
