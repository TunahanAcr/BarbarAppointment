import api from "../api";

// Bütün personelleri çek
export const getStaffList = async () => {
  const response = await api.get("/staff/my-staff");
  return response.data;
};

// Yeni personel ekle
export const addStaff = async (staffData) => {
  const response = await api.post("/staff", staffData);
  return response.data;
};

// Personel durumunu değiştir (aktif/pasif)
export const toggleStaffStatus = async (staffId) => {
  const response = await api.patch(`/staff/${staffId}`);
  return response.data;
};

// Personel sil
export const deleteStaff = async (staffId) => {
  const response = await api.delete(`/staff/${staffId}`);
  return response.data;
};
