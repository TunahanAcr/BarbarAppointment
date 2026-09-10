import { Colors } from "../constants/colors";

export const STATUS_META = {
  approved: {
    label: "Onaylandı",
    color: Colors.primary,
    bg: Colors.primaryMuted,
  },
  cancelled: {
    label: "İptal Edildi",
    color: Colors.error,
    bg: Colors.errorMuted,
  },
  pending: {
    label: "Onay Bekliyor",
    color: Colors.accent,
    bg: Colors.accentMuted,
  },
  completed: {
    label: "Ödeme Alındı",
    color: Colors.success,
    bg: Colors.white,
  },
};
