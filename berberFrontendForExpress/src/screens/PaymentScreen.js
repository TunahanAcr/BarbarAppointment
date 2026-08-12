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

  const handleNavigationStateChange = (navState) => {
    const { url: currentUrl } = navState;

    // Iyzico başarılı ödeme sonrasında callback adresine (veya success sayfana) yönlendirir.
    // Buradaki kelimeyi kendi callback URL'ine göre kontrol edebilirsin.
    if (currentUrl.includes("/payment/callback")) {
      // Ödeme işlemi bitti!
      navigation.replace("Success");
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <WebView
        source={{ uri: url }}
        onNavigationStateChange={handleNavigationStateChange}
        // Sayfa yüklenirken ortada şık bir çark dönsün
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
