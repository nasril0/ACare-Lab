// Modul 6 — Registrasi perangkat untuk notifikasi push jarak jauh.
// Alur mengikuti modul bagian 3.2–3.3:
// cek perangkat fisik -> channel Android -> izin -> ExponentPushToken.
import Constants from "expo-constants";
import * as Device from "expo-device";
import * as Notifications from "expo-notifications";
import { Platform } from "react-native";

export const ANDROID_NOTIFICATION_CHANNEL_ID = "default";

// Channel Android wajib ada sejak Android 8.0+ agar notifikasi lokal maupun
// push jarak jauh tampil dengan prioritas dan suara yang benar.
export async function ensureAndroidNotificationChannel(): Promise<void> {
  if (Platform.OS !== "android") {
    return;
  }

  await Notifications.setNotificationChannelAsync(
    ANDROID_NOTIFICATION_CHANNEL_ID,
    {
      name: "Notifikasi ACare",
      importance: Notifications.AndroidImportance.MAX,
      vibrationPattern: [0, 250, 250, 250],
      lightColor: "#1677D2",
      sound: "default"
    }
  );
}

export async function registerForPushNotificationsAsync(): Promise<string> {
  if (Platform.OS === "web") {
    throw new Error(
      "Notifikasi push hanya tersedia di aplikasi iOS/Android, bukan di web."
    );
  }

  // STEP 1: validasi perangkat fisik (emulator tidak punya token push).
  if (!Device.isDevice) {
    throw new Error(
      "Notifikasi push membutuhkan perangkat fisik. Emulator atau simulator tidak dapat mengambil ExponentPushToken."
    );
  }

  // STEP 2: channel notifikasi Android (wajib Android 8.0+).
  try {
    await ensureAndroidNotificationChannel();
  } catch (error) {
    const detail = error instanceof Error ? error.message : String(error);
    throw new Error(`Channel notifikasi Android gagal disiapkan: ${detail}`);
  }

  // STEP 3: izin notifikasi dari pengguna.
  const { status: existingStatus } = await Notifications.getPermissionsAsync();
  let finalStatus = existingStatus;

  if (existingStatus !== "granted") {
    const { status } = await Notifications.requestPermissionsAsync();
    finalStatus = status;
  }

  if (finalStatus !== "granted") {
    throw new Error(
      "Izin notifikasi ditolak. Aktifkan izin notifikasi ACare di pengaturan perangkat lalu coba lagi."
    );
  }

  // STEP 4: ambil ExponentPushToken unik perangkat.
  const projectId =
    Constants?.expoConfig?.extra?.eas?.projectId ??
    Constants?.easConfig?.projectId;

  if (!projectId) {
    throw new Error(
      "Project ID EAS belum tersedia. Pastikan extra.eas.projectId ada di app.json lalu jalankan ulang aplikasi."
    );
  }

  try {
    const pushTokenData = await Notifications.getExpoPushTokenAsync({
      projectId
    });
    console.log("ExponentPushToken:", pushTokenData.data);
    return pushTokenData.data;
  } catch (error) {
    const detail = error instanceof Error ? error.message : String(error);
    console.error("Gagal mendapatkan push token:", error);
    throw new Error(
      `ExponentPushToken gagal diambil: ${detail}. Pastikan perangkat terhubung internet, project EAS sudah benar, dan kredensial push (FCM/APNs) sudah dikonfigurasi.`
    );
  }
}
