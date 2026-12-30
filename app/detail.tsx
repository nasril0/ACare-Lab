import { Pressable, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useLocalSearchParams, useRouter } from "expo-router";
import { colors, styles } from "../src/styles/acareStyles";

export default function Modul2DetailScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ count?: string }>();
  const count = params.count ?? "0";

  return (
    <View style={[styles.page, { padding: 20, justifyContent: "center", gap: 16 }]}>
      <View style={styles.summaryCard}>
        <Ionicons name="document-text-outline" size={36} color={colors.blue} />
        <Text style={styles.sectionTitle}>Detail Demo Modul 2</Text>
        <Text style={styles.sectionSubtitle}>
          Halaman ini menerima parameter count dari router.push() melalui useLocalSearchParams().
        </Text>
        <Text style={{ color: colors.blue, fontSize: 40, fontWeight: "800", textAlign: "center", marginVertical: 10 }}>
          {count}
        </Text>
        <Text style={styles.sectionSubtitle}>Nilai counter yang dikirim dari halaman Demo Modul 2.</Text>
        <Pressable style={styles.primaryButton} onPress={() => router.back()}>
          <Ionicons name="arrow-back-outline" size={18} color="white" />
          <Text style={styles.primaryButtonText}>router.back() · Kembali</Text>
        </Pressable>
        <Pressable style={styles.secondaryButton} onPress={() => router.replace("/")}>
          <Text style={styles.secondaryButtonText}>router.replace() · Ke Beranda</Text>
        </Pressable>
      </View>
    </View>
  );
}
