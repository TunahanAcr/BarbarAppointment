import axios from "axios";
import { AuthContext } from "../context/AuthContext";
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

    return config;
  },
  (error) => {
    console.log("Request Error:", error); // Log the error
    return Promise.reject(error);
  },
);

export const setupInterceptors = (logout) => {
  api.interceptors.response.use(
    (response) => {
      return response; // Responseta hata yoksa  elleme
    },
    (error) => {
      // Backendden response var ama error responseu
      if (error.response) {
        console.log("INTERCEPTOR YAKALADI!", error.response?.status);
        console.log("GELEN DATA:", error.response?.data);
        const status = error.response.status; // Backendden gelen hata kodu
        const data = error.response.data; // Backendden gelen error mesajı

        if (status === 400) {
          if (typeof data === "object") {
            const errorMesages = Object.values(data).join("\n");
            Alert.alert("Eksik veya hatalı bilgi", errorMesages);
          } else {
            Alert.alert("Hata", data || "Geçersiz bir işlem yaptınız ");
          }
        } else if (status === 401 || status === 403) {
          Alert.alert("Oturum süresi doldu tekrar giriş yapın");
          // Authcontexten gelen logout fonksiyonunu tetikledik
          if (logout) {
            logout();
          }
        } else if (status === 404) {
          Alert.alert("Aradığınız sayfa veya veri bulunamadı");
        } else if (status >= 500) {
          Alert.alert("Sunucu hatası");
        }
      } else if (error.request) {
        // Buraya düştüyse backendde hiç ulaşılamamıştır
        Alert.alert("Bağlantı hatası sunucuya ulaşılamıyor");
      } else {
        Alert.alert("Yazılımsal bir hata", error.message);
      }

      return Promise.reject(error); // Hatayı componente fırlatıyoruz loading stateleri için falan lazım
    },
  );
};

export default api;
