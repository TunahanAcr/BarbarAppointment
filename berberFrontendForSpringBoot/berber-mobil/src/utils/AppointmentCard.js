import { View, Text, TouchableOpacity, StyleSheet } from "react-native";
import { Colors } from "../constants/colors";
import { STATUS_META } from "./statusMeta";

const getInitials = (name = "") =>
  name
    .trim()
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("");

/**
 * Tek bir randevu kartı. Duruma göre (pending/approved) farklı aksiyon
 * butonları gösterir. Kartın tamamına tıklama yok, sadece butonlar aktif.
 *
 * Props:
 * - item: randevu objesi (userName, status, time, totalPrice, checkoutDetails, id)
 * - onCancel(id): pending randevuyu iptal et
 * - onAccept(id): pending randevuyu onayla
 * - onCheckout(id): approved randevu için adisyon ekranına git
 */
export default function AppointmentCard({
  item,
  onCancel,
  onAccept,
  onCheckout,
}) {
  const status = STATUS_META[item.status] ?? STATUS_META.pending;

  const displayPrice =
    item.status === "completed" && item.checkoutDetails?.finalTotal
      ? item.checkoutDetails.finalTotal
      : item.totalPrice;

  return (
    <View style={[styles.appointmentCard, { borderLeftColor: status.color }]}>
      <View style={styles.avatar}>
        <Text style={styles.avatarText}>{getInitials(item.userName)}</Text>
      </View>

      <View style={styles.customerInfo}>
        <Text style={styles.customerName} numberOfLines={1}>
          {item.userName}
        </Text>
        <View style={[styles.statusPill, { backgroundColor: status.bg }]}>
          <View style={[styles.statusDot, { backgroundColor: status.color }]} />
          <Text style={[styles.statusText, { color: status.color }]}>
            {status.label}
          </Text>
        </View>
      </View>

      <View style={styles.timeBlock}>
        <Text style={styles.timeText}>{item.time}</Text>
        <Text style={styles.priceText}>{displayPrice} ₺</Text>
      </View>

      {/* 1. DURUM: BEKLEYEN RANDEVULAR İÇİN (İPTAL VE ONAYLA) */}
      {item.status === "pending" && (
        <View style={styles.actionButtons}>
          <TouchableOpacity
            activeOpacity={0.7}
            style={styles.cancelButton}
            onPress={() => onCancel?.(item.id)}
          >
            <Text style={styles.cancelIcon}>✕</Text>
          </TouchableOpacity>

          <TouchableOpacity
            activeOpacity={0.85}
            style={styles.confirmButton}
            onPress={() => onAccept?.(item.id)}
          >
            <Text style={styles.buttonText}>Onayla</Text>
          </TouchableOpacity>
        </View>
      )}

      {/* 2. DURUM: ONAYLANMIŞ RANDEVULAR İÇİN (ADİSYON AÇ) */}
      {item.status === "approved" && (
        <View style={styles.actionButtons}>
          <TouchableOpacity
            activeOpacity={0.85}
            style={styles.checkoutButton}
            onPress={() => onCheckout?.(item.id)}
          >
            <Text style={styles.buttonText}>🧾 Adisyon Aç</Text>
          </TouchableOpacity>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  appointmentCard: {
    backgroundColor: Colors.surface,
    padding: 14,
    borderRadius: 18,
    marginBottom: 12,
    flexDirection: "row",
    alignItems: "center",
    borderLeftWidth: 4,
    elevation: 3,
    shadowColor: Colors.shadow,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.14,
    shadowRadius: 6,
  },
  avatar: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: Colors.surfaceElevated,
    justifyContent: "center",
    alignItems: "center",
    marginRight: 12,
  },
  avatarText: {
    color: Colors.primary,
    fontWeight: "800",
    fontSize: 14,
  },
  customerInfo: {
    flex: 1,
  },
  customerName: {
    color: Colors.text,
    fontSize: 15,
    fontWeight: "700",
    marginBottom: 6,
  },
  statusPill: {
    flexDirection: "row",
    alignItems: "center",
    alignSelf: "flex-start",
    paddingHorizontal: 8,
    paddingVertical: 3,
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
  timeBlock: {
    alignItems: "flex-end",
    marginLeft: 8,
  },
  timeText: {
    color: Colors.text,
    fontWeight: "800",
    fontSize: 15,
  },
  priceText: {
    color: Colors.textMuted,
    fontSize: 12,
    marginTop: 4,
    fontWeight: "600",
  },
  actionButtons: {
    flexDirection: "row",
    marginLeft: 10,
    gap: 6,
  },
  confirmButton: {
    backgroundColor: Colors.primary,
    paddingVertical: 9,
    paddingHorizontal: 13,
    borderRadius: 10,
    justifyContent: "center",
  },
  checkoutButton: {
    flex: 1,
    backgroundColor: Colors.info,
    paddingVertical: 9,
    paddingHorizontal: 13,
    borderRadius: 10,
    justifyContent: "center",
    alignItems: "center",
  },
  cancelButton: {
    backgroundColor: Colors.errorMuted,
    width: 34,
    height: 34,
    borderRadius: 10,
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 1,
    borderColor: Colors.error,
  },
  buttonText: {
    color: Colors.background,
    fontWeight: "800",
    fontSize: 12,
  },
  cancelIcon: {
    color: Colors.error,
    fontWeight: "800",
    fontSize: 13,
  },
});
