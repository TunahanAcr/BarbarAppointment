import api from "../../api";

// Bütün Randevuları çek
export const fetchAppointments = async () => {
  const response = await api.get("/appointments/my-appointments");
  return response.data;
};

// Id si gelen randevuyu çek
export const fetchAppointmentById = async (appointmentId) => {
  const response = await api.get(`/appointments/${appointmentId}`);

  return response.data;
};

// Id si gelen randevuyu sadece iptal et online ödeme yapılmamış
export const cancelAppointment = async (appointmentId) => {
  console.log("İptal fonksiyonu çalıştı");
  const response = await api.put(`/appointments/cancel/${appointmentId}`);
  return response.data;
};

// Id si gelen randevuyu iptal et ve para iadesi yap
export const cancelAppointmentWithRefund = async (appointmentId) => {
  const response = await api.post(`/payment/refund-customer/${appointmentId}`);
  return response.data;
};
