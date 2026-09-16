import { View, Text, TouchableOpacity, StyleSheet } from "react-native";
import { Colors } from "../constants/colors";

const STATUS_META = {
  approved: {
    label: "Onaylandı",
    color: Colors.primary,
    bg: Colors.primaryMuted,
  },
  cancelled: {
    label: "İptal Edildi",
    color: Colors.error,
    bg: Colors.errorMuted,
  },
  pending: {
    label: "Onay Bekliyor",
    color: Colors.accent,
    bg: Colors.accentMuted,
  },
  completed: {
    label: "Tamamlandı",
    color: Colors.success,
    bg: "rgba(91, 140, 90, 0.14)",
  },
};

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
 * - onCancelAndRefund(id): approved randevuyu iptal edip iade başlat
 * - onCheckout(id): approved randevu için adisyon ekranına git
 */
export default function AppointmentCard({
  item,
  onCancel,
  onAccept,
  onCancelAndRefund,
  onCheckout,
}) {
  const status = STATUS_META[item.status] ?? STATUS_META.pending;

  const displayPrice =
    item.status === "completed" && item.checkoutDetails?.finalTotal
      ? item.checkoutDetails.finalTotal
      : item.totalPrice;
  return (
    <View style={[styles.appointmentCard, { borderLeftColor: status.color }]}>
      <View style={styles.topRow}>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>{getInitials(item.userName)}</Text>
        </View>

        <View style={styles.customerInfo}>
          <Text style={styles.customerName} numberOfLines={1}>
            {item.userName}
          </Text>

          {/* YENİ EKLENEN: USTA BİLGİSİ */}
          {item.staffName && (
            <Text style={styles.staffNameText} numberOfLines={1}>
              ✂️ {item.staffName}
            </Text>
          )}

          <View style={[styles.statusPill, { backgroundColor: status.bg }]}>
            <View
              style={[styles.statusDot, { backgroundColor: status.color }]}
            />
            <Text style={[styles.statusText, { color: status.color }]}>
              {status.label}
            </Text>
          </View>
        </View>

        <View style={styles.timeBlock}>
          <Text style={styles.timeText}>{item.time}</Text>
          <Text style={styles.priceText}>{displayPrice} ₺</Text>
        </View>
      </View>

      {/* 1. DURUM: BEKLEYEN RANDEVULAR İÇİN (İPTAL VE ONAYLA) */}
      {item.status === "pending" && (
        <View style={styles.actionRow}>
          <TouchableOpacity
            activeOpacity={0.75}
            style={styles.cancelButton}
            onPress={() => onCancel?.(item.id)}
          >
            <Text style={styles.cancelIcon}>✕</Text>
            <Text style={styles.cancelButtonText}>İptal Et</Text>
          </TouchableOpacity>

          <TouchableOpacity
            activeOpacity={0.85}
            style={styles.confirmButton}
            onPress={() => onAccept?.(item.id)}
          >
            <Text style={styles.confirmButtonText}>✓ Onayla</Text>
          </TouchableOpacity>
        </View>
      )}

      {/* 2. DURUM: ONAYLANMIŞ RANDEVULAR İÇİN (ADİSYON AÇ / İPTAL & İADE) */}
      {item.status === "approved" && (
        <View style={styles.actionRow}>
          {onCancelAndRefund && (
            <TouchableOpacity
              activeOpacity={0.75}
              style={styles.refundButton}
              onPress={() => {
                if (item.bookingPaymentMethod === "online") {
                  onCancelAndRefund(item.id);
                } else {
                  onCancel?.(item.id);
                }
              }}
            >
              <Text style={styles.refundButtonText}>
                {item.bookingPaymentMethod === "online"
                  ? "İptal & İade"
                  : "İptal Et"}
              </Text>
            </TouchableOpacity>
          )}

          <TouchableOpacity
            activeOpacity={0.85}
            style={styles.checkoutButton}
            onPress={() => onCheckout?.(item.id)}
          >
            <Text style={styles.checkoutButtonText}>🧾 Adisyon Aç</Text>
          </TouchableOpacity>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  appointmentCard: {
    backgroundColor: Colors.surface,
    padding: 18,
    borderRadius: 22,
    marginBottom: 16,
    borderLeftWidth: 4,
    elevation: 3,
    shadowColor: Colors.shadow,
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.12,
    shadowRadius: 8,
  },
  topRow: {
    flexDirection: "row",
    alignItems: "flex-start",
  },
  avatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: Colors.surfaceElevated,
    justifyContent: "center",
    alignItems: "center",
    marginRight: 14,
    marginTop: 2,
  },
  avatarText: {
    color: Colors.primary,
    fontWeight: "800",
    fontSize: 15,
  },
  customerInfo: {
    flex: 1,
  },
  customerName: {
    color: Colors.text,
    fontSize: 16,
    fontWeight: "700",
    marginBottom: 5,
  },
  staffNameText: {
    fontSize: 12.5,
    color: Colors.textMuted,
    fontWeight: "600",
    marginBottom: 8,
    letterSpacing: 0.1,
  },
  statusPill: {
    flexDirection: "row",
    alignItems: "center",
    alignSelf: "flex-start",
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 20,
  },
  statusDot: {
    width: 5,
    height: 5,
    borderRadius: 3,
    marginRight: 6,
  },
  statusText: {
    fontSize: 11,
    fontWeight: "700",
  },
  timeBlock: {
    alignItems: "flex-end",
    marginLeft: 10,
    marginTop: 2,
  },
  timeText: {
    color: Colors.text,
    fontWeight: "800",
    fontSize: 16,
  },
  priceText: {
    color: Colors.textMuted,
    fontSize: 12,
    marginTop: 5,
    fontWeight: "600",
  },

  // --- Aksiyon Satırı (ortak) ---
  actionRow: {
    flexDirection: "row",
    marginTop: 16,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
    gap: 10,
  },

  // Pending: İptal Et (outline, ikon + metin)
  cancelButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: Colors.errorMuted,
    borderWidth: 1,
    borderColor: Colors.error,
    borderRadius: 13,
    paddingVertical: 13,
    paddingHorizontal: 16,
  },
  cancelIcon: {
    color: Colors.error,
    fontWeight: "800",
    fontSize: 13,
    marginRight: 6,
  },
  cancelButtonText: {
    color: Colors.error,
    fontWeight: "800",
    fontSize: 14,
  },

  // Pending: Onayla (dolu, flex ile geniş)
  confirmButton: {
    flex: 1,
    backgroundColor: Colors.primary,
    borderRadius: 13,
    paddingVertical: 13,
    alignItems: "center",
    justifyContent: "center",
  },
  confirmButtonText: {
    color: Colors.background,
    fontWeight: "800",
    fontSize: 14,
  },

  // Approved: İptal & İade (outline, küçük)
  refundButton: {
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: Colors.errorMuted,
    borderWidth: 1,
    borderColor: Colors.error,
    borderRadius: 13,
    paddingVertical: 13,
    paddingHorizontal: 14,
  },
  refundButtonText: {
    color: Colors.error,
    fontWeight: "700",
    fontSize: 13,
  },

  // Approved: Adisyon Aç (dolu, flex ile geniş, ayırt edici renk)
  checkoutButton: {
    flex: 1,
    backgroundColor: Colors.info,
    borderRadius: 13,
    paddingVertical: 13,
    alignItems: "center",
    justifyContent: "center",
  },
  checkoutButtonText: {
    color: Colors.background,
    fontWeight: "800",
    fontSize: 14,
  },
});
