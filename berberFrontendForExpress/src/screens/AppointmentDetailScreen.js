// screens/AppointmentDetailScreen.js
import React from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  Alert,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRoute, useNavigation } from "@react-navigation/native";
import { Colors } from "../constants/colors";
import { useAppointmentDetail } from "../hooks/useAppointmentDetail";

export default function AppointmentDetailScreen() {
  const route = useRoute();
  const navigation = useNavigation();
  const { appointmentId } = route.params;

  const {
    appointment,
    appointmentDetails,
    isLoading,
    cancelMutation,
    cancelWithRefundMutation,
  } = useAppointmentDetail(appointmentId);

  if (isLoading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={Colors.primary} />
      </View>
    );
  }

  if (!appointment) {
    return (
      <View style={styles.loadingContainer}>
        <Text>Randevu bulunamadı</Text>
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Text style={styles.backLink}>← Geri</Text>
        </TouchableOpacity>
        <Text style={styles.title}>Randevu Detayı</Text>
      </View>

      <ScrollView style={styles.content}>
        {/* Berber Bilgileri */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Berber</Text>
          <View style={styles.card}>
            <Text style={styles.barberName}>{appointment.barberName}</Text>
          </View>
        </View>

        {/* Randevu Bilgileri */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Randevu Bilgileri</Text>
          <View style={styles.card}>
            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>Tarih:</Text>
              <Text style={styles.infoValue}>{appointment.fullDate}</Text>
            </View>
            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>Saat:</Text>
              <Text style={styles.infoValue}>{appointment.time}</Text>
            </View>
            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>Durum:</Text>
              <Text style={styles.infoValue}>{appointment.status}</Text>
            </View>
          </View>
        </View>

        {/* Hizmetler */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Hizmetler</Text>
          <View style={styles.card}>
            {appointment.services?.map((service, index) => (
              <View key={index} style={styles.serviceRow}>
                <Text style={styles.serviceName}>{service.name}</Text>
                <Text style={styles.servicePrice}>{service.price} TL</Text>
              </View>
            ))}
            <View style={styles.totalRow}>
              <Text style={styles.totalLabel}>Toplam</Text>
              <Text style={styles.totalPrice}>{appointment.totalPrice} TL</Text>
            </View>
          </View>
        </View>

        {/* Ödeme Bilgileri */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Ödeme Bilgileri</Text>
          <View style={styles.card}>
            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>Ödeme Yöntemi:</Text>
              <Text style={styles.infoValue}>
                {appointment.bookingPaymentMethod === "online"
                  ? "Online Ödeme"
                  : "Salonda Ödeme"}
              </Text>
            </View>
            {appointment.bookingPaymentMethod === "online" && (
              <View style={styles.infoRow}>
                <Text style={styles.infoLabel}>Online Ödenen:</Text>
                <Text style={styles.infoValue}>
                  {appointment.onlinePaidAmount} TL
                </Text>
              </View>
            )}
          </View>
        </View>

        {/* İptal Butonu */}
        {appointment.status === "approved" && (
          <TouchableOpacity
            style={styles.cancelButton}
            onPress={() => {
              appointment.bookingPaymentMethod === "online"
                ? cancelWithRefundMutation.mutate(appointmentId)
                : cancelMutation.mutate(appointmentId);
            }}
          >
            <Text style={styles.cancelButtonText}>
              {appointment.bookingPaymentMethod === "online"
                ? "Randevuyu İptal Et ve Para İadesi Al"
                : "Randevuyu İptal Et"}
            </Text>
          </TouchableOpacity>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fff",
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: "#eee",
  },
  backLink: {
    fontSize: 16,
    color: Colors.primary,
    marginRight: 16,
  },
  title: {
    fontSize: 20,
    fontWeight: "bold",
  },
  content: {
    flex: 1,
    padding: 16,
  },
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: "600",
    marginBottom: 8,
    color: Colors.textSecondary,
  },
  card: {
    backgroundColor: "#f8f9fa",
    borderRadius: 12,
    padding: 16,
  },
  barberName: {
    fontSize: 18,
    fontWeight: "bold",
    color: Colors.text,
  },
  infoRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 8,
  },
  infoLabel: {
    fontSize: 14,
    color: Colors.textSecondary,
  },
  infoValue: {
    fontSize: 14,
    fontWeight: "500",
    color: Colors.text,
  },
  serviceRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 8,
  },
  serviceName: {
    fontSize: 14,
    color: Colors.text,
  },
  servicePrice: {
    fontSize: 14,
    fontWeight: "500",
    color: Colors.text,
  },
  totalRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    borderTopWidth: 1,
    borderTopColor: "#dee2e6",
    paddingTop: 12,
    marginTop: 4,
  },
  totalLabel: {
    fontSize: 16,
    fontWeight: "bold",
    color: Colors.text,
  },
  totalPrice: {
    fontSize: 16,
    fontWeight: "bold",
    color: Colors.primary,
  },
  cancelButton: {
    backgroundColor: Colors.error,
    padding: 16,
    borderRadius: 12,
    alignItems: "center",
    marginTop: 8,
  },
  cancelButtonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "600",
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
});
