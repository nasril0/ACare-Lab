import { colors } from "../styles/acareStyles";
import type { BookingStatus, ServiceBooking } from "../types";

export const getBookingStatusColors = (status: BookingStatus) => {
  if (status === "Selesai") {
    return { backgroundColor: colors.paleGreen, color: colors.green };
  }

  if (status === "Dibatalkan") {
    return { backgroundColor: "#FDECEA", color: colors.red };
  }

  if (
    status === "Dikonfirmasi" ||
    status === "Teknisi Menuju Lokasi" ||
    status === "Sedang Dikerjakan"
  ) {
    return { backgroundColor: colors.paleBlue, color: colors.blueDark };
  }

  return { backgroundColor: colors.paleOrange, color: colors.orange };
};

export const formatBookingCode = (id: string) =>
  `#${id.slice(0, 8).toUpperCase()}`;

export const getNextTechnicianStatus = (
  status: BookingStatus
): BookingStatus | null => {
  if (status === "Teknisi Menuju Lokasi") {
    return "Sedang Dikerjakan";
  }

  if (status === "Sedang Dikerjakan") {
    return "Selesai";
  }

  return null;
};

export const getBookingProgressMessage = (
  booking: ServiceBooking,
  viewer: "pelanggan" | "admin"
) => {
  if (booking.status === "Menunggu Konfirmasi") {
    return viewer === "admin"
      ? "Konfirmasi pesanan ini agar teknisi dapat mengambilnya."
      : "Pesanan menunggu konfirmasi admin.";
  }

  if (booking.status === "Dikonfirmasi") {
    return viewer === "admin"
      ? "Sudah dikonfirmasi, menunggu teknisi mengambil pesanan."
      : "Pesanan sudah dikonfirmasi. Menunggu teknisi mengambil pesanan.";
  }

  if (booking.status === "Teknisi Menuju Lokasi") {
    return booking.technician_name
      ? `${booking.technician_name} sedang menuju lokasi.`
      : "Teknisi sedang menuju lokasi.";
  }

  if (booking.status === "Sedang Dikerjakan") {
    return booking.technician_name
      ? `${booking.technician_name} sedang mengerjakan servis.`
      : "Teknisi sedang mengerjakan servis.";
  }

  if (booking.status === "Dibatalkan") {
    return viewer === "admin"
      ? "Pesanan ini dibatalkan dan tidak dilanjutkan."
      : "Pesanan telah dibatalkan.";
  }

  return "Servis telah selesai.";
};
