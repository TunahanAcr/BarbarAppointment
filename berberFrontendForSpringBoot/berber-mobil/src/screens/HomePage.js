import { StatusBar } from "expo-status-bar";
import {
  FlatList,
  StyleSheet,
  Text,
  View,
  TouchableOpacity,
  RefreshControl,
  Dimensions,
} from "react-native";
import { useState } from "react";
import { SafeAreaView } from "react-native-safe-area-context";

import { Colors } from "../constants/colors";
import { useAppointments } from "../hooks/useAppointments";
import LoadingIndicator from "../utils/LoadingScreen";
import AppointmentCard from "../utils/AppointmentCard";

const { width } = Dimensions.get("window");

const getInitials = (name = "") =>
  name
    .trim()
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("");

export default function App({ navigation }) {
  const today = new Date().toISOString().split("T")[0];
  const {
    appointments,
    netDailyRevenue,
    pendingDailyRevenue,
    refetch,
    handleAccept,
    handleCancel,
    invalidateDashboard,
    isLoading,
    isFetching,
  } = useAppointments(today);

  if (isLoading) {
    return <LoadingIndicator />;
  }

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar style="light" />

      {/* Üst Kısım: Karşılama ve Özet */}
      <View style={styles.headerSection}>
        <Text style={styles.welcomeText}>İyi çalışmalar,</Text>
        <Text style={styles.userNameText}>Usta</Text>
      </View>

      {/* Günlük Gelir Kartları (Winner Stats) */}
      <View style={styles.statsContainer}>
        <View style={styles.statCard}>
          <Text style={styles.statLabel}>Net Gelir</Text>
          <Text style={styles.statValue}>{netDailyRevenue} ₺</Text>
        </View>
        <View style={[styles.statCard, { borderColor: Colors.accent }]}>
          <Text style={styles.statLabel}>Bekleyen</Text>
          <Text style={[styles.statValue, { color: Colors.accent }]}>
            {pendingDailyRevenue} ₺
          </Text>
        </View>
      </View>

      <Text style={styles.sectionLabel}>Bugünkü Randevular</Text>

      <FlatList
        data={appointments}
        keyExtractor={(item) => item.id.toString()}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ flexGrow: 1, paddingBottom: 20 }}
        refreshControl={
          <RefreshControl
            // isFetching her ağ isteğinde true olur isLoading sadece ilk açlışıta cache boşken
            // Bu yüzden sadece en başta büyük yükleniyor onun dışında bu ufak pullrefresh butonu
            refreshing={isFetching && !isLoading}
            onRefresh={() => refetch()}
            tintColor={Colors.primary} // iOS spinner rengi
            colors={[Colors.primary]} // Android spinner rengi
          />
        }
        ListEmptyComponent={() => (
          <View style={styles.emptyContainer}>
            <View style={styles.emptyIconCircle}>
              <Text style={styles.emptyIcon}>📅</Text>
            </View>
            <Text style={styles.emptyText}>
              Bugün için henüz bir randevu bulunmamaktadır.
            </Text>
          </View>
        )}
        renderItem={({ item }) => (
          <AppointmentCard
            item={item}
            onCancel={handleCancel}
            onAccept={handleAccept}
            onCheckout={(id) =>
              navigation.navigate("Checkout", { appointmentId: id })
            }
          />
        )}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  // 🌌 Ana Ekran: Derinlik ve Odaklanma
  container: {
    flex: 1,
    backgroundColor: Colors.background,
    paddingHorizontal: 20,
  },

  // 📈 Başlık ve Özet Alanı
  headerSection: {
    marginBottom: 26,
    marginTop: 6, // SafeAreaView'in verdiği boşluğa küçük bir nefes payı, eskisi gibi ayrı bir "10" değil
  },
  welcomeText: {
    fontSize: 15,
    color: Colors.textMuted,
    fontWeight: "500",
  },
  userNameText: {
    fontSize: 28,
    fontWeight: "800",
    color: Colors.text,
    marginTop: 4,
  },

  // 💳 Özet Kartları (Gelir/Randevu Sayısı)
  statsContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 26,
  },
  statCard: {
    backgroundColor: Colors.surface,
    width: width / 2 - 30,
    padding: 18,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: Colors.border,
    shadowColor: Colors.shadow,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 6,
    elevation: 8,
  },
  statLabel: {
    color: Colors.textMuted,
    fontSize: 12,
    fontWeight: "600",
    textTransform: "uppercase",
    letterSpacing: 0.4,
  },
  statValue: {
    color: Colors.primary,
    fontSize: 21,
    fontWeight: "800",
    marginTop: 8,
  },

  sectionLabel: {
    color: Colors.textFaint,
    fontSize: 12,
    fontWeight: "700",
    textTransform: "uppercase",
    letterSpacing: 0.6,
    marginBottom: 14,
  },

  emptyContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    marginTop: 50,
  },
  emptyIconCircle: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: Colors.surface,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 14,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  emptyIcon: {
    fontSize: 24,
  },
  emptyText: {
    color: Colors.textMuted,
    textAlign: "center",
    fontSize: 15,
    paddingHorizontal: 40,
  },

  // 🚪 Çıkış ve Yan Butonlar
  secondaryButton: {
    marginTop: 20,
    alignItems: "center",
    padding: 15,
  },
  secondaryButtonText: {
    color: Colors.textMuted,
    fontSize: 14,
    textDecorationLine: "underline",
  },
});
