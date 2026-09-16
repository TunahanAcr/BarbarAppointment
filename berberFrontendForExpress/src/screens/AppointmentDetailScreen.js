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
import { STATUS_META } from "../utils/statusMeta";

const PAYMENT_METHOD_LABELS = {
  CASH: "Nakit",
  CREDIT_CARD: "Kredi Kartı",
};

const formatDateTime = (isoString) => {
  if (!isoString) return null;
  const d = new Date(isoString);
  return d.toLocaleString("tr-TR", {
    day: "numeric",
    month: "long",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
};

export default function AppointmentDetailScreen() {
  const route = useRoute();
  const navigation = useNavigation();
  const { appointmentId } = route.params;

  console.log("Önceki sayfadan gelen id:", appointmentId);

  const {
    appointment,
    appointmentDetails,
    isLoading,
    handleCancel,
    handleCancelWithRefundMutation,
  } = useAppointmentDetail(appointmentId);

  console.log("appointment bilgileri:", appointment);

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
        <Text style={styles.notFoundText}>Randevu bulunamadı</Text>
      </View>
    );
  }

  const status = STATUS_META[appointment.status] ?? STATUS_META.pending;
  const checkout = appointment.checkoutDetails;

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Text style={styles.backLink}>← Geri</Text>
        </TouchableOpacity>
        <Text style={styles.title}>Randevu Detayı</Text>
        <View style={[styles.statusPill, { backgroundColor: status.bg }]}>
          <View style={[styles.statusDot, { backgroundColor: status.color }]} />
          <Text style={[styles.statusText, { color: status.color }]}>
            {status.label}
          </Text>
        </View>
      </View>

      <ScrollView
        style={styles.content}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 30 }}
      >
        {/* Berber Bilgileri */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>İşletme</Text>
          <View style={styles.card}>
            <Text style={styles.barberName}>{appointment.barberName}</Text>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Berber</Text>
          <View style={styles.card}>
            <Text style={styles.barberName}>{appointment.staffName}</Text>
          </View>
        </View>

        {/* Müşteri Bilgileri */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Müşteri</Text>
          <View style={styles.card}>
            <Text style={styles.barberName}>{appointment.userName}</Text>
          </View>
        </View>

        {/* Randevu Bilgileri */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Randevu Bilgileri</Text>
          <View style={styles.card}>
            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>Tarih:</Text>
              <Text style={styles.infoValue}>
                {appointment.date} · {appointment.fullDate}
              </Text>
            </View>
            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>Saat:</Text>
              <Text style={styles.infoValue}>{appointment.time}</Text>
            </View>
            {appointment.createdAt && (
              <View style={styles.infoRow}>
                <Text style={styles.infoLabel}>Oluşturulma:</Text>
                <Text style={styles.infoValue}>
                  {formatDateTime(appointment.createdAt)}
                </Text>
              </View>
            )}
          </View>
        </View>

        {/* Hizmetler */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Hizmetler</Text>
          <View style={styles.card}>
            {appointment.services?.map((service, index) => (
              <View key={service._id ?? index} style={styles.serviceRow}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.serviceName}>{service.name}</Text>
                  {service.duration && (
                    <Text style={styles.serviceDuration}>
                      {service.duration}
                    </Text>
                  )}
                </View>
                <Text style={styles.servicePrice}>{service.price} TL</Text>
              </View>
            ))}
            <View style={styles.totalRow}>
              <Text style={styles.totalLabel}>Randevu Tutarı</Text>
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

            {appointment.status === "cancelled" &&
              appointment.refundStatus !== "none" && (
                <View style={[styles.infoRow, { marginBottom: 0 }]}>
                  <Text style={[styles.infoLabel, { color: Colors.error }]}>
                    İade Durumu:
                  </Text>
                  <Text style={[styles.infoValue, { color: Colors.error }]}>
                    {appointment.refundStatus === "full"
                      ? "Tam İade Edildi"
                      : appointment.refundStatus === "partial"
                        ? "Kısmi İade Edildi"
                        : "İade Bekleniyor"}
                  </Text>
                </View>
              )}
          </View>
        </View>

        {/* Adisyon / Checkout Detayları — sadece tamamlanmış randevularda var */}
        {checkout && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Adisyon Özeti</Text>
            <View style={styles.card}>
              <View style={styles.infoRow}>
                <Text style={styles.infoLabel}>Randevu Tutarı:</Text>
                <Text style={styles.infoValue}>
                  {checkout.originalTotal} TL
                </Text>
              </View>

              {checkout.extras?.length > 0 && (
                <View style={{ marginTop: 6, marginBottom: 6 }}>
                  {checkout.extras.map((extra, index) => (
                    <View key={index} style={styles.serviceRow}>
                      <Text style={styles.serviceName}>+ {extra.name}</Text>
                      <Text style={styles.servicePrice}>{extra.price} TL</Text>
                    </View>
                  ))}
                </View>
              )}

              <View style={styles.infoRow}>
                <Text style={styles.infoLabel}>Ödeme Yöntemi:</Text>
                <Text style={styles.infoValue}>
                  {PAYMENT_METHOD_LABELS[checkout.paymentMethod] ??
                    checkout.paymentMethod}
                </Text>
              </View>

              {checkout.completedAt && (
                <View style={styles.infoRow}>
                  <Text style={styles.infoLabel}>Kapanış:</Text>
                  <Text style={styles.infoValue}>
                    {formatDateTime(checkout.completedAt)}
                  </Text>
                </View>
              )}

              <View style={styles.totalRow}>
                <Text style={styles.totalLabel}>Genel Toplam</Text>
                <Text style={styles.totalPrice}>{checkout.finalTotal} TL</Text>
              </View>
            </View>
          </View>
        )}

        {/* İptal Butonu */}
        {appointment.status === "approved" ||
          (appointment.status === "pending" && (
            <TouchableOpacity
              style={styles.cancelButton}
              activeOpacity={0.85}
              onPress={() => {
                appointment.bookingPaymentMethod === "online"
                  ? handleCancelWithRefundMutation(appointmentId)
                  : handleCancel(appointmentId);
              }}
            >
              <Text style={styles.cancelButtonText}>
                {appointment.bookingPaymentMethod === "online"
                  ? "Randevuyu İptal Et ve Para İadesi Al"
                  : "Randevuyu İptal Et"}
              </Text>
            </TouchableOpacity>
          ))}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  backLink: {
    fontSize: 15,
    color: Colors.textMuted,
    fontWeight: "600",
    marginRight: 14,
  },
  title: {
    fontSize: 18,
    fontWeight: "800",
    color: Colors.text,
    flex: 1,
  },
  statusPill: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 20,
  },
  statusDot: {
    width: 5,
    height: 5,
    borderRadius: 3,
    marginRight: 5,
  },
  statusText: {
    fontSize: 11,
    fontWeight: "700",
  },
  content: {
    flex: 1,
    padding: 16,
  },
  section: {
    marginBottom: 22,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: "700",
    marginBottom: 10,
    color: Colors.textFaint,
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  card: {
    backgroundColor: Colors.surface,
    borderRadius: 14,
    padding: 16,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  barberName: {
    fontSize: 17,
    fontWeight: "800",
    color: Colors.text,
  },
  infoRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 10,
  },
  infoLabel: {
    fontSize: 14,
    color: Colors.textMuted,
  },
  infoValue: {
    fontSize: 14,
    fontWeight: "700",
    color: Colors.text,
  },
  serviceRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 10,
  },
  serviceName: {
    fontSize: 14,
    color: Colors.text,
  },
  serviceDuration: {
    fontSize: 12,
    color: Colors.textFaint,
    marginTop: 2,
  },
  servicePrice: {
    fontSize: 14,
    fontWeight: "700",
    color: Colors.text,
  },
  totalRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    borderTopWidth: 1,
    borderTopColor: Colors.border,
    paddingTop: 12,
    marginTop: 4,
  },
  totalLabel: {
    fontSize: 16,
    fontWeight: "800",
    color: Colors.text,
  },
  totalPrice: {
    fontSize: 16,
    fontWeight: "800",
    color: Colors.primary,
  },
  cancelButton: {
    backgroundColor: Colors.errorMuted,
    borderWidth: 1,
    borderColor: Colors.error,
    padding: 16,
    borderRadius: 12,
    alignItems: "center",
    marginTop: 8,
  },
  cancelButtonText: {
    color: Colors.error,
    fontSize: 16,
    fontWeight: "800",
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: Colors.background,
  },
  notFoundText: {
    color: Colors.textMuted,
    fontSize: 15,
  },
});
