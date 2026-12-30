import { useCallback, useState } from "react";
import { useFocusEffect, useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { Pressable, ScrollView, Text, View } from "react-native";
import Loading from "../../src/components/Loading";
import ScreenHeader from "../../src/components/ScreenHeader";
import TechnicianCard from "../../src/components/TechnicianCard";
import { getFavorites, removeFavorite } from "../../src/services/favoriteService";
import { colors, styles as sharedStyles } from "../../src/styles/acareStyles";
import { technicianStyles as styles } from "../../src/styles/technicianStyles";
import type { Technician } from "../../src/types/technician";

export default function TechnicianFavoriteScreen() {
  const router = useRouter();
  const [favorites, setFavorites] = useState<Technician[]>([]);
  const [loading, setLoading] = useState(true);

  const loadFavorites = useCallback(async () => {
    setLoading(true);
    try {
      const savedFavorites = await getFavorites();
      setFavorites(savedFavorites);
    } finally {
      setLoading(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      void loadFavorites();
    }, [loadFavorites])
  );

  const handleRemove = async (technician: Technician) => {
    try {
      const nextFavorites = await removeFavorite(technician.id);
      setFavorites(nextFavorites);
    } catch {
      await loadFavorites();
    }
  };

  return (
    <View style={styles.page}>
      <ScreenHeader
        eyebrow="ACARE · TEKNISI"
        title="Teknisi Favorit"
        actionIcon="search"
        actionLabel="Cari teknisi"
        onAction={() => router.push("/technicians/search")}
      />
      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Daftar favorit saya</Text>
          <Text style={styles.sectionSubtitle}>
            Favorit disimpan secara lokal dengan AsyncStorage, jadi tetap ada setelah
            aplikasi ditutup.
          </Text>
        </View>

        {loading ? <Loading message="Memuat favorit..." /> : null}

        {!loading && favorites.length > 0 ? (
          <View style={styles.list}>
            {favorites.map((technician) => (
              <TechnicianCard
                key={technician.id}
                technician={technician}
                favorite
                onPress={() =>
                  router.push({
                    pathname: "/technicians/[id]",
                    params: { id: String(technician.id) }
                  })
                }
                onToggleFavorite={() => void handleRemove(technician)}
              />
            ))}
          </View>
        ) : null}

        {!loading && favorites.length === 0 ? (
          <View style={sharedStyles.emptyState}>
            <Ionicons name="heart-dislike-outline" size={34} color="#9AA7B6" />
            <Text style={sharedStyles.emptyTitle}>Belum ada favorit</Text>
            <Text style={sharedStyles.emptyText}>
              Simpan teknisi dari daftar atau hasil pencarian dengan menekan ikon
              hati.
            </Text>
            <Pressable
              onPress={() => router.push("/technicians/search")}
              style={sharedStyles.primaryButton}
            >
              <Ionicons name="search" size={18} color="white" />
              <Text style={sharedStyles.primaryButtonText}>Cari teknisi</Text>
            </Pressable>
          </View>
        ) : null}

        <Pressable
          onPress={() => router.push("/technicians")}
          style={sharedStyles.secondaryButton}
        >
          <Text style={sharedStyles.secondaryButtonText}>Kembali ke daftar teknisi</Text>
        </Pressable>

        <View style={sharedStyles.notice}>
          <Ionicons name="save-outline" size={20} color={colors.green} />
          <Text style={sharedStyles.noticeText}>
            Data favorit dibaca dan ditulis lewat fungsi async pada
            favoriteService.ts.
          </Text>
        </View>
      </ScrollView>
    </View>
  );
}
