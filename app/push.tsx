import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Platform,
  Pressable,
  ScrollView,
  Text,
  View
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import * as Clipboard from "expo-clipboard";
import * as Notifications from "expo-notifications";
import { registerForPushNotificationsAsync } from "../lib/notificationService";
import ScreenHeader from "../src/components/ScreenHeader";
import { colors } from "../src/styles/acareStyles";
import { notificationStyles as styles } from "../src/styles/notificationStyles";

export default function PushTokenScreen() {
  const [expoPushToken, setExpoPushToken] = useState<string>("");
  const [permissionStatus, setPermissionStatus] = useState<string>("Belum dicek");
  const [loading, setLoading] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string>("");
  const isWeb = Platform.OS === "web";

  useEffect(() => {
    if (Platform.OS === "web") {
      setPermissionStatus("Tidak tersedia di web");
      return;
    }

    Notifications.getPermissionsAsync()
      .then(({ status }) => setPermissionStatus(status))
      .catch(() => setPermissionStatus("Gagal dicek"));
  }, []);

  // Modul 6 bagian 3.3–3.4 — ambil ExponentPushToken perangkat.
  const handleGetToken = async () => {
    setErrorMessage("");

    if (Platform.OS === "web") {
      setErrorMessage(
        "Notifikasi push hanya tersedia di aplikasi iOS/Android, bukan di web."
      );
      return;
    }

    setLoading(true);
    try {
      const token = await registerForPushNotificationsAsync();
      setExpoPushToken(token);
      Alert.alert(
        "Token didapat",
        "Tempel token ini di https://expo.dev/notifications untuk menguji push jarak jauh."
      );
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : String(error));
    } finally {
      try {
        const { status } = await Notifications.getPermissionsAsync();
        setPermissionStatus(status);
      } catch {
        // Status izin opsional; abaikan bila gagal dibaca.
      }
      setLoading(false);
    }
  };

  const copyToClipboard = async () => {
    if (!expoPushToken) return;
    await Clipboard.setStringAsync(expoPushToken);
    Alert.alert("Tersalin", "ExponentPushToken disalin ke clipboard.");
  };

  return (
    <View style={styles.screen}>
      <ScreenHeader eyebrow="ACARE · NOTIFIKASI" title="Push Token" />
      <ScrollView
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.hero}>
          <Text style={styles.heroEyebrow}>PEMBERITAHUAN PUSH JARAK JAUH</Text>
          <Text style={styles.heroTitle}>Ambil alamat perangkat Anda</Text>
          <Text style={styles.heroSubtitle}>
            ExponentPushToken unik dipakai server cloud untuk mengirim notifikasi
            ke perangkat ini.
          </Text>
        </View>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>ExponentPushToken</Text>

          {isWeb ? (
            <View
              style={[
                styles.infoRow,
                { backgroundColor: colors.paleOrange, borderColor: "#F0C98A" }
              ]}
            >
              <Text style={styles.infoLabel}>Mode web</Text>
              <Text style={styles.infoValue}>
                Notifikasi lokal dan push jarak jauh hanya tersedia di aplikasi
                iOS/Android. Buka proyek di perangkat fisik untuk mengambil
                ExponentPushToken.
              </Text>
            </View>
          ) : null}

          {errorMessage ? (
            <View
              style={[
                styles.infoRow,
                { backgroundColor: "#FDECEC", borderColor: "#F3C4C0" }
              ]}
            >
              <Text style={[styles.infoLabel, { color: colors.red }]}>
                Gagal mengambil token
              </Text>
              <Text style={styles.infoValue}>{errorMessage}</Text>
            </View>
          ) : null}

          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Token perangkat</Text>
            <Text style={styles.tokenText} numberOfLines={3} selectable>
              {expoPushToken || "Belum ada token. Tekan tombol di bawah."}
            </Text>
          </View>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Status izin notifikasi</Text>
            <Text style={styles.infoValue}>{permissionStatus}</Text>
          </View>

          {expoPushToken ? (
            <Pressable style={styles.secondaryButton} onPress={() => void copyToClipboard()}>
              <Ionicons name="copy-outline" size={18} color={colors.blueDark} />
              <Text style={styles.secondaryButtonText}>Salin Token</Text>
            </Pressable>
          ) : null}

          <Pressable
            style={[
              styles.primaryButton,
              (loading || isWeb) && { opacity: 0.6 }
            ]}
            onPress={() => void handleGetToken()}
            disabled={loading || isWeb}
          >
            {loading ? (
              <ActivityIndicator color="white" size="small" />
            ) : (
              <Ionicons name="key-outline" size={18} color="white" />
            )}
            <Text style={styles.primaryButtonText}>
              {isWeb
                ? "Tidak tersedia di web"
                : loading
                  ? "Mengambil token..."
                  : "Daftarkan Perangkat / Ambil Token"}
            </Text>
          </Pressable>
        </View>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>Cara menguji push jarak jauh</Text>
          <Text style={styles.cardSubtitle}>
            1. Salin ExponentPushToken di atas.{"\n"}
            2. Buka https://expo.dev/notifications di browser.{"\n"}
            3. Tempel token, isi judul dan isi notifikasi.{"\n"}
            4. Isi Data (JSON), misalnya: {"\n"}
            {'{"screen": "/technicians"}'}
            {"\n"}
            5. Tekan tombol kirim, lalu ketuk notifikasi yang masuk.
          </Text>
          <Text style={styles.note}>
            Tanpa data screen, aplikasi kembali ke beranda. Pengujian push Android
            memerlukan perangkat fisik dan kredensial FCM yang diunggah ke EAS.
          </Text>
        </View>
      </ScrollView>
    </View>
  );
}
