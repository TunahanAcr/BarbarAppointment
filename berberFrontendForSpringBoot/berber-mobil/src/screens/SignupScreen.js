import { useState } from "react";
import {
  TextInput,
  TouchableOpacity,
  Text,
  Alert,
  StyleSheet,
  View,
  KeyboardAvoidingView,
  ScrollView,
  Platform,
  Keyboard,
  TouchableWithoutFeedback,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Colors } from "../constants/colors";
import api from "../api";
import { Ionicons } from "@expo/vector-icons";

export default function SignupScreen({ navigation }) {
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false); // Şifreyi göster/gizle durumu default olarak gizli
  const [inviteCode, setInviteCode] = useState("");

  const handleSignup = async () => {
    try {
      const response = await api.post("/signup", {
        firstName: firstName,
        lastName: lastName,
        email: email,
        password: password,
        inviteCode: inviteCode,
        role: "",
      });
      if (response.status === 200 || response.status === 201) {
        Alert.alert("Başarılı", "Kayıt Oluşturuldu");
        navigation.navigate("Login"); // Kayıt başarılıysa giriş ekranına yönlendir
      }
    } catch (error) {
      console.error("Kayıt sırasında hata oluştu:", error);
      console.log("Hata Detayı:", error.response?.data);
      console.log("Hata Durumu:", error.response?.status);
    }
  };

  return (
    // SafeAreaView'u en dışta tutuyoruz ki çentik (notch) bölgesini korusun
    <SafeAreaView style={{ flex: 1, backgroundColor: Colors.background }}>
      {/* Klavye yöneticisi tüm ekranı kaplıyor */}
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === "ios" ? "padding" : "height"}
      >
        {/* Boşluğa tıklayınca klavyeyi kapatma */}
        <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
          {/* Kaydırılabilir alan */}
          <ScrollView
            contentContainerStyle={styles.scrollContainer}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
          >
            <View style={styles.header}>
              <View style={styles.logoCircle}>
                <Text style={styles.logoText}>✂️</Text>
              </View>
              <Text style={styles.title}>Hesap Oluştur</Text>
              <Text style={styles.subtitle}>
                Birkaç saniyede kaydını tamamla
              </Text>
            </View>

            <View style={styles.form}>
              <View style={styles.nameRow}>
                <TextInput
                  style={[styles.input, styles.nameInput]}
                  placeholder="Adınız"
                  placeholderTextColor={Colors.textFaint}
                  autoCapitalize="words"
                  value={firstName}
                  onChangeText={setFirstName}
                />
                <TextInput
                  style={[styles.input, styles.nameInput, { marginLeft: 10 }]}
                  placeholder="Soyadınız"
                  placeholderTextColor={Colors.textFaint}
                  autoCapitalize="words"
                  value={lastName}
                  onChangeText={setLastName}
                />
              </View>

              <TextInput
                style={styles.input}
                placeholder="E-posta"
                placeholderTextColor={Colors.textFaint}
                value={email}
                onChangeText={setEmail}
                autoCapitalize="none"
                keyboardType="email-address"
              />

              <View style={styles.passwordContainer}>
                <TextInput
                  style={styles.passwordInput}
                  placeholder="Şifre"
                  placeholderTextColor={Colors.textFaint}
                  value={password}
                  onChangeText={setPassword}
                  secureTextEntry={!showPassword}
                />
                <TouchableOpacity
                  style={styles.eyeIcon}
                  onPress={() => setShowPassword(!showPassword)}
                >
                  <Ionicons
                    name={showPassword ? "eye-off" : "eye"}
                    size={21}
                    color={Colors.textMuted}
                  />
                </TouchableOpacity>
              </View>

              <TextInput
                style={styles.input}
                placeholder="Dükkan Kodu"
                placeholderTextColor={Colors.textFaint}
                value={inviteCode}
                onChangeText={setInviteCode}
                autoCapitalize="characters"
              />

              <TouchableOpacity
                style={styles.button}
                activeOpacity={0.85}
                onPress={handleSignup}
              >
                <Text style={styles.buttonText}>Kayıt Ol</Text>
              </TouchableOpacity>
            </View>
          </ScrollView>
        </TouchableWithoutFeedback>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  // Yeni eklenen ScrollView container stili
  scrollContainer: {
    flexGrow: 1,
    justifyContent: "center",
    paddingHorizontal: 24,
    paddingVertical: 20, // Alt/üst kısımdan biraz nefes alma payı
  },
  header: {
    alignItems: "center",
    marginBottom: 36,
  },
  logoCircle: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: Colors.primaryMuted,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 16,
  },
  logoText: {
    fontSize: 28,
  },
  title: {
    fontSize: 24,
    fontWeight: "800",
    color: Colors.text,
  },
  subtitle: {
    fontSize: 14,
    color: Colors.textMuted,
    marginTop: 6,
  },
  form: {
    width: "100%",
  },
  nameRow: {
    flexDirection: "row",
  },
  nameInput: {
    flex: 1,
  },
  input: {
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: 15,
    borderRadius: 12,
    marginBottom: 14,
    fontSize: 16,
    color: Colors.text,
  },
  passwordContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: Colors.surface,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: Colors.border,
    paddingHorizontal: 15,
    height: 54,
    marginBottom: 14,
  },
  passwordInput: {
    flex: 1,
    height: "100%",
    fontSize: 16,
    color: Colors.text,
  },
  eyeIcon: {
    padding: 6,
  },
  button: {
    backgroundColor: Colors.primary,
    padding: 16,
    borderRadius: 12,
    alignItems: "center",
    marginTop: 8,
    shadowColor: Colors.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  buttonText: {
    color: Colors.background,
    fontSize: 17,
    fontWeight: "800",
  },
});
