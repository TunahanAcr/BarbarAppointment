import {
  Alert,
  StyleSheet,
  View,
  ActivityIndicator,
  TextInput,
  TouchableOpacity,
  FlatList,
  Text,
} from "react-native";
import { useState } from "react";
import { useAppointmentCheckout } from "../hooks/useAppointmentCheckout";
import { SafeAreaView } from "react-native-safe-area-context";
import { Colors } from "../constants/colors";

export default function CheckoutScreen({ route, navigation }) {
  // Önceki sayfadan sadece id yi alıyoruz
  const { appointmentId } = route.params;

  // Hooktan işimize yarıcak şeyleri alıyoruz
  const { appointment, isFetching, checkoutMutation, isLoading } =
    useAppointmentCheckout(appointmentId);

  console.log(appointment);
  // Statelerimiz
  const [extras, setExtras] = useState([]);
  const [extraName, setExtraName] = useState("");
  const [extraPrice, setExtraPrice] = useState(0);
  const [paymentMethod, setPaymentMethod] = useState("CASH");

  if (isFetching || !appointment) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={Colors.primary} />
      </View>
    );
  }

  const handleAddExtra = () => {
    if (!extraName.trim() || !extraPrice.trim()) {
      Alert.alert("Lütfen fiyat ve isim girin");
      return;
    }

    const newExtra = { name: extraName, price: parseFloat(extraPrice) };
    setExtras([...extras, newExtra]);
    setExtraName("");
    setExtraPrice("");
  };

  const originalTotal = appointment.totalPrice || 0;
  const extraTotal = extras.reduce((sum, item) => sum + item.price, 0);
  const finalTotal = originalTotal + extraTotal;

  const handleCompleteCheckout = () => {
    console.log("Extras:", extras);
    checkoutMutation.mutate(
      {
        extras,
        paymentMethod,
      },
      {
        onSuccess: () => {
          Alert.alert("Başarılı", "Adisyon kaydedildi", [
            {
              text: "Tamam",
              onPress: () =>
                navigation.navigate("MainTabs", {
                  screen: "Appointments",
                }),
            },
          ]);
        },
      },
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* BAŞLIK VE MÜŞTERİ BİLGİSİ */}
      <View style={styles.headerCard}>
        <Text style={styles.title}>Müşteri: {appointment.userName}</Text>
        <Text style={styles.originalPrice}>
          Randevu Tutarı: {originalTotal} TL
        </Text>
      </View>

      {/* EKSTRA HİZMET/ÜRÜN EKLEME ALANI */}
      <View style={styles.inputSection}>
        <Text style={styles.sectionTitle}>Ekstra Satış / Hizmet</Text>
        <View style={styles.row}>
          <TextInput
            style={[styles.input, { flex: 2, marginRight: 10 }]}
            placeholder="Örn: Saç Spreyi"
            placeholderTextColor={Colors.textFaint}
            value={extraName}
            onChangeText={setExtraName}
          />
          <TextInput
            style={[styles.input, { flex: 1, marginRight: 10 }]}
            placeholder="Fiyat"
            placeholderTextColor={Colors.textFaint}
            keyboardType="numeric"
            value={extraPrice}
            onChangeText={setExtraPrice}
          />
          <TouchableOpacity
            style={styles.addButton}
            onPress={handleAddExtra}
            activeOpacity={0.85}
          >
            <Text style={styles.addButtonText}>Ekle</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* EKLENEN EKSTRALARIN LİSTESİ */}
      <FlatList
        data={extras}
        keyExtractor={(item, index) => index.toString()}
        showsVerticalScrollIndicator={false}
        renderItem={({ item }) => (
          <View style={styles.extraItem}>
            <Text style={styles.extraName}>+ {item.name}</Text>
            <Text style={styles.extraPrice}>{item.price} TL</Text>
          </View>
        )}
        ListEmptyComponent={
          <Text style={styles.emptyText}>Henüz ekstra eklenmedi.</Text>
        }
        style={styles.list}
      />

      {/* ALT KISIM: ÖDEME YÖNTEMİ VE ONAY */}
      <View style={styles.footer}>
        <Text style={styles.sectionTitle}>Ödeme Yöntemi</Text>
        <View style={styles.paymentRow}>
          <TouchableOpacity
            style={[
              styles.paymentBtn,
              paymentMethod === "CASH" && styles.paymentBtnActive,
            ]}
            onPress={() => setPaymentMethod("CASH")}
            activeOpacity={0.8}
          >
            <Text
              style={[
                styles.paymentBtnText,
                paymentMethod === "CASH" && styles.paymentBtnTextActive,
              ]}
            >
              💵 Nakit
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[
              styles.paymentBtn,
              paymentMethod === "CREDIT_CARD" && styles.paymentBtnActive,
            ]}
            onPress={() => setPaymentMethod("CREDIT_CARD")}
            activeOpacity={0.8}
          >
            <Text
              style={[
                styles.paymentBtnText,
                paymentMethod === "CREDIT_CARD" && styles.paymentBtnTextActive,
              ]}
            >
              💳 Kredi Kartı
            </Text>
          </TouchableOpacity>
        </View>

        <View style={styles.totalRow}>
          <Text style={styles.totalLabel}>Genel Toplam:</Text>
          <Text style={styles.totalValue}>{finalTotal} TL</Text>
        </View>

        <TouchableOpacity
          style={[styles.checkoutBtn, isLoading && styles.checkoutBtnDisabled]}
          onPress={handleCompleteCheckout}
          disabled={isLoading}
          activeOpacity={0.85}
        >
          <Text style={styles.checkoutBtnText}>
            {isLoading ? "İşleniyor..." : "Ödemeyi Al ve Kapat"}
          </Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: Colors.background,
  },
  headerCard: {
    backgroundColor: Colors.surface,
    padding: 20,
    borderBottomWidth: 1,
    borderColor: Colors.border,
  },
  title: { fontSize: 19, fontWeight: "800", color: Colors.text },
  originalPrice: { fontSize: 15, color: Colors.textMuted, marginTop: 5 },

  inputSection: { padding: 20 },
  sectionTitle: {
    fontSize: 15,
    fontWeight: "700",
    color: Colors.textMuted,
    marginBottom: 10,
  },
  row: { flexDirection: "row", alignItems: "center" },
  input: {
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: 10,
    padding: 12,
    fontSize: 15,
    color: Colors.text,
  },
  addButton: {
    backgroundColor: Colors.primary,
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 10,
    justifyContent: "center",
  },
  addButtonText: { color: Colors.background, fontWeight: "800" },

  list: { paddingHorizontal: 20, flex: 1 },
  extraItem: {
    flexDirection: "row",
    justifyContent: "space-between",
    backgroundColor: Colors.surface,
    padding: 15,
    borderRadius: 12,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  extraName: { fontSize: 15, color: Colors.text },
  extraPrice: { fontSize: 15, fontWeight: "800", color: Colors.primary },
  emptyText: {
    textAlign: "center",
    color: Colors.textFaint,
    fontStyle: "italic",
    marginTop: 20,
  },

  footer: {
    backgroundColor: Colors.surface,
    padding: 20,
    borderTopWidth: 1,
    borderColor: Colors.border,
  },
  paymentRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 20,
  },
  paymentBtn: {
    flex: 1,
    padding: 15,
    borderWidth: 1,
    borderColor: Colors.border,
    backgroundColor: Colors.surfaceElevated,
    borderRadius: 10,
    alignItems: "center",
    marginHorizontal: 5,
  },
  paymentBtnActive: {
    backgroundColor: Colors.primaryMuted,
    borderColor: Colors.primary,
  },
  paymentBtnText: { fontSize: 15, color: Colors.textMuted, fontWeight: "600" },
  paymentBtnTextActive: { color: Colors.primary, fontWeight: "800" },

  totalRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 20,
  },
  totalLabel: { fontSize: 17, fontWeight: "800", color: Colors.text },
  totalValue: { fontSize: 24, fontWeight: "800", color: Colors.error },

  checkoutBtn: {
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
  checkoutBtnDisabled: {
    opacity: 0.7,
    shadowOpacity: 0,
    elevation: 0,
  },
  checkoutBtnText: {
    color: Colors.background,
    fontSize: 18,
    fontWeight: "800",
  },
});
