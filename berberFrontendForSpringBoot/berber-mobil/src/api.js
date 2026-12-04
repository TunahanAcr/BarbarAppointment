import axios from "axios";
import { useContext } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { Alert } from "react-native";
//Base URL
const api = axios.create({
  baseURL: "http://192.168.0.10:8080/api",
});

api.interceptors.request.use(
  async (config) => {
    const token = await AsyncStorage.getItem("userToken");

    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    console.log(config.headers.Authorization);
    return config;
  },
  (error) => {
    console.log("Request Error:", error); // Log the error
    return Promise.reject(error);
  },
);

// Dışarıda tuttuğumuz hafıza değişkenleri
let isLoggingOut = false;
let myInterceptor = null; // Klonları temizlemek için takip değişkenimiz

export const setupInterceptors = (logout) => {
  // 🔥 1. ADIM: EĞER İÇERİDE ESKİ BİR INTERCEPTOR VARSA ONU SİL (KLON TEMİZLİĞİ)
  if (myInterceptor !== null) {
    api.interceptors.response.eject(myInterceptor);
  }

  // 🔥 2. ADIM: TERTEMİZ YENİ INTERCEPTOR'I KUR VE DEĞİŞKENE ATA
  myInterceptor = api.interceptors.response.use(
    (response) => {
      return response; // Responseta hata yoksa elleme
    },
    (error) => {
      // Backendden response var ama error responseu
      if (error.response) {
        console.log("INTERCEPTOR YAKALADI!", error.response?.status);
        console.log("GELEN DATA:", error.response?.data);
        const status = error.response.status; // Backendden gelen hata kodu
        const data = error.response.data; // Backendden gelen error mesajı

        if (status === 401 && !isLoggingOut) {
          isLoggingOut = true; // Kilidi kapat ki diğer hatalar tetiklemesin

          Alert.alert("Oturum kapandı", "Lütfen tekrar giriş yapın.");
          if (logout) {
            logout();
          }

          // Kilidi 2 saniye sonra tekrar aç (Sonsuza kadar kilitli kalmaması için)
          setTimeout(() => {
            isLoggingOut = false;
          }, 2000);
        } else if (status === 403) {
          Alert.alert("Yetkisiz işlem", "Bu işlemi yapmaya yetkiniz yok.");
        } else if (status === 400) {
          if (typeof data === "object") {
            const errorMesages = Object.values(data).join("\n");
            Alert.alert("Eksik veya hatalı bilgi", errorMesages);
          } else {
            Alert.alert("Hata", data || "Geçersiz bir işlem yaptınız ");
          }
        } else if (status === 404) {
          Alert.alert("Aradığınız sayfa veya veri bulunamadı");
        } else if (status >= 500) {
          Alert.alert("Sunucu hatası");
        }
      } else if (error.request) {
        // Buraya düştüyse backendde hiç ulaşılamamıştır
        Alert.alert("Bağlantı hatası, sunucuya ulaşılamıyor");
      } else {
        Alert.alert("Yazılımsal bir hata", error.message);
      }

      return Promise.reject(error); // Hatayı componente fırlatıyoruz loading stateleri için falan lazım
    },
  );
};

export default api;
