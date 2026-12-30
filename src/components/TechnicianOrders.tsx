import { ActivityIndicator, Pressable, StyleSheet, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { colors, styles as sharedStyles } from "../styles/acareStyles";
import type { ServiceBooking } from "../types";
import {
  formatBookingCode,
  getBookingStatusColors,
  getNextTechnicianStatus
} from "../utils/booking";

interface TechnicianOrdersProps {
  bookings: ServiceBooking[];
  currentUserId: string;
  loading: boolean;
  busyBookingId: string | null;
  onClaim: (booking: ServiceBooking) => void;
  onAdvance: (booking: ServiceBooking) => void;
}

export default function TechnicianOrders({
  bookings,
  currentUserId,
  loading,
  busyBookingId,
  onClaim,
  onAdvance
}: TechnicianOrdersProps) {
  const availableBookings = bookings.filter(
    (booking) => booking.status === "Dikonfirmasi" && !booking.technician_id
  );
  const myBookings = bookings.filter(
    (booking) => booking.technician_id === currentUserId
  );
  const activeCount = myBookings.filter(
    (booking) =>
      booking.status === "Teknisi Menuju Lokasi" ||
      booking.status === "Sedang Dikerjakan"
  ).length;
  const finishedCount = myBookings.filter(
    (booking) => booking.status === "Selesai"
  ).length;

  const renderGroupHeader = (
    title: string,
    count: number,
    icon: "briefcase-outline" | "construct-outline"
  ) => (
    <View style={techStyles.groupHeader}>
      <View style={techStyles.groupTitleRow}>
        <Ionicons name={icon} size={17} color={colors.blueDark} />
        <Text style={techStyles.groupTitle}>{title}</Text>
      </View>
      <View style={techStyles.countBadge}>
        <Text style={techStyles.countBadgeText}>{count}</Text>
      </View>
    </View>
  );

  const renderEmpty = (
    icon: "file-tray-outline" | "clipboard-outline",
    title: string,
    text: string
  ) => (
    <View style={sharedStyles.emptyState}>
      <Ionicons name={icon} size={30} color="#9AA7B6" />
      <Text style={sharedStyles.emptyTitle}>{title}</Text>
      <Text style={sharedStyles.emptyText}>{text}</Text>
    </View>
  );

  const renderBookingCard = (
    booking: ServiceBooking,
    mode: "available" | "mine"
  ) => {
    const statusColors = getBookingStatusColors(booking.status);
    const isBusy = busyBookingId === booking.id;
    const nextStatus = getNextTechnicianStatus(booking.status);
    const isFinished = booking.status === "Selesai";
    const isCancelled = booking.status === "Dibatalkan";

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
            <View style={techStyles.attachmentRow}>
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

        <View style={sharedStyles.divider} />

        {mode === "available" ? (
          <Pressable
            disabled={isBusy}
            onPress={() => onClaim(booking)}
            style={[
              sharedStyles.primaryButton,
              isBusy && techStyles.buttonDisabled
            ]}
          >
            {isBusy ? (
              <ActivityIndicator size="small" color={colors.white} />
            ) : (
              <Ionicons name="hand-left-outline" size={18} color="white" />
            )}
            <Text style={sharedStyles.primaryButtonText}>
              {isBusy ? "Mengambil..." : "Ambil Pesanan"}
            </Text>
          </Pressable>
        ) : isCancelled ? (
          <View style={techStyles.progressRow}>
            <Ionicons name="close-circle" size={18} color={colors.red} />
            <Text style={[techStyles.progressText, { color: colors.red }]}>
              Pesanan dibatalkan oleh admin.
            </Text>
          </View>
        ) : isFinished ? (
          <View style={techStyles.progressRow}>
            <Ionicons name="checkmark-circle" size={18} color={colors.green} />
            <Text style={[techStyles.progressText, { color: colors.green }]}>
              Pekerjaan selesai.
            </Text>
          </View>
        ) : nextStatus ? (
          <Pressable
            disabled={isBusy}
            onPress={() => onAdvance(booking)}
            style={[
              sharedStyles.primaryButton,
              nextStatus === "Selesai" && { backgroundColor: colors.green },
              isBusy && techStyles.buttonDisabled
            ]}
          >
            {isBusy ? (
              <ActivityIndicator size="small" color={colors.white} />
            ) : (
              <Ionicons
                name={
                  nextStatus === "Selesai"
                    ? "checkmark-done-outline"
                    : "hammer-outline"
                }
                size={18}
                color="white"
              />
            )}
            <Text style={sharedStyles.primaryButtonText}>
              {isBusy
                ? "Memperbarui..."
                : nextStatus === "Selesai"
                  ? "Selesaikan"
                  : "Mulai Pengerjaan"}
            </Text>
          </Pressable>
        ) : (
          <View style={techStyles.progressRow}>
            <Ionicons name="time-outline" size={17} color={statusColors.color} />
            <Text style={[techStyles.progressText, { color: statusColors.color }]}>
              Menunggu tindakan berikutnya.
            </Text>
          </View>
        )}
      </View>
    );
  };

  if (loading && bookings.length === 0) {
    return (
      <View style={sharedStyles.loadingBox}>
        <ActivityIndicator size="small" color={colors.blue} />
        <Text style={sharedStyles.loadingText}>Memuat pesanan untuk teknisi...</Text>
      </View>
    );
  }

  return (
    <View style={techStyles.root}>
      <View style={techStyles.summaryRow}>
        <View style={techStyles.summaryCard}>
          <Text style={techStyles.summaryValue}>{availableBookings.length}</Text>
          <Text style={techStyles.summaryLabel}>Siap diambil</Text>
        </View>
        <View style={techStyles.summaryCard}>
          <Text style={[techStyles.summaryValue, { color: colors.blueDark }]}>
            {activeCount}
          </Text>
          <Text style={techStyles.summaryLabel}>Sedang dikerjakan</Text>
        </View>
        <View style={techStyles.summaryCard}>
          <Text style={[techStyles.summaryValue, { color: colors.green }]}>
            {finishedCount}
          </Text>
          <Text style={techStyles.summaryLabel}>Selesai</Text>
        </View>
      </View>

      <View style={techStyles.group}>
        {renderGroupHeader(
          "Pesanan siap diambil",
          availableBookings.length,
          "briefcase-outline"
        )}
        <Text style={sharedStyles.sectionSubtitle}>
          Pesanan berikut sudah dikonfirmasi admin dan belum ditangani teknisi lain.
        </Text>
        {availableBookings.length > 0
          ? availableBookings.map((booking) => renderBookingCard(booking, "available"))
          : renderEmpty(
              "file-tray-outline",
              "Belum ada pesanan baru",
              "Pesanan yang sudah dikonfirmasi admin akan muncul di bagian ini."
            )}
      </View>

      <View style={techStyles.group}>
        {renderGroupHeader(
          "Tugas saya",
          myBookings.length,
          "construct-outline"
        )}
        <Text style={sharedStyles.sectionSubtitle}>
          Pesanan yang sudah kamu ambil dan progres pengerjaannya.
        </Text>
        {myBookings.length > 0
          ? myBookings.map((booking) => renderBookingCard(booking, "mine"))
          : renderEmpty(
              "clipboard-outline",
              "Belum ada tugas",
              "Ambil salah satu pesanan yang tersedia untuk mulai mengerjakan servis."
            )}
      </View>
    </View>
  );
}

const techStyles = StyleSheet.create({
  root: { gap: 16 },
  summaryRow: { flexDirection: "row", gap: 8 },
  summaryCard: {
    flex: 1,
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 16,
    paddingVertical: 12,
    paddingHorizontal: 10,
    gap: 2
  },
  summaryValue: { color: colors.navy, fontSize: 21, fontWeight: "800" },
  summaryLabel: { color: colors.muted, fontSize: 10, fontWeight: "600" },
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
  attachmentRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    flexShrink: 1
  },
  buttonDisabled: { opacity: 0.65 },
  progressRow: { flexDirection: "row", alignItems: "center", gap: 7 },
  progressText: { fontSize: 12, fontWeight: "700", flex: 1, lineHeight: 17 }
});
