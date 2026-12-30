import { useEffect, useState } from "react";
import { Pressable, ScrollView, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { colors, styles } from "../src/styles/acareStyles";

export default function Modul2DemoScreen() {
  const router = useRouter();
  const [count, setCount] = useState(0);
  const [activityMessage, setActivityMessage] = useState("Belum ada perubahan nilai.");

  // useEffect dijalankan setiap kali nilai count berubah.
  useEffect(() => {
    setActivityMessage(`Nilai counter terakhir diperbarui menjadi ${count}.`);
  }, [count]);

  return (
    <View style={styles.page}>
      <ScrollView contentContainerStyle={[styles.scrollContent, { padding: 20, gap: 16 }]}>
        <View style={styles.hero}>
          <View style={styles.heroCopy}>
            <Text style={styles.heroEyebrow}>ACARE · MODUL 2</Text>
            <Text style={styles.heroTitle}>Demo State, Hooks & Navigasi</Text>
            <Text style={styles.heroSubtitle}>
              Halaman tambahan untuk mendemonstrasikan useState, useEffect, dan Expo Router.
            </Text>
          </View>
          <View style={styles.heroIcon}>
            <Ionicons name="git-branch-outline" size={38} color="#A9D8FF" />
          </View>
        </View>

        <View style={styles.summaryCard}>
          <Text style={styles.sectionTitle}>1. useState dan useEffect</Text>
          <Text style={styles.sectionSubtitle}>
            Tekan tombol tambah untuk mengubah state. useEffect akan memperbarui pesan ketika count berubah.
          </Text>
          <Text style={{ color: colors.blue, fontSize: 42, fontWeight: "800", textAlign: "center", marginVertical: 8 }}>
            {count}
          </Text>
          <Text style={{ color: colors.muted, fontSize: 12, textAlign: "center" }}>{activityMessage}</Text>
          <Pressable style={styles.primaryButton} onPress={() => setCount((current) => current + 1)}>
            <Ionicons name="add-circle-outline" size={19} color="white" />
            <Text style={styles.primaryButtonText}>Tambah Counter</Text>
          </Pressable>
          <Pressable style={styles.secondaryButton} onPress={() => setCount(0)}>
            <Text style={styles.secondaryButtonText}>Reset Counter</Text>
          </Pressable>
        </View>

        <View style={styles.summaryCard}>
          <Text style={styles.sectionTitle}>2. Navigasi Expo Router</Text>
          <Text style={styles.sectionSubtitle}>
            Push membuka halaman detail, back kembali ke halaman sebelumnya, dan replace mengganti halaman saat ini dengan halaman utama.
          </Text>
          <Pressable
            style={styles.primaryButton}
            onPress={() => router.push({ pathname: "/detail", params: { count: String(count) } })}
          >
            <Ionicons name="arrow-forward-circle-outline" size={19} color="white" />
            <Text style={styles.primaryButtonText}>router.push() · Buka Detail</Text>
          </Pressable>
          <Pressable style={styles.secondaryButton} onPress={() => router.back()}>
            <Text style={styles.secondaryButtonText}>router.back() · Kembali</Text>
          </Pressable>
          <Pressable style={styles.secondaryButton} onPress={() => router.replace("/")}>
            <Text style={styles.secondaryButtonText}>router.replace() · Ke Beranda</Text>
          </Pressable>
        </View>

        <View style={styles.notice}>
          <Ionicons name="school-outline" size={20} color={colors.green} />
          <Text style={styles.noticeText}>
            Coba ubah counter, buka halaman detail, lalu gunakan tombol kembali. Semua fitur pemesanan ACare yang lama tetap tersedia di halaman utama.
          </Text>
        </View>
      </ScrollView>
    </View>
  );
}
