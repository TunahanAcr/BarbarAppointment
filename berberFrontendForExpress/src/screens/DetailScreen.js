import React, { useState, useEffect } from "react";
import {
  StyleSheet,
  Text,
  View,
  Platform,
  ScrollView,
  TouchableOpacity,
} from "react-native";
import {
  SafeAreaView,
  useSafeAreaInsets,
} from "react-native-safe-area-context";
import { Colors } from "../constants/colors";
import api from "../../api";
import useAppointmentStore from "../store/useAppointmentStore";
import getNextDays from "../utils/date";
import getTimes from "../utils/time";

export default function DetailScreen({ navigation }) {
  const barber = useAppointmentStore((state) => state.barber);
  const setDateTime = useAppointmentStore((state) => state.setDateTime);
  // Tarih ve Saat Seçimi için State Değişkenleri
  const [days, setDays] = useState([]);
  const [times, setTimes] = useState([]);
  const [selectedDate, setSelectedDate] = useState(null);
  const [selectedTime, setSelectedTime] = useState(null);

  //Dolu saatleri tutacak
  const [bookedTimes, setBookedTimes] = useState([]);

  useEffect(() => {
    //Gelecek 14 günü alır
    const upcomingDays = getNextDays(14);
    setDays(upcomingDays);

    //Varsayılan olarak ilk günü seçili yapar
    if (upcomingDays.length > 0) {
      setSelectedDate(upcomingDays[0].id);
    }

    // Berberin çalışma saatlerini alır
    const openTimeString = barber.workingHours?.open || "05:00";
    const closeTimeString = barber.workingHours?.close || "15:00";

    const [openHour, openMinute] = openTimeString.split(":").map(Number);
    const [closeHour, closeMinute] = closeTimeString.split(":").map(Number);

    const endHour = closeMinute > 0 ? closeHour + 1 : closeHour;

    //Saatleri alır
    const generatedTimes = getTimes(openHour, endHour, 30); //startHour-endHour arası 30 dakikalık
    setTimes(generatedTimes);
  }, [barber]); //Sadece bir kez çalışır sotredan veri gelince çalıştırsın dependecy arraye ekledik

  useEffect(() => {
    if (selectedDate !== null) {
      chechkAvailability();
    }
  }, [selectedDate, selectedTime]); //SelectedDate veya time değiştikçe

  const chechkAvailability = async () => {
    try {
      const selectedDateObject = days.find((d) => d.id === selectedDate);

      //Eğer seçili bir gün yoksa hata almamak için işlem yapmıyoruz
      if (!selectedDateObject) return;

      const formattedDate = `${selectedDateObject.day} ${selectedDateObject.name}`;

      const response = await api.post("/appointments/availability", {
        barberId: barber._id,
        date: formattedDate,
      });

      setBookedTimes(response.data);
    } catch (err) {
      console.error("Müsaitlik Hatası", err);
    }
  };

  // 2. FİLTRELEME İŞLEMİ
  const availableTimes = times.filter((timeSlot) => {
    // Seçili tarih ile bugünün tarihi aynı mı? (Tipleri eşitleyerek)
    const isToday =
      days.length > 0 && String(selectedDate) === String(days[0].id);

    // Eğer bugün seçiliyse
    if (isToday) {
      const now = new Date();
      const currentTotalMinutes = now.getHours() * 60 + now.getMinutes();

      const [slotHour, slotMinute] = timeSlot.split(":").map(Number);
      const slotTotalMinutes = slotHour * 60 + slotMinute;

      return slotTotalMinutes > currentTotalMinutes;
    }

    // Eğer yarın veya başka bir gün seçiliyse Hepsini Göster
    return true;
  });

  return (
    <SafeAreaView style={styles.container}>
      {/* Üst başlık ve geri butonu */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Text style={styles.backLink}>← Geri</Text>
        </TouchableOpacity>
        <Text style={styles.title}>Randevu Oluştur</Text>
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* Tarih Seçimi */}
        <Text style={styles.sectionTitle}>Tarih Seçin</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          {days.map((day) => (
            <TouchableOpacity
              key={day.id}
              onPress={() => setSelectedDate(day.id)}
              activeOpacity={0.8}
              style={[
                styles.dateCard,
                selectedDate === day.id && styles.selectedCard,
              ]}
            >
              <Text
                style={[
                  styles.dateText,
                  selectedDate === day.id && styles.selectedText,
                ]}
              >
                {day.day}
              </Text>
              <Text
                style={[
                  styles.dateText,
                  selectedDate === day.id && styles.selectedText,
                ]}
              >
                {day.name}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        {/* Saat Seçimi */}
        <Text style={styles.sectionTitle}>Saat Seçin</Text>
        <View style={styles.timeContainer}>
          {availableTimes.length === 0 ? (
            <View style={styles.emptyTimesContainer}>
              <View style={styles.emptyTimesIconCircle}>
                <Text style={styles.emptyTimesIcon}>🕐</Text>
              </View>
              <Text style={styles.emptyTimesText}>
                Üzgünüz, seçtiğiniz gün için müsait saat bulunmamaktadır.
              </Text>
            </View>
          ) : (
            availableTimes.map((time, index) => {
              //1. Bu saat dolu mu?
              const isBooked = bookedTimes.includes(time);
              return (
                <TouchableOpacity
                  key={index}
                  disabled={isBooked}
                  onPress={() => setSelectedTime(time)}
                  activeOpacity={0.8}
                  style={[
                    styles.timeCard,
                    selectedTime === time && styles.selectedCard,
                    //Eğer doluysa gri ve sönük
                    isBooked && styles.bookedCard,
                  ]}
                >
                  <Text
                    style={[
                      styles.timeText,
                      selectedTime === time && styles.selectedText,
                      //Doluysa üstünü çiz
                      isBooked && styles.bookedText,
                    ]}
                  >
                    {time}
                  </Text>
                </TouchableOpacity>
              );
            })
          )}
        </View>
      </ScrollView>

      {/* Randevu Oluştur Butonu */}
      <View style={[styles.footer]}>
        <TouchableOpacity
          style={[
            styles.button,
            // 0 indexi gelince patlamasın diye null kontrolü
            (selectedDate === null || !selectedTime) && styles.disabledButton,
          ]}
          activeOpacity={0.85}
          // 0 indexi gelince patlamasın diye null kontrolü
          disabled={selectedDate === null || !selectedTime}
          onPress={() => {
            //1- ID si seçili olan gün objesini buluyoruz
            const selectedDayObject = days.find((d) => d.id === selectedDate);
            //2- Tarih metni oluşturuyoruz
            const formattedDate = `${selectedDayObject.day} ${selectedDayObject.name}`;

            //3- Zustand a tarih ve saati setliyoruz
            setDateTime(
              formattedDate,
              selectedTime,
              selectedDayObject.fullDate,
            );

            navigation.navigate("Service");
          }}
        >
          <Text style={styles.buttonText}>Hizmet Seçimine Geç</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
    paddingTop: Platform.OS === "android" ? 20 : 0,
  },
  header: {
    paddingHorizontal: 20,
    paddingVertical: 0,
    marginBottom: 10,
  },
  backLink: {
    color: Colors.textMuted,
    fontSize: 15,
    fontWeight: "600",
  },
  content: {
    flex: 1,
    paddingHorizontal: 20,
  },
  sectionTitle: {
    color: Colors.text,
    fontSize: 19,
    fontWeight: "800",
    marginTop: 25,
    marginBottom: 15,
  },
  title: {
    color: Colors.text,
    fontSize: 26,
    fontWeight: "800",
    letterSpacing: 0.4,
    marginTop: 8,
  },
  subtitle: {
    fontSize: 16,
    color: Colors.textMuted,
    marginTop: 5,
  },
  // Tarih Seçim Stilleri
  dateCard: {
    width: 58,
    height: 76,
    backgroundColor: Colors.surface,
    borderRadius: 14,
    justifyContent: "center",
    alignItems: "center",
    marginRight: 10,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  selectedCard: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },
  dateText: {
    color: Colors.textMuted,
    fontSize: 13,
    fontWeight: "600",
    marginTop: 4,
  },
  selectedText: {
    color: Colors.background,
    fontWeight: "800",
  },
  // Saat Seçim Stilleri
  timeContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
  },
  timeCard: {
    width: "30%",
    paddingVertical: 14,
    marginRight: 12,
    backgroundColor: Colors.surface,
    borderRadius: 10,
    alignItems: "center",
    marginBottom: 10,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  bookedCard: {
    backgroundColor: Colors.surfaceElevated,
    opacity: 0.5,
    borderColor: Colors.border,
  },
  timeText: {
    color: Colors.text,
    fontWeight: "700",
  },
  bookedText: {
    textDecorationLine: "line-through",
    color: Colors.textFaint,
  },
  // Boş Saat Durumu
  emptyTimesContainer: {
    width: "100%",
    alignItems: "center",
    paddingVertical: 30,
  },
  emptyTimesIconCircle: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: Colors.surface,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 12,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  emptyTimesIcon: {
    fontSize: 22,
  },
  emptyTimesText: {
    color: Colors.textMuted,
    fontSize: 15,
    textAlign: "center",
    paddingHorizontal: 30,
    lineHeight: 21,
  },
  // Alt Buton Stilleri
  footer: {
    padding: 20,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
  },
  button: {
    backgroundColor: Colors.primary,
    padding: 16,
    borderRadius: 12,
    alignItems: "center",
    shadowColor: Colors.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  disabledButton: {
    backgroundColor: Colors.surfaceElevated,
    opacity: 0.7,
    shadowOpacity: 0,
    elevation: 0,
  },
  buttonText: {
    color: Colors.background,
    fontWeight: "800",
    fontSize: 16,
  },
});
