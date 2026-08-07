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
} from "react-native";
import { Colors } from "../constants/colors";
import useAppointmentStore from "../store/useAppointmentStore";

export default function BarberProfileScreen({ navigation }) {
  const barber = useAppointmentStore((state) => state.barber);
  const setStoreBarber = useAppointmentStore((state) => state.setBarber);

  // MongoDB sırasına göre (long lat) koordinatları aldık storedan
  const longitude = barber.location?.coordinates[0];
  const latitude = barber.location?.coordinates[1];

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

  const startBooking = () => {
    setStoreBarber(barber);
    navigation.navigate("Detail");
  };
  return (
    <SafeAreaView style={styles.container}>
      {/* Üst Kısım: Berber Bilgileri */}
      <View style={styles.header}>
        <View style={styles.imagePlaceholder}>
          <Image source={{ uri: barber.image }} style={styles.image} />
        </View>
        <Text style={styles.title}>{barber.shopName}</Text>
        <Text style={styles.subtitle}>Erkek Kuaförü & Bakım Salonu</Text>
      </View>

      {/* Orta Kısım: Aksiyon Butonları */}
      <View style={styles.actionContainer}>
        {/* Yol Tarifi Butonu */}
        <TouchableOpacity style={styles.mapButton} onPress={openDirections}>
          <Text style={styles.mapButtonText}>📍 Yol Tarifi Al</Text>
        </TouchableOpacity>
      </View>

      {/* İleride buraya hizmetler, çalışma saatleri veya yorumlar eklenebilir */}
      <View style={styles.infoContainer}>
        <Text style={styles.infoTitle}>Hakkında</Text>
        <Text style={styles.infoText}>
          Bursa'nın en iyi erkek kuaförlerinden biri. Saç, sakal ve cilt bakımı
          hizmetleri sunulmaktadır.
        </Text>
      </View>

      {/* Alt Kısım: Randevu Al Butonu (Ana Eylem) */}
      <View style={styles.footer}>
        <TouchableOpacity style={styles.bookButton} onPress={startBooking}>
          <Text style={styles.bookButtonText}>Randevu Al</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#f9f9f9" },
  header: {
    alignItems: "center",
    padding: 20,
    backgroundColor: "#fff",
    borderBottomWidth: 1,
    borderColor: "#eee",
  },
  image: {
    width: 92,
    height: 68,
    borderRadius: 10,
    resizeMode: "cover",
  },
  imagePlaceholder: {
    width: "100%",
    height: 200,
    backgroundColor: "#e1e4e8",
    borderRadius: 10,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 15,
  },
  placeholderText: { fontSize: 18, color: "#6a737d" },
  title: { fontSize: 24, fontWeight: "bold", color: "#333" },
  subtitle: { fontSize: 14, color: "#666", marginTop: 5 },
  actionContainer: {
    padding: 20,
    flexDirection: "row",
    justifyContent: "center",
  },
  mapButton: {
    backgroundColor: "#e7f0fd",
    paddingVertical: 12,
    paddingHorizontal: 25,
    borderRadius: 25,
    flexDirection: "row",
    alignItems: "center",
  },
  mapButtonText: { color: "#1a73e8", fontSize: 16, fontWeight: "600" },
  infoContainer: { padding: 20, backgroundColor: "#fff", marginTop: 10 },
  infoTitle: { fontSize: 18, fontWeight: "bold", marginBottom: 10 },
  infoText: { fontSize: 14, color: "#555", lineHeight: 22 },
  footer: {
    position: "absolute",
    bottom: 0,
    width: "100%",
    padding: 20,
    backgroundColor: "#fff",
    borderTopWidth: 1,
    borderColor: "#eee",
  },
  bookButton: {
    backgroundColor: "#2ecc71",
    paddingVertical: 15,
    borderRadius: 10,
    alignItems: "center",
  },
  bookButtonText: { color: "#fff", fontSize: 18, fontWeight: "bold" },
});
