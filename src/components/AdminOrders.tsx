import { useMemo, useState } from "react";
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  View
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { colors, styles as sharedStyles } from "../styles/acareStyles";
import type { BookingStatus, ServiceBooking } from "../types";
import {
  formatBookingCode,
  getBookingProgressMessage,
  getBookingStatusColors
} from "../utils/booking";

type AdminFilter = "semua" | "masuk" | "diproses" | "selesai" | "dibatalkan";
type AdminFilterKey = Exclude<AdminFilter, "semua">;
export type AdminBookingAction = "confirm" | "cancel" | null;

interface AdminOrdersProps {
  bookings: ServiceBooking[];
  loading: boolean;
  busyBookingId: string | null;
  busyAction: AdminBookingAction;
  errorMessage: string | null;
  onDismissError: () => void;
  onConfirm: (booking: ServiceBooking) => void;
  onCancel: (booking: ServiceBooking) => void;
}

type SummaryIcon =
  | "mail-unread-outline"
  | "construct-outline"
  | "checkmark-done-outline"
  | "close-circle-outline";

const filterDetails: Record<
  AdminFilterKey,
  {
    title: string;
    summaryLabel: string;
    emptyTitle: string;
    emptyText: string;
    icon: SummaryIcon;
    color: string;
    iconBackground: string;
  }
> = {
  masuk: {
    title: "Pesanan masuk",
    summaryLabel: "Pesanan masuk",
    emptyTitle: "Belum ada pesanan baru",
    emptyText:
      "Pesanan pelanggan yang menunggu konfirmasi admin akan muncul di sini.",
    icon: "mail-unread-outline",
    color: colors.orange,
    iconBackground: colors.paleOrange
  },
  diproses: {
    title: "Pesanan diproses",
    summaryLabel: "Diproses",
    emptyTitle: "Belum ada pesanan diproses",
    emptyText:
      "Pesanan yang sudah dikonfirmasi atau sedang dikerjakan teknisi akan muncul di sini.",
    icon: "construct-outline",
    color: colors.blueDark,
    iconBackground: colors.paleBlue
  },
  selesai: {
    title: "Pesanan selesai",
    summaryLabel: "Selesai",
    emptyTitle: "Belum ada pesanan selesai",
    emptyText:
      "Pesanan yang sudah diselesaikan teknisi akan muncul di sini.",
    icon: "checkmark-done-outline",
    color: colors.green,
    iconBackground: colors.paleGreen
  },
  dibatalkan: {
    title: "Pesanan dibatalkan",
    summaryLabel: "Dibatalkan",
    emptyTitle: "Belum ada pesanan dibatalkan",
    emptyText:
      "Pesanan yang dibatalkan admin akan muncul di sini.",
    icon: "close-circle-outline",
    color: colors.red,
    iconBackground: "#FDECEA"
  }
};

const summaryOrder: AdminFilterKey[] = [
  "masuk",
  "diproses",
  "selesai",
  "dibatalkan"
];

const matchesFilter = (status: BookingStatus, filter: AdminFilter) => {
  if (filter === "semua") {
    return true;
  }

  if (filter === "masuk") {
    return status === "Menunggu Konfirmasi";
  }

  if (filter === "diproses") {
    return (
      status === "Dikonfirmasi" ||
      status === "Teknisi Menuju Lokasi" ||
      status === "Sedang Dikerjakan"
    );
  }

  if (filter === "selesai") {
    return status === "Selesai";
  }

  return status === "Dibatalkan";
};

export default function AdminOrders({
  bookings,
  loading,
  busyBookingId,
  busyAction,
  errorMessage,
  onDismissError,
  onConfirm,
  onCancel
}: AdminOrdersProps) {
  const [filter, setFilter] = useState<AdminFilter>("semua");
  const [confirmCancelId, setConfirmCancelId] = useState<string | null>(null);

  const counts = useMemo(
    () => ({
      masuk: bookings.filter((booking) => matchesFilter(booking.status, "masuk"))
        .length,
      diproses: bookings.filter((booking) =>
        matchesFilter(booking.status, "diproses")
      ).length,
      selesai: bookings.filter((booking) =>
        matchesFilter(booking.status, "selesai")
      ).length,
      dibatalkan: bookings.filter((booking) =>
        matchesFilter(booking.status, "dibatalkan")
      ).length
    }),
    [bookings]
  );

  const filteredBookings = useMemo(
    () =>
      bookings.filter((booking) => matchesFilter(booking.status, filter)),
    [bookings, filter]
  );

  if (loading && bookings.length === 0) {
    return (
      <View style={sharedStyles.loadingBox}>
        <ActivityIndicator size="small" color={colors.blue} />
        <Text style={sharedStyles.loadingText}>Memuat pesanan pelanggan...</Text>
      </View>
    );
  }

  const groupTitle =
    filter === "semua" ? "Semua pesanan" : filterDetails[filter].title;
  const emptyCopy =
    filter === "semua"
      ? {
          title: "Belum ada pesanan",
          text: "Pesanan baru dari pelanggan akan muncul di bagian ini."
        }
      : {
          title: filterDetails[filter].emptyTitle,
          text: filterDetails[filter].emptyText
        };

  const renderCancelControl = (booking: ServiceBooking) => {
    const isConfirming = confirmCancelId === booking.id;
    const isBusy = busyBookingId === booking.id;
    const isLocked = busyBookingId !== null;
    const isCancelBusy = isBusy && busyAction === "cancel";

    if (!isConfirming) {
      return (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`Batalkan pesanan ${formatBookingCode(booking.id)}`}
          disabled={isLocked}
          onPress={() => setConfirmCancelId(booking.id)}
          style={({ pressed }) => [
            adminStyles.cancelButton,
            pressed && adminStyles.cancelButtonPressed,
            isLocked && adminStyles.buttonDisabled
          ]}
        >
          <Ionicons name="close-circle-outline" size={18} color={colors.red} />
          <Text style={adminStyles.cancelButtonText}>Batalkan Pesanan</Text>
        </Pressable>
      );
    }

    return (
      <View style={adminStyles.confirmBox}>
        <Text style={adminStyles.confirmTitle}>Batalkan pesanan ini?</Text>
        <Text style={adminStyles.confirmText}>
          Pesanan {formatBookingCode(booking.id)} akan dibatalkan dan tidak dapat dilanjutkan.
        </Text>
        <View style={adminStyles.confirmActions}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Tidak jadi membatalkan pesanan"
            disabled={isLocked}
            onPress={() => setConfirmCancelId(null)}
            style={({ pressed }) => [
              adminStyles.confirmBackButton,
              pressed && adminStyles.resetButtonPressed,
              isLocked && adminStyles.buttonDisabled
            ]}
          >
            <Text style={adminStyles.confirmBackText}>Tidak</Text>
          </Pressable>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`Ya, batalkan pesanan ${formatBookingCode(booking.id)}`}
            disabled={isLocked}
            onPress={() => onCancel(booking)}
            style={({ pressed }) => [
              adminStyles.confirmCancelButton,
              pressed && adminStyles.cancelButtonPressed,
              isLocked && adminStyles.buttonDisabled
            ]}
          >
            {isCancelBusy ? (
              <ActivityIndicator size="small" color={colors.white} />
            ) : (
              <Ionicons name="close-circle" size={17} color={colors.white} />
            )}
            <Text style={adminStyles.confirmCancelText}>
              {isCancelBusy ? "Membatalkan..." : "Ya, Batalkan"}
            </Text>
          </Pressable>
        </View>
      </View>
    );
  };

  const renderBookingCard = (booking: ServiceBooking) => {
    const statusColors = getBookingStatusColors(booking.status);
    const isWaiting = booking.status === "Menunggu Konfirmasi";
    const isFinished = booking.status === "Selesai";
    const isCancelled = booking.status === "Dibatalkan";
    const canCancel = !isFinished && !isCancelled;
    const isBusy = busyBookingId === booking.id;
    const isLocked = busyBookingId !== null;
    const isConfirmBusy = isBusy && busyAction === "confirm";
    const statusIcon = isFinished
      ? "checkmark-circle"
      : isCancelled
        ? "close-circle"
        : "time-outline";

    return (
      <View key={booking.id} style={sharedStyles.statusCard}>
        <View style={sharedStyles.summaryRow}>
          <Text style={sharedStyles.orderId}>{formatBookingCode(booking.id)}</Text>
          <View
            style={[
              sharedStyles.statusPill,
              { backgroundColor: statusColors.backgroundColor }
            ]}
          >
            <Text style={[sharedStyles.statusPillText, { color: statusColors.color }]}>
              {booking.status}
            </Text>
          </View>
        </View>

        <Text style={sharedStyles.orderTitle}>{booking.service_name}</Text>

        <View style={sharedStyles.summaryRow}>
          <Text style={sharedStyles.summaryLabel}>Pelanggan</Text>
          <Text style={sharedStyles.summaryValue}>{booking.customer_name}</Text>
        </View>
        <View style={sharedStyles.summaryRow}>
          <Text style={sharedStyles.summaryLabel}>Jadwal</Text>
          <Text style={sharedStyles.summaryValue}>{booking.schedule || "-"}</Text>
        </View>
        <View style={sharedStyles.summaryRow}>
          <Text style={sharedStyles.summaryLabel}>Alamat</Text>
          <Text style={[sharedStyles.summaryValue, { maxWidth: "72%" }]}>
            {booking.address}
          </Text>
        </View>
        {booking.note ? (
          <View style={sharedStyles.summaryRow}>
            <Text style={sharedStyles.summaryLabel}>Catatan</Text>
            <Text style={[sharedStyles.summaryValue, { maxWidth: "72%" }]}>
              {booking.note}
            </Text>
          </View>
        ) : null}
        {booking.location ? (
          <View style={sharedStyles.summaryRow}>
            <Text style={sharedStyles.summaryLabel}>Lokasi</Text>
            <Text style={[sharedStyles.summaryValue, { maxWidth: "72%" }]}>
              {booking.location.latitude.toFixed(5)},{" "}
              {booking.location.longitude.toFixed(5)}
            </Text>
          </View>
        ) : null}
        {booking.attachment_name ? (
          <View style={sharedStyles.summaryRow}>
            <Text style={sharedStyles.summaryLabel}>Lampiran</Text>
            <View style={adminStyles.attachmentRow}>
              <Ionicons
                name="document-attach-outline"
                size={14}
                color={colors.blueDark}
              />
              <Text
                style={[sharedStyles.summaryValue, { maxWidth: "60%" }]}
                numberOfLines={1}
              >
                {booking.attachment_name}
              </Text>
            </View>
          </View>
        ) : null}
        {booking.technician_name ? (
          <View style={sharedStyles.summaryRow}>
            <Text style={sharedStyles.summaryLabel}>Teknisi</Text>
            <Text style={sharedStyles.summaryValue}>{booking.technician_name}</Text>
          </View>
        ) : null}

        <View style={sharedStyles.divider} />

        {isWaiting ? (
          <>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={`Konfirmasi pesanan ${formatBookingCode(booking.id)}`}
              disabled={isLocked}
              onPress={() => onConfirm(booking)}
              style={({ pressed }) => [
                sharedStyles.primaryButton,
                pressed && adminStyles.primaryButtonPressed,
                isLocked && adminStyles.buttonDisabled
              ]}
            >
              {isConfirmBusy ? (
                <ActivityIndicator size="small" color={colors.white} />
              ) : (
                <Ionicons
                  name="checkmark-circle-outline"
                  size={18}
                  color={colors.white}
                />
              )}
              <Text style={sharedStyles.primaryButtonText}>
                {isConfirmBusy ? "Mengonfirmasi..." : "Konfirmasi Pesanan"}
              </Text>
            </Pressable>
            {renderCancelControl(booking)}
          </>
        ) : (
          <>
            <View style={adminStyles.progressRow}>
              <Ionicons
                name={statusIcon}
                size={17}
                color={statusColors.color}
              />
              <Text style={[adminStyles.progressText, { color: statusColors.color }]}>
                {getBookingProgressMessage(booking, "admin")}
              </Text>
            </View>
            {canCancel ? renderCancelControl(booking) : null}
          </>
        )}
      </View>
    );
  };

  return (
    <View style={adminStyles.root}>
      {errorMessage ? (
        <View style={adminStyles.errorBanner} accessibilityRole="alert">
          <Ionicons name="alert-circle-outline" size={18} color={colors.red} />
          <Text style={adminStyles.errorText}>{errorMessage}</Text>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Tutup pesan kesalahan"
            hitSlop={8}
            onPress={onDismissError}
          >
            <Ionicons name="close" size={16} color={colors.red} />
          </Pressable>
        </View>
      ) : null}

      <View style={adminStyles.summaryGrid}>
        {summaryOrder.map((key) => {
          const item = filterDetails[key];
          const active = filter === key;

          return (
            <Pressable
              key={key}
              accessibilityRole="button"
              accessibilityLabel={`${item.summaryLabel}: ${counts[key]} pesanan`}
              accessibilityState={{ selected: active }}
              onPress={() =>
                setFilter((current) => (current === key ? "semua" : key))
              }
              style={({ pressed }) => [
                adminStyles.summaryCard,
                active && adminStyles.summaryCardActive,
                pressed && adminStyles.summaryCardPressed
              ]}
            >
              <View style={adminStyles.summaryTopRow}>
                <View
                  style={[
                    adminStyles.summaryIconBox,
                    { backgroundColor: item.iconBackground }
                  ]}
                >
                  <Ionicons name={item.icon} size={16} color={item.color} />
                </View>
                {active ? (
                  <View style={adminStyles.summaryActiveDot}>
                    <Ionicons name="checkmark" size={13} color={colors.white} />
                  </View>
                ) : null}
              </View>
              <Text style={[adminStyles.summaryValue, { color: item.color }]}>
                {counts[key]}
              </Text>
              <Text style={adminStyles.summaryLabel}>{item.summaryLabel}</Text>
            </Pressable>
          );
        })}
      </View>

      <View style={adminStyles.group}>
        <View style={adminStyles.groupHeader}>
          <View style={adminStyles.groupTitleRow}>
            <Ionicons name="receipt-outline" size={17} color={colors.blueDark} />
            <Text style={adminStyles.groupTitle}>{groupTitle}</Text>
          </View>
          <View style={adminStyles.countBadge}>
            <Text style={adminStyles.countBadgeText}>
              {filteredBookings.length}
            </Text>
          </View>
        </View>

        {filter === "semua" ? (
          <Text style={sharedStyles.sectionSubtitle}>
            Tekan kartu ringkasan di atas untuk memfilter daftar pesanan.
          </Text>
        ) : (
          <View style={adminStyles.filterNoteRow}>
            <Text style={[sharedStyles.sectionSubtitle, { flex: 1 }]}>
              Menampilkan {filterDetails[filter].title.toLowerCase()}.
            </Text>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Tampilkan semua pesanan"
              onPress={() => setFilter("semua")}
              style={({ pressed }) => [
                adminStyles.resetButton,
                pressed && adminStyles.resetButtonPressed
              ]}
            >
              <Ionicons
                name="close-circle-outline"
                size={14}
                color={colors.blueDark}
              />
              <Text style={adminStyles.resetButtonText}>Tampilkan semua</Text>
            </Pressable>
          </View>
        )}

        {filteredBookings.length > 0 ? (
          filteredBookings.map(renderBookingCard)
        ) : (
          <View style={sharedStyles.emptyState}>
            <Ionicons name="file-tray-outline" size={30} color="#9AA7B6" />
            <Text style={sharedStyles.emptyTitle}>{emptyCopy.title}</Text>
            <Text style={sharedStyles.emptyText}>{emptyCopy.text}</Text>
          </View>
        )}
      </View>
    </View>
  );
}

const adminStyles = StyleSheet.create({
  root: { gap: 16 },
  summaryGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10
  },
  summaryCard: {
    flexGrow: 1,
    flexBasis: "47%",
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 16,
    paddingVertical: 12,
    paddingHorizontal: 12,
    gap: 3
  },
  summaryCardActive: {
    borderColor: colors.blue,
    backgroundColor: "#F4F9FF"
  },
  summaryCardPressed: { opacity: 0.85 },
  summaryTopRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 2
  },
  summaryIconBox: {
    width: 30,
    height: 30,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center"
  },
  summaryActiveDot: {
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: colors.blue,
    alignItems: "center",
    justifyContent: "center"
  },
  summaryValue: { fontSize: 22, fontWeight: "800" },
  summaryLabel: { color: colors.muted, fontSize: 11, fontWeight: "700" },
  group: { gap: 10 },
  groupHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 10
  },
  groupTitleRow: { flexDirection: "row", alignItems: "center", gap: 7, flex: 1 },
  groupTitle: { color: colors.navy, fontSize: 15, fontWeight: "800" },
  countBadge: {
    minWidth: 26,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 12,
    backgroundColor: colors.paleBlue,
    alignItems: "center"
  },
  countBadgeText: { color: colors.blueDark, fontSize: 11, fontWeight: "800" },
  filterNoteRow: {
    flexDirection: "row",
    alignItems: "center",
    flexWrap: "wrap",
    gap: 8
  },
  resetButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: colors.paleBlue,
    borderRadius: 20,
    paddingHorizontal: 10,
    paddingVertical: 6
  },
  resetButtonPressed: { opacity: 0.7 },
  resetButtonText: { color: colors.blueDark, fontSize: 11, fontWeight: "800" },
  attachmentRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    flexShrink: 1
  },
  progressRow: { flexDirection: "row", alignItems: "center", gap: 7 },
  progressText: { fontSize: 12, fontWeight: "700", flex: 1, lineHeight: 17 },
  primaryButtonPressed: { opacity: 0.85 },
  cancelButton: {
    borderWidth: 1,
    borderColor: "#F0C4C0",
    backgroundColor: "#FFF7F6",
    borderRadius: 14,
    paddingVertical: 12,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 7
  },
  cancelButtonPressed: { opacity: 0.8 },
  cancelButtonText: { color: colors.red, fontSize: 13, fontWeight: "800" },
  buttonDisabled: { opacity: 0.6 },
  errorBanner: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 8,
    backgroundColor: "#FFF5F4",
    borderWidth: 1,
    borderColor: "#F0C4C0",
    borderRadius: 14,
    padding: 12
  },
  errorText: {
    flex: 1,
    color: colors.red,
    fontSize: 12,
    lineHeight: 18,
    fontWeight: "600"
  },
  confirmBox: {
    borderWidth: 1,
    borderColor: "#F0C4C0",
    backgroundColor: "#FFF7F6",
    borderRadius: 14,
    padding: 12,
    gap: 8
  },
  confirmTitle: { color: colors.red, fontSize: 13, fontWeight: "800" },
  confirmText: { color: "#7A4A45", fontSize: 12, lineHeight: 17 },
  confirmActions: { flexDirection: "row", gap: 8 },
  confirmBackButton: {
    flex: 1,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.white,
    paddingVertical: 10,
    alignItems: "center",
    justifyContent: "center"
  },
  confirmBackText: { color: colors.navy, fontSize: 12, fontWeight: "800" },
  confirmCancelButton: {
    flex: 1,
    borderRadius: 12,
    backgroundColor: colors.red,
    paddingVertical: 10,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6
  },
  confirmCancelText: { color: colors.white, fontSize: 12, fontWeight: "800" }
});
