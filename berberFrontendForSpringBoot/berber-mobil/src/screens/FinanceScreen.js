import React, { useState } from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  StyleSheet,
  Modal,
  TextInput,
  Alert,
  KeyboardAvoidingView,
  Platform,
  TouchableWithoutFeedback,
  Keyboard,
  FlatList,
} from "react-native";
import { useFinance } from "../hooks/useFinance";
import { Colors } from "../constants/colors";

// Aylar için yardımcı dizi
const AY_ISIMLERI = [
  "Ocak",
  "Şubat",
  "Mart",
  "Nisan",
  "Mayıs",
  "Haziran",
  "Temmuz",
  "Ağustos",
  "Eylül",
  "Ekim",
  "Kasım",
  "Aralık",
];

export default function FinanceScreen() {
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());
  const [selectedMonth, setSelectedMonth] = useState(new Date().getMonth() + 1);

  const [isModalVisible, setIsModalVisible] = useState(false);
  const [expenseTitle, setExpenseTitle] = useState("");
  const [expenseAmount, setExpenseAmount] = useState("");

  // Hook'tan gelen veriler (montlyExpenses ismindeki harf hatasını monthlyExpenses olarak düzelttim)
  const {
    monthlyExpenses,
    monthlyRevenue,
    isLoading,
    isAddingExpense,
    addExpense,
  } = useFinance(selectedYear, selectedMonth);

  // Şimdilik backend'den gelmediği için 0 veriyoruz. İleride useFinance içinden gelecek.
  const netKazanc = monthlyRevenue - monthlyExpenses.totalAmount;
  console.log("monthlyExpenses:", monthlyExpenses);

  // --- AY DEĞİŞTİRME FONKSİYONLARI ---
  const handlePreviousMonth = () => {
    if (selectedMonth === 1) {
      setSelectedMonth(12);
      setSelectedYear((prev) => prev - 1);
    } else {
      setSelectedMonth((prev) => prev - 1);
    }
  };

  const handleNextMonth = () => {
    if (selectedMonth === 12) {
      setSelectedMonth(1);
      setSelectedYear((prev) => prev + 1);
    } else {
      setSelectedMonth((prev) => prev + 1);
    }
  };

  const handleSaveExpense = () => {
    if (!expenseTitle.trim() || !expenseAmount.trim()) {
      Alert.alert("Eksik Bilgi", "Lütfen gider adını ve tutarını girin.");
      return;
    }

    const amountNum = parseFloat(expenseAmount.replace(",", ".")); // Virgüllü girilirse noktaya çevir
    if (isNaN(amountNum)) {
      Alert.alert("Hatalı Tutar", "Lütfen geçerli bir sayı girin.");
      return;
    }

    // TanStack Query mutation'ı tetikliyoruz
    addExpense(
      {
        title: expenseTitle,
        amount: amountNum,
        category: "GENEL", // İleride bunu seçmeli yapabilirsin (Kira, Fatura vs.)
      },
      {
        onSuccess: () => {
          setIsModalVisible(false); // Başarılı olunca pencereyi kapat
          setExpenseTitle(""); // Formu temizle
          setExpenseAmount("");
        },
      },
    );
  };

  // Veri yükleniyorsa tam ekran loading göster
  if (isLoading) {
    return (
      <View
        style={[
          styles.container,
          { justifyContent: "center", alignItems: "center" },
        ]}
      >
        <ActivityIndicator size="large" color={Colors.primary} />
      </View>
    );
  }

  return (
    <View style={{ flex: 1 }}>
      <ScrollView
        style={styles.container}
        contentContainerStyle={styles.content}
      >
        {/* BAŞLIK VE AY SEÇİCİ */}
        <View style={styles.header}>
          <Text style={styles.eyebrow}>Kasa & Raporlar</Text>

          {/* Ay Değiştirme Butonları */}
          <View style={styles.monthSelector}>
            <TouchableOpacity
              onPress={handlePreviousMonth}
              style={styles.monthButton}
              activeOpacity={0.75}
            >
              <Text style={styles.monthButtonText}>{"‹"}</Text>
            </TouchableOpacity>

            <Text style={styles.headerTitle}>
              {AY_ISIMLERI[selectedMonth - 1]} {selectedYear}
            </Text>

            <TouchableOpacity
              onPress={handleNextMonth}
              style={styles.monthButton}
              activeOpacity={0.75}
            >
              <Text style={styles.monthButtonText}>{"›"}</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* 1. NET KAZANÇ (En Önemli Kart - Büyük) */}
        <View style={[styles.financeCard, styles.mainCard]}>
          <View style={styles.financeTextGroup}>
            <Text style={styles.mainLabel}>Net Kazanç</Text>
            <Text style={styles.mainValue}>
              ₺{netKazanc.toLocaleString("tr-TR")}
            </Text>
          </View>
        </View>

        {/* 2. CİRO VE GİDER (Yan Yana İki Kart) */}
        <View style={styles.row}>
          {/* Ciro Kartı */}
          <View style={[styles.financeCard, styles.halfCard]}>
            <View
              style={[
                styles.iconCircle,
                { backgroundColor: Colors.primaryMuted },
              ]}
            >
              <Text style={[styles.iconText, { color: Colors.primary }]}>
                ↑
              </Text>
            </View>
            <View style={styles.financeTextGroup}>
              <Text style={styles.financeLabel}>Aylık Ciro</Text>
              <Text style={[styles.financeValue, { color: Colors.primary }]}>
                ₺{monthlyRevenue.toLocaleString("tr-TR")}
              </Text>
            </View>
          </View>

          {/* Gider Kartı */}
          <View style={[styles.financeCard, styles.halfCard]}>
            <View
              style={[
                styles.iconCircle,
                { backgroundColor: Colors.errorMuted },
              ]}
            >
              <Text style={[styles.iconText, { color: Colors.error }]}>↓</Text>
            </View>
            <View style={styles.financeTextGroup}>
              <Text style={styles.financeLabel}>Aylık Gider</Text>
              <Text style={[styles.financeValue, { color: Colors.error }]}>
                ₺{(monthlyExpenses.totalAmount || 0).toLocaleString("tr-TR")}
              </Text>
            </View>
          </View>
        </View>

        {/* 3. GİDER EKLEME BUTONU */}
        <TouchableOpacity
          style={styles.addButton}
          onPress={() => setIsModalVisible(true)} // Butona basınca pencereyi aç
          activeOpacity={0.85}
        >
          <Text style={styles.addButtonText}>
            + Yeni Gider Ekle (Kira, Fatura vs.)
          </Text>
        </TouchableOpacity>

        {/* 4. SON EKLENEN GİDERLER LİSTESİ */}
        <View style={styles.listContainer}>
          <Text style={styles.sectionTitle}>Son Eklenen Giderler</Text>

          <FlatList
            data={monthlyExpenses.expenses} // Flatlist sadece dizi [] alır, bu yüzden dönen responsetaki objenin içindeki expenses dizisini kullanıyoruz
            keyExtractor={(item) => item.id}
            scrollEnabled={false}
            renderItem={({ item }) => (
              <View style={styles.expenseCard}>
                <View style={styles.expenseIconCircle}>
                  <Text style={styles.expenseIconText}>₺</Text>
                </View>
                <View style={styles.expenseInfo}>
                  <Text style={styles.expenseTitle}>{item.title}</Text>
                  <Text style={styles.expenseCategory}>{item.category}</Text>
                </View>
                <View style={styles.expenseRight}>
                  <Text style={styles.expenseAmount}>- {item.amount} ₺</Text>
                  {/* İsteğe bağlı: item.date objesini formatlayıp gösterebilirsin */}
                </View>
              </View>
            )}
            ListEmptyComponent={
              <Text style={styles.emptyText}>
                Bu ay henüz bir gider eklenmemiş.
              </Text>
            }
          />
        </View>
      </ScrollView>
      {/* --- GİDER EKLEME MODALI (AÇILIR PENCERE) --- */}
      <Modal visible={isModalVisible} animationType="slide" transparent={true}>
        {/* Klavye açıldığında ekranı yukarı iten sarmalayıcı */}
        <KeyboardAvoidingView
          behavior={Platform.OS === "ios" ? "padding" : "height"}
          style={{ flex: 1 }}
        >
          <View style={styles.modalOverlay}>
            {/* Siyah boş alana tıklayınca klavyeyi kapatmayı sağlayan görünmez alan */}
            <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
              <View style={{ flex: 1, width: "100%" }} />
            </TouchableWithoutFeedback>

            <View style={styles.modalContent}>
              <Text style={styles.modalTitle}>Yeni Gider Ekle</Text>

              <TextInput
                style={styles.input}
                placeholder="Gider Adı (Örn: Elektrik Faturası)"
                placeholderTextColor={Colors.textFaint}
                value={expenseTitle}
                onChangeText={setExpenseTitle}
              />

              <TextInput
                style={styles.input}
                placeholder="Tutar (Örn: 1500)"
                placeholderTextColor={Colors.textFaint}
                value={expenseAmount}
                onChangeText={setExpenseAmount}
                keyboardType="decimal-pad"
              />

              <View style={styles.modalActions}>
                <TouchableOpacity
                  style={[styles.modalBtn, styles.cancelBtn]}
                  onPress={() => setIsModalVisible(false)}
                  disabled={isAddingExpense}
                  activeOpacity={0.8}
                >
                  <Text style={styles.cancelBtnText}>İptal</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={[styles.modalBtn, styles.saveBtn]}
                  onPress={handleSaveExpense}
                  disabled={isAddingExpense}
                  activeOpacity={0.85}
                >
                  {isAddingExpense ? (
                    <ActivityIndicator color={Colors.background} />
                  ) : (
                    <Text style={styles.saveBtnText}>Kaydet</Text>
                  )}
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  content: {
    padding: 20,
    paddingBottom: 40,
  },
  header: {
    marginBottom: 20,
  },
  eyebrow: {
    fontSize: 12,
    color: Colors.textFaint,
    textTransform: "uppercase",
    fontWeight: "700",
    letterSpacing: 0.6,
  },
  monthSelector: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginTop: 8,
  },
  monthButton: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
    justifyContent: "center",
    alignItems: "center",
  },
  monthButtonText: {
    color: Colors.primary,
    fontSize: 20,
    fontWeight: "700",
  },
  headerTitle: {
    fontSize: 22,
    fontWeight: "800",
    color: Colors.text,
  },
  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 20,
  },
  financeCard: {
    backgroundColor: Colors.surface,
    borderRadius: 16,
    padding: 20,
    borderWidth: 1,
    borderColor: Colors.border,
    shadowColor: Colors.shadow,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 3,
    marginBottom: 20,
  },
  mainCard: {
    backgroundColor: Colors.surfaceElevated,
    alignItems: "center",
    paddingVertical: 30,
    borderColor: Colors.primary,
  },
  halfCard: {
    width: "48%",
    marginBottom: 0,
  },
  iconCircle: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 12,
  },
  iconText: {
    fontSize: 18,
    fontWeight: "800",
  },
  financeTextGroup: {
    justifyContent: "center",
  },
  mainLabel: {
    fontSize: 15,
    color: Colors.textMuted,
    textAlign: "center",
    marginBottom: 8,
    fontWeight: "600",
  },
  mainValue: {
    fontSize: 36,
    fontWeight: "800",
    color: Colors.primary,
    textAlign: "center",
  },
  financeLabel: {
    fontSize: 13,
    color: Colors.textMuted,
    marginBottom: 4,
    fontWeight: "600",
  },
  financeValue: {
    fontSize: 20,
    fontWeight: "800",
  },
  addButton: {
    backgroundColor: Colors.primary,
    padding: 16,
    borderRadius: 12,
    alignItems: "center",
    marginTop: 10,
    shadowColor: Colors.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  addButtonDisabled: {
    opacity: 0.7,
    shadowOpacity: 0,
    elevation: 0,
  },
  addButtonText: {
    color: Colors.background,
    fontSize: 16,
    fontWeight: "800",
  },

  // --- Gider Listesi ---
  listContainer: {
    marginTop: 28,
  },
  sectionTitle: {
    color: Colors.text,
    fontSize: 17,
    fontWeight: "800",
    marginBottom: 14,
  },
  expenseCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: Colors.surface,
    borderRadius: 14,
    padding: 14,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  expenseIconCircle: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: Colors.errorMuted,
    justifyContent: "center",
    alignItems: "center",
    marginRight: 12,
  },
  expenseIconText: {
    color: Colors.error,
    fontWeight: "800",
    fontSize: 15,
  },
  expenseInfo: {
    flex: 1,
  },
  expenseTitle: {
    color: Colors.text,
    fontSize: 15,
    fontWeight: "700",
  },
  expenseCategory: {
    color: Colors.textMuted,
    fontSize: 12,
    marginTop: 3,
    textTransform: "uppercase",
    letterSpacing: 0.3,
  },
  expenseRight: {
    alignItems: "flex-end",
  },
  expenseAmount: {
    color: Colors.error,
    fontSize: 15,
    fontWeight: "800",
  },
  emptyText: {
    color: Colors.textFaint,
    fontStyle: "italic",
    textAlign: "center",
    paddingVertical: 20,
  },

  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.6)",
    justifyContent: "flex-end", // Ekranın altından çıksın
  },
  modalContent: {
    backgroundColor: Colors.surface,
    borderTopLeftRadius: 22,
    borderTopRightRadius: 22,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: 24,
    paddingBottom: 40,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: "800",
    marginBottom: 20,
    color: Colors.text,
  },
  input: {
    borderWidth: 1,
    borderColor: Colors.border,
    backgroundColor: Colors.surfaceElevated,
    borderRadius: 10,
    padding: 13,
    marginBottom: 16,
    fontSize: 16,
    color: Colors.text,
  },
  modalActions: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 10,
  },
  modalBtn: {
    flex: 1,
    padding: 14,
    borderRadius: 10,
    alignItems: "center",
  },
  cancelBtn: {
    backgroundColor: Colors.surfaceElevated,
    borderWidth: 1,
    borderColor: Colors.border,
    marginRight: 10,
  },
  cancelBtnText: {
    color: Colors.textMuted,
    fontWeight: "700",
  },
  saveBtn: {
    backgroundColor: Colors.primary,
    marginLeft: 10,
  },
  saveBtnText: {
    color: Colors.background,
    fontWeight: "800",
  },
});
