import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useFocusEffect, useRouter } from "expo-router";
import {
  ActivityIndicator,
  Alert,
  Image,
  Pressable,
  RefreshControl,
  ScrollView,
  Text,
  TextInput,
  View
} from "react-native";
import { Ionicons, Feather } from "@expo/vector-icons";
import * as DocumentPicker from "expo-document-picker";
import * as Location from "expo-location";
import AccountSheet from "../src/components/AccountSheet";
import AdminOrders, {
  type AdminBookingAction
} from "../src/components/AdminOrders";
import CameraCaptureModal from "../src/components/CameraCaptureModal";
import TechnicianOrders from "../src/components/TechnicianOrders";
import { useAuth } from "../src/context/AuthContext";
import { services } from "../src/data/services";
import {
  claimBooking,
  createBooking,
  fetchBookings,
  updateBookingStatus
} from "../src/services/bookingService";
import type {
  DeviceAttachment,
  OrderLocation,
  ServiceBooking
} from "../src/types";
import { colors, styles } from "../src/styles/acareStyles";
import { deviceStyles } from "../src/styles/deviceStyles";
import {
  formatBookingCode,
  getBookingProgressMessage,
  getBookingStatusColors,
  getNextTechnicianStatus
} from "../src/utils/booking";

type HomeRole = "tamu" | "pelanggan" | "admin" | "teknisi";
type LoadMode = "initial" | "refresh" | "silent";

const formatScheduleDate = (date: Date) =>
  date.toLocaleDateString("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric"
  });

const buildScheduleDates = () => {
  const today = new Date();
  const shift = (days: number) => {
    const next = new Date(today);
    next.setDate(today.getDate() + days);
    return next;
  };

  return [
    { label: "Hari ini", value: formatScheduleDate(today) },
    { label: "Besok", value: formatScheduleDate(shift(1)) },
    { label: "Lusa", value: formatScheduleDate(shift(2)) }
  ];
};

const dates = buildScheduleDates();
const times = ["09.00", "11.00", "13.00", "15.00"];
const BOOKINGS_POLL_INTERVAL_MS = 10000;

const formatRupiah = (amount: number) =>
  `Rp${amount.toLocaleString("id-ID")}`;

const formatFileSize = (size?: number | null) => {
  if (!size) return "Ukuran tidak diketahui";
  if (size < 1024) return `${size} B`;
  if (size < 1024 * 1024) return `${(size / 1024).toFixed(1)} KB`;
  return `${(size / (1024 * 1024)).toFixed(1)} MB`;
};

const getErrorMessage = (error: unknown, fallback: string) => {
  if (error instanceof Error && error.message) {
    return error.message;
  }

  if (typeof error === "object" && error !== null && "message" in error) {
    const message = (error as { message?: unknown }).message;
    if (typeof message === "string" && message) {
      return message;
    }
  }

  return fallback;
};

const isMissingBookingTableError = (error: unknown) => {
  const message = getErrorMessage(error, "").toLowerCase();
  return (
    message.includes("service_bookings") &&
    (message.includes("does not exist") ||
      message.includes("schema cache") ||
      message.includes("could not find the table"))
  );
};

const isOldStatusConstraintError = (error: unknown) => {
  const message = getErrorMessage(error, "").toLowerCase();
  return (
    message.includes("service_bookings_status_check") ||
    (message.includes("check constraint") && message.includes("status"))
  );
};

export default function ACareHomeScreen() {
  const router = useRouter();
  const { user, signOut } = useAuth();
  const userId = user?.id ?? null;
  const role: HomeRole = !user
    ? "tamu"
    : user.user_metadata?.role === "admin"
      ? "admin"
      : user.user_metadata?.role === "teknisi"
        ? "teknisi"
        : "pelanggan";
  const accountName = String(
    user?.user_metadata?.name || user?.email?.split("@")[0] || "Pengguna ACare"
  );
  const accountEmail = user?.email ?? "";
  const technicianName = String(
    user?.user_metadata?.name || user?.email?.split("@")[0] || "Teknisi"
  );

  const [selectedServiceId, setSelectedServiceId] = useState(services[0].id);
  const [selectedDate, setSelectedDate] = useState(dates[1].value);
  const [selectedTime, setSelectedTime] = useState(times[1]);
  const [address, setAddress] = useState("");
  const [note, setNote] = useState("");
  const [customerName, setCustomerName] = useState("");
  const [orderLocation, setOrderLocation] = useState<OrderLocation | null>(null);
  const [locationLoading, setLocationLoading] = useState(false);
  const [attachment, setAttachment] = useState<DeviceAttachment | null>(null);
  const [cameraVisible, setCameraVisible] = useState(false);
  const [bookings, setBookings] = useState<ServiceBooking[]>([]);
  const [bookingsLoading, setBookingsLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [bookingBusyId, setBookingBusyId] = useState<string | null>(null);
  const [adminBusyAction, setAdminBusyAction] =
    useState<AdminBookingAction>(null);
  const [adminActionError, setAdminActionError] = useState<string | null>(null);
  const [creatingBooking, setCreatingBooking] = useState(false);
  const [accountSheetVisible, setAccountSheetVisible] = useState(false);
  const [signingOut, setSigningOut] = useState(false);
  const [confirmingSignOut, setConfirmingSignOut] = useState(false);
  const [signOutError, setSignOutError] = useState<string | null>(null);
  const bookingsOwnerRef = useRef<string | null>(null);
  const bookingsRevisionRef = useRef(0);
  const bookingsRequestIdRef = useRef(0);

  const selectedService = useMemo(
    () => services.find((service) => service.id === selectedServiceId) ?? services[0],
    [selectedServiceId]
  );

  const loadBookings = useCallback(
    async (mode: LoadMode = "initial") => {
      if (!userId) {
        bookingsOwnerRef.current = null;
        bookingsRequestIdRef.current += 1;
        setBookings([]);
        setBookingsLoading(false);
        setRefreshing(false);
        return;
      }

      let effectiveMode = mode;
      if (bookingsOwnerRef.current !== userId) {
        bookingsOwnerRef.current = userId;
        setBookings([]);
        effectiveMode = "initial";
      }

      const requestId = bookingsRequestIdRef.current + 1;
      bookingsRequestIdRef.current = requestId;
      const revisionAtStart = bookingsRevisionRef.current;

      if (effectiveMode === "initial") {
        setBookingsLoading(true);
      }
      if (effectiveMode === "refresh") {
        setRefreshing(true);
      }

      try {
        const data = await fetchBookings();
        // Abaikan respons lama yang kalah cepat dengan aksi lokal pengguna.
        if (
          requestId !== bookingsRequestIdRef.current ||
          bookingsOwnerRef.current !== userId ||
          revisionAtStart !== bookingsRevisionRef.current
        ) {
          return;
        }
        setBookings(data);
      } catch (error) {
        if (requestId !== bookingsRequestIdRef.current) {
          return;
        }
        if (effectiveMode !== "silent") {
          if (isMissingBookingTableError(error)) {
            Alert.alert(
              "Tabel pesanan belum ada",
              "Jalankan file supabase/service_bookings.sql di SQL Editor Supabase, lalu tarik ke bawah untuk memuat ulang."
            );
          } else {
            Alert.alert(
              "Gagal memuat pesanan",
              getErrorMessage(error, "Periksa koneksi internet lalu coba lagi.")
            );
          }
        }
      } finally {
        if (effectiveMode === "initial") {
          setBookingsLoading(false);
        }
        if (effectiveMode === "refresh") {
          setRefreshing(false);
        }
      }
    },
    [userId]
  );

  useFocusEffect(
    useCallback(() => {
      void loadBookings("initial");

      if (!userId) {
        return;
      }

      // Sinkronisasi senyap berkala selama beranda aktif.
      const intervalId = setInterval(() => {
        void loadBookings("silent");
      }, BOOKINGS_POLL_INTERVAL_MS);

      return () => {
        clearInterval(intervalId);
      };
    }, [loadBookings, userId])
  );

  useEffect(() => {
    if (userId) {
      return;
    }

    bookingsRevisionRef.current += 1;
    bookingsRequestIdRef.current += 1;
    bookingsOwnerRef.current = null;
    setBookings([]);
    setBookingsLoading(false);
    setRefreshing(false);
    setBookingBusyId(null);
    setAdminBusyAction(null);
    setAdminActionError(null);
    setCreatingBooking(false);
    setAccountSheetVisible(false);
    setSigningOut(false);
    setConfirmingSignOut(false);
    setSignOutError(null);
  }, [userId]);

  const handleRefresh = () => {
    if (!userId || refreshing) {
      return;
    }
    void loadBookings("refresh");
  };

  const goToLogin = () => {
    router.push({ pathname: "/modul4/login", params: { next: "/" } });
  };

  const resetOrderForm = () => {
    setSelectedServiceId(services[0].id);
    setSelectedDate(dates[1].value);
    setSelectedTime(times[1]);
    setAddress("");
    setNote("");
    setCustomerName("");
    setOrderLocation(null);
    setAttachment(null);
    setCameraVisible(false);
  };

  const openAccountSheet = () => {
    setConfirmingSignOut(false);
    setSignOutError(null);
    setAccountSheetVisible(true);
  };

  const closeAccountSheet = () => {
    if (signingOut) {
      return;
    }

    setAccountSheetVisible(false);
    setConfirmingSignOut(false);
    setSignOutError(null);
  };

  const requestSignOut = () => {
    if (signingOut) {
      return;
    }

    setSignOutError(null);
    setConfirmingSignOut(true);
  };

  const cancelSignOut = () => {
    if (signingOut) {
      return;
    }

    setConfirmingSignOut(false);
    setSignOutError(null);
  };

  const handleSignOut = async () => {
    if (signingOut) {
      return;
    }

    setSigningOut(true);
    setSignOutError(null);
    try {
      await signOut();
      resetOrderForm();
      bookingsOwnerRef.current = null;
      bookingsRevisionRef.current += 1;
      bookingsRequestIdRef.current += 1;
      setBookings([]);
      setBookingsLoading(false);
      setRefreshing(false);
      setBookingBusyId(null);
      setAdminBusyAction(null);
      setAdminActionError(null);
      setCreatingBooking(false);
      setLocationLoading(false);
      setConfirmingSignOut(false);
      setAccountSheetVisible(false);
    } catch (error) {
      setSignOutError(
        getErrorMessage(error, "Gagal keluar dari akun. Coba lagi.")
      );
    } finally {
      setSigningOut(false);
    }
  };

  const handleUseLocation = async () => {
    setLocationLoading(true);
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== "granted") {
        Alert.alert(
          "Izin lokasi ditolak",
          "Aktifkan izin lokasi di pengaturan untuk mengisi alamat secara otomatis."
        );
        return;
      }

      const current = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.Balanced
      });

      setOrderLocation({
        latitude: current.coords.latitude,
        longitude: current.coords.longitude,
        accuracy: current.coords.accuracy
      });

      try {
        const [place] = await Location.reverseGeocodeAsync({
          latitude: current.coords.latitude,
          longitude: current.coords.longitude
        });
        if (place) {
          const formatted = [place.street, place.district, place.city, place.region]
            .filter(Boolean)
            .join(", ");
          if (formatted) {
            setAddress(formatted);
          }
        }
      } catch {
        // Reverse geocode opsional; koordinat tetap tersimpan.
      }
    } catch (error) {
      Alert.alert(
        "Lokasi gagal diambil",
        getErrorMessage(error, "Gagal mengambil lokasi.")
      );
    } finally {
      setLocationLoading(false);
    }
  };

  const pickDocument = async () => {
    try {
      const result = await DocumentPicker.getDocumentAsync({ copyToCacheDirectory: true });
      if (result.canceled) {
        return;
      }

      const file = result.assets[0];
      if (!file) {
        return;
      }

      setAttachment({
        uri: file.uri,
        name: file.name,
        kind: "document",
        mimeType: file.mimeType ?? null,
        size: file.size ?? null
      });
    } catch (error) {
      Alert.alert(
        "File gagal dipilih",
        getErrorMessage(error, "Gagal memilih file.")
      );
    }
  };

  const handleCapturedPhoto = (uri: string) => {
    setAttachment({
      uri,
      name: "Foto kondisi AC",
      kind: "photo",
      mimeType: "image/jpeg",
      size: null
    });
  };

  const createOrder = async () => {
    if (!user) {
      Alert.alert(
        "Masuk terlebih dahulu",
        "Kamu perlu masuk ke akun ACare sebelum membuat pesanan servis.",
        [
          { text: "Batal", style: "cancel" },
          { text: "Masuk / Daftar", onPress: goToLogin }
        ]
      );
      return;
    }

    if (creatingBooking) {
      return;
    }

    if (!customerName.trim() || !address.trim()) {
      Alert.alert("Data belum lengkap", "Masukkan nama pelanggan dan alamat servis terlebih dahulu.");
      return;
    }

    setCreatingBooking(true);
    try {
      const created = await createBooking(user.id, {
        customer_name: customerName.trim(),
        service_name: selectedService.name,
        schedule: `${selectedDate} · ${selectedTime}`,
        address: address.trim(),
        note: note.trim() || null,
        location: orderLocation,
        attachment_name: attachment?.name ?? null
      });

      bookingsRevisionRef.current += 1;
      setBookings((currentBookings) => [created, ...currentBookings]);
      setCustomerName("");
      setAddress("");
      setNote("");
      setOrderLocation(null);
      setAttachment(null);
      Alert.alert(
        "Pesanan berhasil dibuat",
        `Pesanan ${created.service_name} sudah dikirim dan menunggu konfirmasi admin. Pantau statusnya di bagian Pesanan saya.`
      );
    } catch (error) {
      if (isMissingBookingTableError(error)) {
        Alert.alert(
          "Tabel pesanan belum ada",
          "Jalankan file supabase/service_bookings.sql di SQL Editor Supabase terlebih dahulu."
        );
      } else {
        Alert.alert(
          "Pesanan gagal dibuat",
          getErrorMessage(error, "Pesanan tidak dapat disimpan. Coba lagi.")
        );
      }
    } finally {
      setCreatingBooking(false);
    }
  };

  const handleAdminAdvance = async (booking: ServiceBooking) => {
    if (
      !user ||
      role !== "admin" ||
      bookingBusyId ||
      booking.status !== "Menunggu Konfirmasi"
    ) {
      return;
    }

    setAdminActionError(null);
    setBookingBusyId(booking.id);
    setAdminBusyAction("confirm");
    try {
      const updated = await updateBookingStatus(
        booking.id,
        booking.status,
        "Dikonfirmasi"
      );
      bookingsRevisionRef.current += 1;
      setBookings((currentBookings) =>
        currentBookings.map((item) => (item.id === updated.id ? updated : item))
      );
      Alert.alert(
        "Pesanan dikonfirmasi",
        `Pesanan ${updated.service_name} untuk ${updated.customer_name} sekarang dapat diambil teknisi.`
      );
    } catch (error) {
      setAdminActionError(
        getErrorMessage(error, "Pesanan gagal dikonfirmasi. Coba lagi beberapa saat.")
      );
      void loadBookings("silent");
    } finally {
      setBookingBusyId(null);
      setAdminBusyAction(null);
    }
  };

  const handleCancelBooking = async (booking: ServiceBooking) => {
    if (
      !user ||
      role !== "admin" ||
      bookingBusyId ||
      booking.status === "Selesai" ||
      booking.status === "Dibatalkan"
    ) {
      return;
    }

    setAdminActionError(null);
    setBookingBusyId(booking.id);
    setAdminBusyAction("cancel");
    try {
      const updated = await updateBookingStatus(
        booking.id,
        booking.status,
        "Dibatalkan"
      );
      bookingsRevisionRef.current += 1;
      setBookings((currentBookings) =>
        currentBookings.map((item) => (item.id === updated.id ? updated : item))
      );
      Alert.alert(
        "Pesanan dibatalkan",
        `Pesanan ${updated.service_name} untuk ${updated.customer_name} telah dibatalkan dan tidak dilanjutkan.`
      );
    } catch (error) {
      if (isOldStatusConstraintError(error)) {
        setAdminActionError(
          "Status Dibatalkan belum tersedia di database. Jalankan ulang file supabase/service_bookings.sql di SQL Editor Supabase, lalu coba batalkan lagi."
        );
      } else {
        setAdminActionError(
          getErrorMessage(error, "Pesanan gagal dibatalkan. Tarik ke bawah untuk memuat data terbaru.")
        );
      }
      void loadBookings("silent");
    } finally {
      setBookingBusyId(null);
      setAdminBusyAction(null);
    }
  };

  const handleClaimBooking = async (booking: ServiceBooking) => {
    if (!user || role !== "teknisi") {
      return;
    }

    setBookingBusyId(booking.id);
    try {
      const updated = await claimBooking(booking.id, user.id, technicianName);
      bookingsRevisionRef.current += 1;
      setBookings((currentBookings) =>
        currentBookings.map((item) => (item.id === updated.id ? updated : item))
      );
      Alert.alert(
        "Pesanan diambil",
        `Pesanan ${updated.service_name} untuk ${updated.customer_name} sekarang ada di Tugas saya.`
      );
    } catch (error) {
      Alert.alert(
        "Gagal mengambil pesanan",
        getErrorMessage(error, "Tarik ke bawah untuk memuat data terbaru.")
      );
      void loadBookings("silent");
    } finally {
      setBookingBusyId(null);
    }
  };

  const handleAdvanceBooking = async (booking: ServiceBooking) => {
    if (!user || role !== "teknisi") {
      return;
    }

    const nextStatus = getNextTechnicianStatus(booking.status);
    if (!nextStatus) {
      return;
    }

    setBookingBusyId(booking.id);
    try {
      const updated = await updateBookingStatus(
        booking.id,
        booking.status,
        nextStatus
      );
      bookingsRevisionRef.current += 1;
      setBookings((currentBookings) =>
        currentBookings.map((item) => (item.id === updated.id ? updated : item))
      );
      if (nextStatus === "Selesai") {
        Alert.alert(
          "Pekerjaan selesai",
          "Status pesanan sudah diperbarui menjadi Selesai."
        );
      }
    } catch (error) {
      Alert.alert(
        "Gagal memperbarui status",
        getErrorMessage(error, "Tarik ke bawah untuk memuat data terbaru.")
      );
      void loadBookings("silent");
    } finally {
      setBookingBusyId(null);
    }
  };

  const renderServiceCard = (
    service: (typeof services)[number],
    selectable: boolean
  ) => {
    const selected = selectable && selectedServiceId === service.id;
    const content = (
      <>
        <View style={styles.serviceIcon}>
          <Feather name={service.icon as any} size={22} color={colors.blue} />
        </View>
        <View style={styles.serviceCopy}>
          <Text style={styles.serviceName}>{service.name}</Text>
          <Text style={styles.serviceDescription}>{service.description}</Text>
          <Text style={styles.serviceMeta}>{service.duration} · {service.category}</Text>
        </View>
        <View style={{ alignItems: "flex-end", gap: 7 }}>
          <Text style={styles.price}>{formatRupiah(service.price)}</Text>
          {selectable && (
            <Ionicons
              name={selected ? "checkmark-circle" : "ellipse-outline"}
              size={21}
              color={selected ? colors.blue : "#A8B4C2"}
            />
          )}
        </View>
      </>
    );

    if (!selectable) {
      return (
        <View key={service.id} style={styles.serviceCard}>
          {content}
        </View>
      );
    }

    return (
      <Pressable
        key={service.id}
        onPress={() => setSelectedServiceId(service.id)}
        style={[styles.serviceCard, selected && styles.serviceCardSelected]}
      >
        {content}
      </Pressable>
    );
  };

  const renderBookingCard = (booking: ServiceBooking) => {
    const statusColor = getBookingStatusColors(booking.status);
    const isFinished = booking.status === "Selesai";
    const isCancelled = booking.status === "Dibatalkan";
    const showTechnician =
      Boolean(booking.technician_name) &&
      booking.status !== "Menunggu Konfirmasi" &&
      booking.status !== "Dikonfirmasi";

    return (
      <View key={booking.id} style={styles.statusCard}>
        <View style={styles.summaryRow}>
          <Text style={styles.orderId}>{formatBookingCode(booking.id)}</Text>
          <View style={[styles.statusPill, { backgroundColor: statusColor.backgroundColor }]}>
            <Text style={[styles.statusPillText, { color: statusColor.color }]}>
              {booking.status}
            </Text>
          </View>
        </View>
        <Text style={styles.orderTitle}>{booking.service_name}</Text>
        <View style={styles.summaryRow}>
          <Text style={styles.summaryLabel}>Jadwal</Text>
          <Text style={styles.summaryValue}>{booking.schedule || "-"}</Text>
        </View>
        <View style={styles.summaryRow}>
          <Text style={styles.summaryLabel}>Alamat</Text>
          <Text style={[styles.summaryValue, { maxWidth: "72%" }]}>{booking.address}</Text>
        </View>
        {booking.note ? (
          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>Catatan</Text>
            <Text style={[styles.summaryValue, { maxWidth: "72%" }]}>{booking.note}</Text>
          </View>
        ) : null}
        {booking.location ? (
          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>Lokasi</Text>
            <Text style={[styles.summaryValue, { maxWidth: "72%" }]}>
              {booking.location.latitude.toFixed(5)}, {booking.location.longitude.toFixed(5)}
            </Text>
          </View>
        ) : null}
        {booking.attachment_name ? (
          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>Lampiran</Text>
            <View style={deviceStyles.orderAttachment}>
              <Ionicons name="document-attach-outline" size={14} color={colors.blueDark} />
              <Text style={[styles.summaryValue, { maxWidth: "60%" }]} numberOfLines={1}>
                {booking.attachment_name}
              </Text>
            </View>
          </View>
        ) : null}
        {showTechnician && (
          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>Teknisi</Text>
            <Text style={styles.summaryValue}>{booking.technician_name}</Text>
          </View>
        )}
        <View style={styles.divider} />
        <View style={styles.infoRow}>
          <Ionicons
            name={
              isFinished
                ? "checkmark-circle"
                : isCancelled
                  ? "close-circle"
                  : "time-outline"
            }
            size={17}
            color={statusColor.color}
          />
          <Text style={[styles.infoText, { color: statusColor.color }]}>
            {getBookingProgressMessage(booking, "pelanggan")}
          </Text>
        </View>
      </View>
    );
  };

  const heroTitle =
    role === "admin"
      ? "Panel Admin ACare"
      : role === "teknisi"
        ? "Panel Teknisi ACare"
        : "AC dingin, hati tenang.";
  const heroSubtitle =
    role === "tamu"
      ? "Lihat layanan dan harga servis ACare. Masuk untuk mulai memesan teknisi."
      : role === "admin"
        ? "Kelola pesanan, pantau jadwal, dan perbarui status servis pelanggan."
        : role === "teknisi"
          ? "Ambil pesanan yang sudah dikonfirmasi dan perbarui progres pengerjaan."
          : "Pesan teknisi AC profesional tanpa repot. Pilih layanan dan jadwalkan sekarang.";
  const roleLabel =
    role === "tamu"
      ? "Tamu"
      : role === "admin"
        ? "Admin"
        : role === "teknisi"
          ? "Teknisi"
          : "Pelanggan";
  const roleIcon =
    role === "admin"
      ? "shield-checkmark-outline"
      : role === "teknisi"
        ? "construct-outline"
        : "person-outline";

  return (
    <View style={styles.page}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        refreshControl={
          role !== "tamu" ? (
            <RefreshControl
              refreshing={refreshing}
              onRefresh={handleRefresh}
              tintColor={colors.blue}
              colors={[colors.blue]}
            />
          ) : undefined
        }
      >
        <View style={styles.header}>
          <View style={styles.headerTop}>
            <View style={styles.brandRow}>
              <View style={styles.logo}>
                <Ionicons name="snow" size={27} color="white" />
              </View>
              <View style={styles.brandCopy}>
                <Text style={styles.brandName}>ACare</Text>
                <Text style={styles.brandTagline}>Solusi AC, nyaman setiap hari</Text>
              </View>
            </View>
            {role === "tamu" ? (
              <View style={styles.roleButton}>
                <Ionicons name={roleIcon} size={16} color={colors.blue} />
                <Text style={styles.roleButtonText}>{roleLabel}</Text>
              </View>
            ) : (
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={`Akun ${roleLabel}`}
                accessibilityHint="Melihat rincian akun dan opsi keluar"
                hitSlop={6}
                onPress={openAccountSheet}
                style={({ pressed }) => [
                  styles.roleButton,
                  pressed && styles.roleButtonPressed
                ]}
              >
                <Ionicons name={roleIcon} size={16} color={colors.blue} />
                <Text style={styles.roleButtonText}>{roleLabel}</Text>
                <Ionicons name="chevron-down" size={13} color={colors.muted} />
              </Pressable>
            )}
          </View>
        </View>

        <View style={styles.content}>
          <View style={styles.hero}>
            <View style={styles.heroCopy}>
              <Text style={styles.heroEyebrow}>ACARE HOME SERVICE</Text>
              <Text style={styles.heroTitle}>{heroTitle}</Text>
              <Text style={styles.heroSubtitle}>{heroSubtitle}</Text>
            </View>
            <View style={styles.heroIcon}>
              <Ionicons
                name={
                  role === "admin"
                    ? "clipboard-outline"
                    : role === "teknisi"
                      ? "construct-outline"
                      : "snow-outline"
                }
                size={46}
                color="#A9D8FF"
              />
            </View>
          </View>

          <View style={styles.section}>
            <View>
              <Text style={styles.sectionTitle}>Menu</Text>
              <Text style={styles.sectionSubtitle}>
                {role === "tamu"
                  ? "Lihat daftar teknisi ACare yang siap melayani."
                  : "Akses cepat ke layanan ACare lainnya."}
              </Text>
            </View>
            <Pressable
              onPress={() => router.push("/technicians")}
              style={styles.primaryButton}
            >
              <Ionicons name="people-outline" size={18} color="white" />
              <Text style={styles.primaryButtonText}>Teknisi ACare</Text>
            </Pressable>
            {role !== "tamu" && (
              <View style={styles.menuGrid}>
                <Pressable
                  onPress={() => router.push("/modul4" as any)}
                  style={styles.menuCard}
                >
                  <View style={styles.menuCardTop}>
                    <View style={[styles.menuIcon, { backgroundColor: colors.paleBlue }]}>
                      <Ionicons name="cloud-outline" size={19} color={colors.blue} />
                    </View>
                    <Ionicons name="chevron-forward" size={16} color="#A8B4C2" />
                  </View>
                  <Text style={styles.menuCardTitle}>Akun & Pesanan Cloud</Text>
                  <Text style={styles.menuCardText}>Masuk dan kelola pesanan cloud</Text>
                </Pressable>

                <Pressable
                  onPress={() => router.push("/local")}
                  style={styles.menuCard}
                >
                  <View style={styles.menuCardTop}>
                    <View style={[styles.menuIcon, { backgroundColor: colors.paleOrange }]}>
                      <Ionicons name="alarm-outline" size={19} color={colors.orange} />
                    </View>
                    <Ionicons name="chevron-forward" size={16} color="#A8B4C2" />
                  </View>
                  <Text style={styles.menuCardTitle}>Pengingat Servis</Text>
                  <Text style={styles.menuCardText}>Notifikasi lokal & alarm harian</Text>
                </Pressable>

                <Pressable
                  onPress={() => router.push("/push")}
                  style={styles.menuCard}
                >
                  <View style={styles.menuCardTop}>
                    <View style={[styles.menuIcon, { backgroundColor: colors.paleGreen }]}>
                      <Ionicons name="paper-plane-outline" size={19} color={colors.green} />
                    </View>
                    <Ionicons name="chevron-forward" size={16} color="#A8B4C2" />
                  </View>
                  <Text style={styles.menuCardTitle}>Notifikasi Push</Text>
                  <Text style={styles.menuCardText}>Ambil token push perangkat</Text>
                </Pressable>

                <Pressable
                  onPress={() => router.push("/modul2")}
                  style={styles.menuCard}
                >
                  <View style={styles.menuCardTop}>
                    <View style={[styles.menuIcon, { backgroundColor: "#EEF2F7" }]}>
                      <Ionicons name="git-branch-outline" size={19} color={colors.navy} />
                    </View>
                    <Ionicons name="chevron-forward" size={16} color="#A8B4C2" />
                  </View>
                  <Text style={styles.menuCardTitle}>State & Navigasi</Text>
                  <Text style={styles.menuCardText}>Demo state, effect, dan router</Text>
                </Pressable>
              </View>
            )}
          </View>

          {role === "tamu" && (
            <>
              <View style={styles.section}>
                <View>
                  <Text style={styles.sectionTitle}>Layanan & harga</Text>
                  <Text style={styles.sectionSubtitle}>
                    Daftar layanan ACare beserta estimasi harganya.
                  </Text>
                </View>
                {services.map((service) => renderServiceCard(service, false))}
              </View>

              <View style={styles.loginCard}>
                <View style={styles.loginIcon}>
                  <Ionicons name="lock-closed-outline" size={24} color={colors.blue} />
                </View>
                <Text style={styles.loginTitle}>Masuk untuk memesan</Text>
                <Text style={styles.loginText}>
                  Pilih layanan dan jadwalkan servis setelah masuk ke akun ACare.
                  Pesananmu bisa dipantau di beranda dan ditangani teknisi.
                </Text>
                <Pressable
                  style={[styles.primaryButton, styles.loginButton]}
                  onPress={goToLogin}
                >
                  <Ionicons name="log-in-outline" size={18} color="white" />
                  <Text style={styles.primaryButtonText}>Masuk / Daftar</Text>
                </Pressable>
              </View>
            </>
          )}

          {role === "pelanggan" && (
            <>
              <View style={styles.section}>
                <View>
                  <Text style={styles.sectionTitle}>Pilih layanan AC</Text>
                  <Text style={styles.sectionSubtitle}>Pilih layanan yang sesuai dengan kebutuhanmu.</Text>
                </View>
                {services.map((service) => renderServiceCard(service, true))}
              </View>

              <View style={styles.section}>
                <View>
                  <Text style={styles.sectionTitle}>Jadwalkan servis</Text>
                  <Text style={styles.sectionSubtitle}>Pilih tanggal dan jam yang kamu inginkan.</Text>
                </View>
                <Text style={styles.fieldLabel}>Tanggal servis</Text>
                <View style={styles.chipsRow}>
                  {dates.map((date) => {
                    const selected = selectedDate === date.value;
                    return (
                      <Pressable
                        key={date.value}
                        onPress={() => setSelectedDate(date.value)}
                        style={[styles.chip, selected && styles.chipSelected]}
                      >
                        <Text style={[styles.chipText, selected && styles.chipTextSelected]}>{date.label}</Text>
                        <Text style={[styles.chipText, selected && styles.chipTextSelected, { marginTop: 3 }]}>{date.value}</Text>
                      </Pressable>
                    );
                  })}
                </View>
                <Text style={styles.fieldLabel}>Jam servis</Text>
                <View style={styles.chipsRow}>
                  {times.map((time) => {
                    const selected = selectedTime === time;
                    return (
                      <Pressable
                        key={time}
                        onPress={() => setSelectedTime(time)}
                        style={[styles.chip, selected && styles.chipSelected]}
                      >
                        <Text style={[styles.chipText, selected && styles.chipTextSelected]}>{time}</Text>
                      </Pressable>
                    );
                  })}
                </View>
              </View>

              <View style={styles.section}>
                <View>
                  <Text style={styles.sectionTitle}>Informasi pelanggan</Text>
                  <Text style={styles.sectionSubtitle}>Isi data agar teknisi dapat menemukan lokasimu.</Text>
                </View>
                <View>
                  <Text style={styles.fieldLabel}>Nama pelanggan</Text>
                  <TextInput
                    value={customerName}
                    onChangeText={setCustomerName}
                    placeholder="Contoh: Andi Pratama"
                    placeholderTextColor="#9AA7B6"
                    style={styles.input}
                  />
                </View>
                <View>
                  <Text style={styles.fieldLabel}>Alamat lengkap</Text>
                  <TextInput
                    value={address}
                    onChangeText={setAddress}
                    placeholder="Nama jalan, nomor rumah, kecamatan..."
                    placeholderTextColor="#9AA7B6"
                    style={styles.input}
                  />
                  <View style={[deviceStyles.locationRow, { marginTop: 8 }]}>
                    <Pressable
                      disabled={locationLoading}
                      onPress={() => void handleUseLocation()}
                      style={deviceStyles.locationButton}
                    >
                      {locationLoading ? (
                        <ActivityIndicator size="small" color={colors.blueDark} />
                      ) : (
                        <Ionicons name="location-outline" size={14} color={colors.blueDark} />
                      )}
                      <Text style={deviceStyles.locationButtonText}>
                        {locationLoading ? "Mencari lokasi..." : "Gunakan lokasi saya"}
                      </Text>
                    </Pressable>
                  </View>
                  {orderLocation && (
                    <Text style={deviceStyles.hintText}>
                      {orderLocation.latitude.toFixed(5)}, {orderLocation.longitude.toFixed(5)}
                      {orderLocation.accuracy
                        ? ` · akurasi ±${Math.round(orderLocation.accuracy)} m`
                        : ""}
                    </Text>
                  )}
                </View>
                <View>
                  <Text style={styles.fieldLabel}>Catatan tambahan (opsional)</Text>
                  <TextInput
                    value={note}
                    onChangeText={setNote}
                    placeholder="Contoh: AC di kamar lantai 2"
                    placeholderTextColor="#9AA7B6"
                    multiline
                    style={[styles.input, styles.inputMultiline]}
                  />
                </View>
              </View>

              <View style={styles.section}>
                <View>
                  <Text style={styles.sectionTitle}>Lampiran (opsional)</Text>
                  <Text style={styles.sectionSubtitle}>
                    Tambahkan dokumen atau foto kondisi AC untuk mempermudah teknisi.
                  </Text>
                </View>
                <View style={deviceStyles.pickerRow}>
                  <Pressable style={deviceStyles.pickerButton} onPress={() => void pickDocument()}>
                    <Ionicons name="document-attach-outline" size={16} color={colors.blueDark} />
                    <Text style={deviceStyles.pickerButtonText}>Pilih file</Text>
                  </Pressable>
                  <Pressable
                    style={deviceStyles.pickerButton}
                    onPress={() => setCameraVisible(true)}
                  >
                    <Ionicons name="camera-outline" size={16} color={colors.blueDark} />
                    <Text style={deviceStyles.pickerButtonText}>Foto kondisi AC</Text>
                  </Pressable>
                </View>
                {attachment && (
                  <View style={deviceStyles.attachmentCard}>
                    {attachment.kind === "photo" ? (
                      <Image
                        source={{ uri: attachment.uri }}
                        style={deviceStyles.attachmentImage}
                      />
                    ) : (
                      <View style={deviceStyles.attachmentThumb}>
                        <Ionicons name="document-text-outline" size={20} color={colors.blue} />
                      </View>
                    )}
                    <View style={deviceStyles.attachmentCopy}>
                      <Text style={deviceStyles.attachmentName} numberOfLines={1}>
                        {attachment.name}
                      </Text>
                      <Text style={deviceStyles.attachmentMeta}>
                        {attachment.kind === "photo"
                          ? "Foto kondisi AC"
                          : formatFileSize(attachment.size)}
                      </Text>
                    </View>
                    <Pressable
                      accessibilityLabel="Hapus lampiran"
                      onPress={() => setAttachment(null)}
                      style={deviceStyles.removeButton}
                    >
                      <Ionicons name="close" size={16} color={colors.muted} />
                    </Pressable>
                  </View>
                )}
              </View>

              <View style={styles.summaryCard}>
                <Text style={styles.sectionTitle}>Ringkasan pesanan</Text>
                <View style={styles.summaryRow}>
                  <Text style={styles.summaryLabel}>Layanan</Text>
                  <Text style={styles.summaryValue}>{selectedService.name}</Text>
                </View>
                <View style={styles.summaryRow}>
                  <Text style={styles.summaryLabel}>Jadwal</Text>
                  <Text style={styles.summaryValue}>{selectedDate} · {selectedTime}</Text>
                </View>
                <View style={styles.summaryRow}>
                  <Text style={styles.summaryLabel}>Estimasi biaya</Text>
                  <Text style={[styles.summaryValue, { color: colors.blue, fontSize: 16 }]}>
                    {formatRupiah(selectedService.price)}
                  </Text>
                </View>
                <Pressable
                  style={[styles.primaryButton, creatingBooking && { opacity: 0.65 }]}
                  onPress={() => void createOrder()}
                  disabled={creatingBooking}
                >
                  {creatingBooking ? (
                    <ActivityIndicator size="small" color="white" />
                  ) : (
                    <Ionicons name="calendar-outline" size={18} color="white" />
                  )}
                  <Text style={styles.primaryButtonText}>
                    {creatingBooking ? "Menyimpan Pesanan..." : "Buat Pesanan Servis"}
                  </Text>
                </Pressable>
                <Text style={{ color: colors.muted, fontSize: 10, lineHeight: 15 }}>
                  * Harga merupakan estimasi dan dapat berubah setelah pemeriksaan teknisi.
                </Text>
              </View>
            </>
          )}

          {role === "admin" && (
            <View style={styles.notice}>
              <Ionicons name="information-circle-outline" size={20} color={colors.green} />
              <Text style={styles.noticeText}>
                Konfirmasi pesanan baru agar teknisi dapat mengambilnya, atau batalkan
                pesanan yang tidak dilanjutkan. Status diperbarui otomatis.
              </Text>
            </View>
          )}

          {role === "teknisi" && (
            <View style={styles.section}>
              <View>
                <Text style={styles.sectionTitle}>Pesanan untuk teknisi</Text>
                <Text style={styles.sectionSubtitle}>
                  Ambil pesanan yang tersedia, lalu perbarui status pengerjaannya.
                </Text>
              </View>
              <TechnicianOrders
                bookings={bookings}
                currentUserId={user?.id ?? ""}
                loading={bookingsLoading}
                busyBookingId={bookingBusyId}
                onClaim={(booking) => void handleClaimBooking(booking)}
                onAdvance={(booking) => void handleAdvanceBooking(booking)}
              />
            </View>
          )}

          {role === "admin" && (
            <View style={styles.section}>
              <View>
                <Text style={styles.sectionTitle}>Pesanan pelanggan</Text>
                <Text style={styles.sectionSubtitle}>
                  Ringkasan pesanan masuk, diproses, selesai, dan dibatalkan.
                  Data disegarkan otomatis setiap 10 detik.
                </Text>
              </View>
              <AdminOrders
                bookings={bookings}
                loading={bookingsLoading}
                busyBookingId={bookingBusyId}
                busyAction={adminBusyAction}
                errorMessage={adminActionError}
                onDismissError={() => setAdminActionError(null)}
                onConfirm={(booking) => void handleAdminAdvance(booking)}
                onCancel={(booking) => void handleCancelBooking(booking)}
              />
            </View>
          )}

          {role === "pelanggan" && (
            <View style={styles.section}>
              <View>
                <Text style={styles.sectionTitle}>Pesanan saya</Text>
                <Text style={styles.sectionSubtitle}>
                  Pantau perkembangan layanan yang telah kamu pesan.
                </Text>
              </View>
              {bookingsLoading && bookings.length === 0 ? (
                <View style={styles.loadingBox}>
                  <ActivityIndicator size="small" color={colors.blue} />
                  <Text style={styles.loadingText}>Memuat pesanan...</Text>
                </View>
              ) : bookings.length > 0 ? (
                bookings.map(renderBookingCard)
              ) : (
                <View style={styles.emptyState}>
                  <Ionicons name="receipt-outline" size={34} color="#9AA7B6" />
                  <Text style={styles.emptyTitle}>Belum ada pesanan</Text>
                  <Text style={styles.emptyText}>
                    Pesanan yang kamu buat akan muncul di bagian ini.
                  </Text>
                </View>
              )}
            </View>
          )}

          <View style={styles.footer}>
            <Text style={styles.footerText}>ACare</Text>
            <Text style={styles.footerText}></Text>
          </View>
        </View>
      </ScrollView>
      <CameraCaptureModal
        visible={cameraVisible}
        onClose={() => setCameraVisible(false)}
        onCaptured={handleCapturedPhoto}
      />
      {role !== "tamu" && (
        <AccountSheet
          visible={accountSheetVisible}
          name={accountName}
          email={accountEmail}
          role={role}
          signingOut={signingOut}
          confirmingSignOut={confirmingSignOut}
          signOutError={signOutError}
          onClose={closeAccountSheet}
          onRequestSignOut={requestSignOut}
          onCancelSignOut={cancelSignOut}
          onConfirmSignOut={() => void handleSignOut()}
        />
      )}
    </View>
  );
}
