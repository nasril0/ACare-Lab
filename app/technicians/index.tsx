import { useCallback, useEffect, useMemo, useState } from "react";
import { useFocusEffect, useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import {
  Pressable,
  RefreshControl,
  ScrollView,
  Text,
  View
} from "react-native";
import ErrorMessage from "../../src/components/ErrorMessage";
import Loading from "../../src/components/Loading";
import ScreenHeader from "../../src/components/ScreenHeader";
import StatCard from "../../src/components/StatCard";
import TechnicianCard from "../../src/components/TechnicianCard";
import { getFavorites, toggleFavorite } from "../../src/services/favoriteService";
import {
  getTechnicianStats,
  getTechnicians
} from "../../src/services/technicianService";
import { colors, styles as sharedStyles } from "../../src/styles/acareStyles";
import { technicianStyles as styles } from "../../src/styles/technicianStyles";
import type { Technician } from "../../src/types/technician";

export default function TechniciansScreen() {
  const router = useRouter();
  const [technicians, setTechnicians] = useState<Technician[]>([]);
  const [favorites, setFavorites] = useState<Technician[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async (mode: "initial" | "refresh" = "initial") => {
    if (mode === "refresh") {
      setRefreshing(true);
    } else {
      setLoading(true);
    }
    setError(null);

    try {
      const [list, savedFavorites] = await Promise.all([
        getTechnicians(),
        getFavorites()
      ]);
      setTechnicians(list);
      setFavorites(savedFavorites);
    } catch (loadError) {
      setError(
        loadError instanceof Error
          ? loadError.message
          : "Terjadi kesalahan yang tidak terduga."
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  useFocusEffect(
    useCallback(() => {
      let active = true;
      getFavorites()
        .then((savedFavorites) => {
          if (active) {
            setFavorites(savedFavorites);
          }
        })
        .catch(() => undefined);
      return () => {
        active = false;
      };
    }, [])
  );

  const favoriteIds = useMemo(
    () => new Set(favorites.map((technician) => technician.id)),
    [favorites]
  );

  const stats = getTechnicianStats(technicians, favorites);

  const handleToggleFavorite = async (technician: Technician) => {
    try {
      const nowFavorite = await toggleFavorite(technician);
      setFavorites((current) =>
        nowFavorite
          ? [technician, ...current.filter((item) => item.id !== technician.id)]
          : current.filter((item) => item.id !== technician.id)
      );
    } catch {
      setError("Gagal menyimpan favorit. Coba lagi.");
    }
  };

  return (
    <View style={styles.page}>
      <ScreenHeader
        eyebrow="ACARE · TEKNISI"
        title="Teknisi ACare"
        actionIcon="heart-outline"
        actionLabel="Buka favorit"
        onAction={() => router.push("/technicians/favorite")}
      />
      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => void load("refresh")}
            tintColor={colors.blue}
            colors={[colors.blue]}
          />
        }
      >
        <View style={sharedStyles.hero}>
          <View style={sharedStyles.heroCopy}>
            <Text style={sharedStyles.heroEyebrow}>ASYNCHRONOUS · API CALL</Text>
            <Text style={sharedStyles.heroTitle}>Temukan teknisi AC terbaik</Text>
            <Text style={sharedStyles.heroSubtitle}>
              Dibawah ini merupakan daftar teknisi AC yang merupakan mitra ACare.
            </Text>
          </View>
          <View style={sharedStyles.heroIcon}>
            <Ionicons name="people-outline" size={40} color="#A9D8FF" />
          </View>
        </View>

        <Pressable
          onPress={() => router.push("/technicians/search")}
          style={styles.searchShortcut}
        >
          <Ionicons name="search" size={18} color={colors.muted} />
          <Text style={styles.searchShortcutText}>Cari teknisi berdasarkan nama...</Text>
          <Ionicons name="chevron-forward" size={16} color={colors.muted} />
        </Pressable>

        <View style={styles.statsRow}>
          <StatCard
            icon="people-outline"
            label="Total teknisi"
            value={stats.total}
          />
          <StatCard
            icon="checkmark-circle-outline"
            label="Siap bertugas"
            value={stats.available}
            tone={{ color: colors.green, backgroundColor: colors.paleGreen }}
          />
          <StatCard
            icon="heart-outline"
            label="Favorit"
            value={stats.favorites}
            tone={{ color: colors.red, backgroundColor: "#FFECEF" }}
          />
        </View>

        {loading ? <Loading /> : null}

        {!loading && error ? (
          <ErrorMessage message={error} onRetry={() => void load()} />
        ) : null}

        {!loading && !error ? (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Teknisi mitra ACare</Text>
            <Text style={styles.sectionSubtitle}>
              Tekan kartu untuk melihat detail, atau tekan ikon hati untuk menyimpan
              ke favorit.
            </Text>
            {technicians.length > 0 ? (
              <View style={styles.list}>
                {technicians.map((technician) => (
                  <TechnicianCard
                    key={technician.id}
                    technician={technician}
                    favorite={favoriteIds.has(technician.id)}
                    onPress={() =>
                      router.push({
                        pathname: "/technicians/[id]",
                        params: { id: String(technician.id) }
                      })
                    }
                    onToggleFavorite={() => void handleToggleFavorite(technician)}
                  />
                ))}
              </View>
            ) : (
              <View style={sharedStyles.emptyState}>
                <Ionicons name="people-outline" size={34} color="#9AA7B6" />
                <Text style={sharedStyles.emptyTitle}>Belum ada teknisi</Text>
                <Text style={sharedStyles.emptyText}>
                  Tarik ke bawah untuk memuat ulang daftar teknisi.
                </Text>
              </View>
            )}
          </View>
        ) : null}

        <Pressable
          onPress={() => router.push("/technicians/favorite")}
          style={sharedStyles.secondaryButton}
        >
          <Text style={sharedStyles.secondaryButtonText}>Lihat teknisi favorit</Text>
        </Pressable>

        <View style={sharedStyles.notice}>
          <Ionicons name="information-circle-outline" size={20} color={colors.green} />
          <Text style={sharedStyles.noticeText}>
            Sumber data: dummyjson.com/users. Daftar dimuat dengan async/await dan
            retry, sedangkan pencarian memakai endpoint API dengan query.
          </Text>
        </View>
      </ScrollView>
    </View>
  );
}
