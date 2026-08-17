import React from "react";
import {
  StyleSheet,
  SafeAreaView,
  ActivityIndicator,
  View,
} from "react-native";
import { WebView } from "react-native-webview";

export default function PaymentScreen({ route, navigation }) {
  const { url } = route.params;
  console.log("Gelen URL", url);

  // Peki ödemenin bittiğini nasıl anlayacağız? İşte handleNavigationStateChange bizim ajanımızdır.
  // Mini tarayıcının üstündeki adres çubuğunu sürekli izler:

  // Tarayıcı URL'si: [banka.com/3d-secure](https://banka.com/3d-secure) (Ajan izliyor, bir şey yapmıyor)

  // Tarayıcı URL'si: [iyzico.com/processing](https://iyzico.com/processing) (Ajan izliyor...)
  //  Tarayıcı URL'si: thinner-stifle.ngrok.app/api/payment/callback
  // Ajan bizim URL'i gördüğü an bağırır: "Aha! Iyzico ödemeyi bitirdi ve bizim adrese geri döndü! Hemen bu mini tarayıcıyı  (WebView'ı) kapatıp kullanıcıyı Success sayfasına atalım!"
  const handleMessage = (event) => {
    // Backend'den gönderdiğimiz "${result.paymentStatus}" verisini yakalıyoruz.
    const status = event.nativeEvent.data;
    console.log("Backend'den WebView aracılığıyla gelen mesaj:", status);

    if (status === "SUCCESS") {
      // Ödeme DB'ye işlendi ve başarılı!
      navigation.replace("Success");
    } else {
      // Ödeme başarısız oldu
      console.log("Başarısız");
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <WebView
        source={{ uri: url }}
        onMessage={handleMessage} // Sayfa yüklenirken ortada şık bir çark dönsün
        renderLoading={() => (
          <View style={styles.loader}>
            <ActivityIndicator size="large" color="#2980b9" />
          </View>
        )}
        startInLoadingState={true}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#fff" },
  loader: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: "center",
    alignItems: "center",
  },
});
