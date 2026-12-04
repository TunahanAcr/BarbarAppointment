import React, { useState } from "react";
import {
  View,
  Text,
  SafeAreaView,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  Switch,
  Alert,
  Modal,
  TextInput,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
// Kendi projendeki hook yoluna göre burayı ayarla
import {
  useStaffList,
  useAddStaff,
  useToggleStaffStatus,
  useDeleteStaff,
} from "../hooks/useStaff";
import { Colors } from "../constants/colors";

const getInitials = (firstName = "", lastName = "") =>
  `${firstName.charAt(0)}${lastName.charAt(0)}`.toUpperCase();

export default function StaffManagementScreen({ navigation }) {
  // --- TANSTACK HOOK'LARINI ÇAĞIRMA ---
  const {
    data: staffList = [],
    isLoading,
    isFetching,
    refetch,
    isRefetching,
  } = useStaffList();
  const addStaffMutation = useAddStaff();
  const toggleStatusMutation = useToggleStaffStatus();
  const deleteStaffMutation = useDeleteStaff();

  // --- MODAL (YENİ EKLEME) STATE'LERİ ---
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [newStaff, setNewStaff] = useState({
    firstName: "",
    lastName: "",
    email: "",
    password: "",
  });

  // --- FONKSİYONLAR ---
  const handleAddStaff = () => {
    if (
      !newStaff.firstName.trim() ||
      !newStaff.lastName.trim() ||
      !newStaff.email.trim() ||
      !newStaff.password.trim()
    ) {
      Alert.alert("Hata", "Lütfen tüm alanları doldurun.");
      return;
    }

    addStaffMutation.mutate(newStaff, {
      onSuccess: () => {
        setIsModalVisible(false);
        setNewStaff({ firstName: "", lastName: "", email: "", password: "" });
        addStaffMutation.reset(); // ✅
      },
      onError: () => {
        addStaffMutation.reset(); // Hata durumunda da resetle
      },
    });
  };

  const handleDeleteStaff = (staff) => {
    Alert.alert(
      "Personeli Çıkar",
      `${staff.firstName} ${staff.lastName} isimli çalışanı sistemden çıkarmak istediğinize emin misiniz? Bu işlem geri alınamaz (Geçmiş randevuları silinmez).`,
      [
        { text: "Vazgeç", style: "cancel" },
        {
          text: "Evet, Çıkar",
          style: "destructive",
          onPress: () => deleteStaffMutation.mutate(staff.id),
        },
      ],
    );
  };

  // --- KART TASARIMI ---
  const renderStaffItem = ({ item }) => (
    <View style={styles.card}>
      <View style={styles.cardHeader}>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>
            {getInitials(item.firstName, item.lastName)}
          </Text>
        </View>
        <View style={styles.staffInfo}>
          <Text style={styles.staffName}>
            {item.firstName} {item.lastName}
          </Text>
          <View style={styles.statusRow}>
            <View
              style={[
                styles.statusDot,
                {
                  backgroundColor: item.isActive
                    ? Colors.success
                    : Colors.accent,
                },
              ]}
            />
            <Text
              style={[
                styles.statusText,
                { color: item.isActive ? Colors.success : Colors.accent },
              ]}
            >
              {item.isActive ? "Aktif / Çalışıyor" : "İzinde / Pasif"}
            </Text>
          </View>
        </View>
      </View>

      <View style={styles.cardActions}>
        <View style={styles.switchContainer}>
          <Text style={styles.switchLabel}>Durum:</Text>
          <Switch
            value={item.isActive}
            onValueChange={() => toggleStatusMutation.mutate(item.id)}
            trackColor={{
              false: Colors.surfaceElevated,
              true: Colors.primaryMuted,
            }}
            thumbColor={item.isActive ? Colors.primary : Colors.textFaint}
            disabled={
              toggleStatusMutation.isPending &&
              toggleStatusMutation.variables === item.id // İstek atılırken sadece o elemanın spam'i engelle
            }
          />
        </View>

        <TouchableOpacity
          style={styles.deleteButton}
          onPress={() => handleDeleteStaff(item)}
          disabled={deleteStaffMutation.isPending}
          activeOpacity={0.7}
        >
          <Text style={styles.deleteButtonText}>Sil</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      {/* Üst Bilgi ve Ekleme Butonu */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Personel Listesi</Text>
        <TouchableOpacity
          style={styles.addButton}
          onPress={() => setIsModalVisible(true)}
          activeOpacity={0.85}
        >
          <Text style={styles.addButtonText}>+ Yeni Ekle</Text>
        </TouchableOpacity>
      </View>

      {/* Liste */}
      {isLoading ? (
        <View style={styles.center}>
          <ActivityIndicator size="large" color={Colors.primary} />
        </View>
      ) : (
        <FlatList
          data={staffList}
          keyExtractor={(item) => item.id}
          renderItem={renderStaffItem}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          ListEmptyComponent={
            <View style={styles.emptyContainer}>
              <View style={styles.emptyIconCircle}>
                <Text style={styles.emptyIcon}>👤</Text>
              </View>
              <Text style={styles.emptyText}>Henüz çalışan eklenmemiş.</Text>
            </View>
          }
          refreshing={isRefetching} // isFetching && !isLoading durumunu kullanmak yerine isRefetching'i kullanıyoruz
          onRefresh={refetch}
        />
      )}

      {/* Yeni Çalışan Ekleme Modalı */}
      <Modal
        visible={isModalVisible}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setIsModalVisible(false)}
      >
        <KeyboardAvoidingView
          behavior={Platform.OS === "ios" ? "padding" : "height"}
          style={styles.modalOverlay}
        >
          <View style={styles.modalOverlay}>
            <View style={styles.modalContent}>
              <Text style={styles.modalTitle}>Yeni Çalışan Ekle</Text>

              <TextInput
                style={styles.input}
                placeholder="Adı"
                placeholderTextColor={Colors.textFaint}
                value={newStaff.firstName}
                onChangeText={(text) =>
                  setNewStaff({ ...newStaff, firstName: text })
                }
              />
              <TextInput
                style={styles.input}
                placeholder="Soyadı"
                placeholderTextColor={Colors.textFaint}
                value={newStaff.lastName}
                onChangeText={(text) =>
                  setNewStaff({ ...newStaff, lastName: text })
                }
              />

              {/* YENİ EKLENEN: E-POSTA İNPUTU */}
              <TextInput
                style={styles.input}
                placeholder="E-posta"
                placeholderTextColor={Colors.textFaint}
                keyboardType="email-address"
                autoCapitalize="none"
                value={newStaff.email}
                onChangeText={(text) =>
                  setNewStaff({ ...newStaff, email: text })
                }
              />

              {/* YENİ EKLENEN: ŞİFRE İNPUTU */}
              <TextInput
                style={styles.input}
                placeholder="Giriş Şifresi"
                placeholderTextColor={Colors.textFaint}
                secureTextEntry={true}
                value={newStaff.password}
                onChangeText={(text) =>
                  setNewStaff({ ...newStaff, password: text })
                }
              />

              <View style={styles.modalButtons}>
                <TouchableOpacity
                  style={[styles.modalButton, styles.cancelButton]}
                  onPress={() => setIsModalVisible(false)}
                  activeOpacity={0.8}
                >
                  <Text style={styles.cancelButtonText}>Vazgeç</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={[styles.modalButton, styles.saveButton]}
                  onPress={handleAddStaff}
                  disabled={addStaffMutation.isPending}
                  activeOpacity={0.85}
                >
                  {addStaffMutation.isPending ? (
                    <ActivityIndicator color={Colors.background} />
                  ) : (
                    <Text style={styles.saveButtonText}>Kaydet</Text>
                  )}
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  center: { flex: 1, justifyContent: "center", alignItems: "center" },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: 16,
    backgroundColor: Colors.surface,
    borderBottomWidth: 1,
    borderColor: Colors.border,
  },
  headerTitle: { fontSize: 18, fontWeight: "800", color: Colors.text },
  addButton: {
    backgroundColor: Colors.primary,
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: 10,
  },
  addButtonText: { color: Colors.background, fontWeight: "800", fontSize: 14 },
  listContent: { padding: 16, flexGrow: 1 },
  emptyContainer: {
    alignItems: "center",
    marginTop: 60,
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
  emptyIcon: { fontSize: 24 },
  emptyText: {
    textAlign: "center",
    color: Colors.textMuted,
    fontSize: 15,
  },

  card: {
    backgroundColor: Colors.surface,
    padding: 16,
    borderRadius: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: Colors.border,
    shadowColor: Colors.shadow,
    shadowOpacity: 0.14,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 2 },
    elevation: 2,
  },
  cardHeader: {
    flexDirection: "row",
    alignItems: "center",
    borderBottomWidth: 1,
    borderColor: Colors.border,
    paddingBottom: 12,
    marginBottom: 12,
  },
  avatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: Colors.primaryMuted,
    justifyContent: "center",
    alignItems: "center",
    marginRight: 12,
  },
  avatarText: { color: Colors.primary, fontWeight: "800", fontSize: 15 },
  staffInfo: { flex: 1 },
  staffName: { fontSize: 16, fontWeight: "800", color: Colors.text },
  statusRow: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 5,
  },
  statusDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    marginRight: 6,
  },
  statusText: { fontSize: 13, fontWeight: "700" },

  cardActions: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  switchContainer: { flexDirection: "row", alignItems: "center" },
  switchLabel: { fontSize: 14, color: Colors.textMuted, marginRight: 8 },
  deleteButton: {
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 8,
    backgroundColor: Colors.errorMuted,
  },
  deleteButtonText: { color: Colors.error, fontWeight: "800", fontSize: 13 },

  // Modal Stilleri
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.6)",
    justifyContent: "center",
    padding: 20,
  },
  modalContent: {
    backgroundColor: Colors.surface,
    borderRadius: 18,
    padding: 20,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: "800",
    marginBottom: 16,
    textAlign: "center",
    color: Colors.text,
  },
  input: {
    borderWidth: 1,
    borderColor: Colors.border,
    backgroundColor: Colors.surfaceElevated,
    borderRadius: 10,
    padding: 12,
    marginBottom: 12,
    fontSize: 15,
    color: Colors.text,
  },
  modalButtons: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 10,
  },
  modalButton: { flex: 1, padding: 14, borderRadius: 10, alignItems: "center" },
  cancelButton: {
    backgroundColor: Colors.surfaceElevated,
    borderWidth: 1,
    borderColor: Colors.border,
    marginRight: 8,
  },
  cancelButtonText: { color: Colors.textMuted, fontWeight: "700" },
  saveButton: { backgroundColor: Colors.primary, marginLeft: 8 },
  saveButtonText: { color: Colors.background, fontWeight: "800" },
});
