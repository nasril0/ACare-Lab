import { useState } from "react";
import { Alert, Platform, Pressable, ScrollView, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import * as Notifications from "expo-notifications";
import {
  ANDROID_NOTIFICATION_CHANNEL_ID,
  ensureAndroidNotificationChannel
} from "../lib/notificationService";
import ScreenHeader from "../src/components/ScreenHeader";
import { colors } from "../src/styles/acareStyles";
import { notificationStyles as styles } from "../src/styles/notificationStyles";

export default function LocalNotificationScreen() {
  const [scheduledId, setScheduledId] = useState<string | null>(null);
  const [statusMessage, setStatusMessage] = useState(
    "Belum ada notifikasi yang dijadwalkan."
  );

  const showWebNotice = () => {
    Alert.alert(
      "Mode Web",
      "Notifikasi lokal hanya tersedia di perangkat iOS/Android."
    );
  };

  const ensureNotificationPermission = async () => {
    try {
      const current = await Notifications.getPermissionsAsync();
      if (current.status === "granted") {
        return true;
      }

      const requested = await Notifications.requestPermissionsAsync();
      if (requested.status === "granted") {
        return true;
      }
    } catch {
      // Ditangani oleh alert di bawah.
    }

    Alert.alert(
      "Izin notifikasi diperlukan",
      "Aktifkan izin notifikasi di pengaturan perangkat agar pengingat dapat muncul."
    );
    return false;
  };

  //  notifikasi instan (trigger: null).
  const triggerInstantNotification = async () => {
    if (Platform.OS === "web") {
      showWebNotice();
      return;
    }

    try {
      await ensureAndroidNotificationChannel();
      if (!(await ensureNotificationPermission())) {
        return;
      }

      await Notifications.scheduleNotificationAsync({
        content: {
          title: "Teknisi ACare Menuju Lokasi",
          body: "Teknisi ACare sedang dalam perjalanan ke alamat servis Anda.",
          sound: true,
          data: { screen: "/technicians" }
        },
        trigger: null
      });
    } catch (error) {
      Alert.alert(
        "Notifikasi gagal dikirim",
        error instanceof Error ? error.message : "Coba lagi."
      );
    }
  };

  // notifikasi tertunda 5 detik (TIME_INTERVAL).
  const scheduleDelayedNotification = async () => {
    if (Platform.OS === "web") {
      showWebNotice();
      return;
    }

    try {
      await ensureAndroidNotificationChannel();
      if (!(await ensureNotificationPermission())) {
        return;
      }

      const id = await Notifications.scheduleNotificationAsync({
        content: {
          title: "Pengingat Servis AC",
          body: "Unit AC Anda akan diservis tidak lama lagi. Siapkan akses untuk teknisi.",
          sound: true,
          data: { screen: "/local" }
        },
        trigger: {
          type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL,
          seconds: 5,
          repeats: false,
          channelId: ANDROID_NOTIFICATION_CHANNEL_ID
        }
      });

      setScheduledId(id);
      setStatusMessage(`Pengingat 5 detik dijadwalkan (ID: ${id}).`);
    } catch (error) {
      Alert.alert(
        "Pengingat gagal dijadwalkan",
        error instanceof Error ? error.message : "Coba lagi."
      );
    }
  };

  // alarm harian berulang pukul 09.00 (DAILY).
  const scheduleDailyReminder = async () => {
    if (Platform.OS === "web") {
      showWebNotice();
      return;
    }

    try {
      await ensureAndroidNotificationChannel();
      if (!(await ensureNotificationPermission())) {
        return;
      }

      const id = await Notifications.scheduleNotificationAsync({
        content: {
          title: "Waktunya Perawatan AC",
          body: "Jadwalkan cuci AC rutin agar AC tetap dingin sepanjang hari.",
          sound: true,
          data: { screen: "/local" }
        },
        trigger: {
          type: Notifications.SchedulableTriggerInputTypes.DAILY,
          hour: 9,
          minute: 0,
          channelId: ANDROID_NOTIFICATION_CHANNEL_ID
        }
      });

      setScheduledId(id);
      setStatusMessage(`Alarm harian 09.00 dijadwalkan (ID: ${id}).`);
    } catch (error) {
      Alert.alert(
        "Alarm harian gagal dijadwalkan",
        error instanceof Error ? error.message : "Coba lagi."
      );
    }
  };

  //batalkan notifikasi terjadwal berdasarkan ID-nya.
  const cancelScheduledAlert = async () => {
    if (Platform.OS === "web") {
      showWebNotice();
      return;
    }

    if (!scheduledId) {
      Alert.alert("Belum ada", "Tidak ada notifikasi terjadwal yang bisa dibatalkan.");
      return;
    }

    await Notifications.cancelScheduledNotificationAsync(scheduledId);
    setStatusMessage(`Notifikasi ${scheduledId} dibatalkan.`);
    setScheduledId(null);
    Alert.alert("Dibatalkan", "Pengingat terjadwal berhasil dibatalkan.");
  };

  //batalkan semua jadwal dan bersihkan tray notifikasi.
  const clearAllReminders = async () => {
    if (Platform.OS === "web") {
      showWebNotice();
      return;
    }

    await Notifications.cancelAllScheduledNotificationsAsync();
    await Notifications.dismissAllNotificationsAsync();
    setScheduledId(null);
    setStatusMessage("Semua jadwal dibatalkan dan tray notifikasi dibersihkan.");
    Alert.alert("Dibersihkan", "Semua pengingat terjadwal telah dihapus.");
  };

  return (
    <View style={styles.screen}>
      <ScreenHeader eyebrow="ACARE · NOTIFIKASI" title="Notifikasi Lokal" />
      <ScrollView
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.hero}>
          <Text style={styles.heroEyebrow}>PEMBERITAHUAN LOKAL & TERJADWAL</Text>
          <Text style={styles.heroTitle}>Uji notifikasi tanpa server</Text>
          <Text style={styles.heroSubtitle}>
            Notifikasi instan, tertunda, dan alarm harian dipicu langsung oleh
            perangkat.
          </Text>
        </View>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>Pemicu notifikasi</Text>
          <Pressable
            style={styles.primaryButton}
            onPress={() => void triggerInstantNotification()}
          >
            <Ionicons name="notifications-outline" size={18} color="white" />
            <Text style={styles.primaryButtonText}>Notifikasi Instan</Text>
          </Pressable>
          <Pressable
            style={styles.secondaryButton}
            onPress={() => void scheduleDelayedNotification()}
          >
            <Ionicons name="timer-outline" size={18} color={colors.blueDark} />
            <Text style={styles.secondaryButtonText}>Jadwalkan 5 Detik</Text>
          </Pressable>
          <Pressable
            style={styles.secondaryButton}
            onPress={() => void scheduleDailyReminder()}
          >
            <Ionicons name="alarm-outline" size={18} color={colors.blueDark} />
            <Text style={styles.secondaryButtonText}>Alarm Harian 09.00</Text>
          </Pressable>
        </View>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>Pengingat terjadwal</Text>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Notification ID terakhir</Text>
            <Text style={styles.tokenText}>{scheduledId ?? "Belum ada"}</Text>
          </View>
          <Text style={styles.note}>{statusMessage}</Text>
          <Pressable
            style={styles.dangerButton}
            onPress={() => void cancelScheduledAlert()}
          >
            <Ionicons name="close-circle-outline" size={18} color={colors.orange} />
            <Text style={styles.dangerButtonText}>Batalkan Pengingat Ini</Text>
          </Pressable>
          <Pressable
            style={styles.secondaryButton}
            onPress={() => void clearAllReminders()}
          >
            <Ionicons name="trash-outline" size={18} color={colors.blueDark} />
            <Text style={styles.secondaryButtonText}>
              Batalkan Semua & Bersihkan Tray
            </Text>
          </Pressable>
        </View>
      </ScrollView>
    </View>
  );
}
