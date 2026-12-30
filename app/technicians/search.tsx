import { useCallback, useEffect, useMemo, useState } from "react";
import { useFocusEffect, useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import {
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View
} from "react-native";
import ErrorMessage from "../../src/components/ErrorMessage";
import Loading from "../../src/components/Loading";
import ScreenHeader from "../../src/components/ScreenHeader";
import TechnicianCard from "../../src/components/TechnicianCard";
import { getFavorites, toggleFavorite } from "../../src/services/favoriteService";
import { searchTechnicians } from "../../src/services/technicianService";
import { colors, styles as sharedStyles } from "../../src/styles/acareStyles";
import { technicianStyles as styles } from "../../src/styles/technicianStyles";
import type { Technician } from "../../src/types/technician";

export default function TechnicianSearchScreen() {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<Technician[]>([]);
  const [favorites, setFavorites] = useState<Technician[]>([]);
  const [loading, setLoading] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [retryKey, setRetryKey] = useState(0);

  useEffect(() => {
    const keyword = query.trim();

    if (!keyword) {
      setResults([]);
      setHasSearched(false);
      setLoading(false);
      setError(null);
      return;
    }

    let active = true;
    setLoading(true);
    setError(null);

    const timer = setTimeout(() => {
      searchTechnicians(keyword)
        .then((technicians) => {
          if (!active) {
            return;
          }
          setResults(technicians);
          setHasSearched(true);
        })
        .catch((searchError: unknown) => {
          if (!active) {
            return;
          }
          setError(
            searchError instanceof Error
              ? searchError.message
              : "Pencarian gagal. Coba lagi."
          );
        })
        .finally(() => {
          if (active) {
            setLoading(false);
          }
        });
    }, 450);

    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [query, retryKey]);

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

  const keyword = query.trim();

  return (
    <View style={styles.page}>
      <ScreenHeader
        eyebrow="ACARE · TEKNISI"
        title="Cari Teknisi"
        actionIcon="heart-outline"
        actionLabel="Buka favorit"
        onAction={() => router.push("/technicians/favorite")}
      />
      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.searchRow}>
          <View style={styles.searchInputWrap}>
            <Ionicons
              name="search"
              size={18}
              color={colors.muted}
              style={styles.searchIcon}
            />
            <TextInput
              value={query}
              onChangeText={setQuery}
              placeholder="Ketik nama teknisi, contoh: Emily"
              placeholderTextColor="#9AA7B6"
              autoCapitalize="none"
              autoCorrect={false}
              returnKeyType="search"
              style={styles.searchInput}
            />
          </View>
          {keyword ? (
            <Pressable
              accessibilityLabel="Bersihkan pencarian"
              onPress={() => setQuery("")}
              style={styles.favoriteButton}
            >
              <Ionicons name="close" size={18} color={colors.muted} />
            </Pressable>
          ) : null}
        </View>

        {!keyword ? (
          <View style={sharedStyles.emptyState}>
            <Ionicons name="search-outline" size={34} color="#9AA7B6" />
            <Text style={sharedStyles.emptyTitle}>Mulai pencarian</Text>
            <Text style={sharedStyles.emptyText}>
              Masukkan nama teknisi. Aplikasi akan memanggil endpoint pencarian API
              secara otomatis.
            </Text>
          </View>
        ) : null}

        {loading ? <Loading message="Mencari teknisi..." /> : null}

        {!loading && error ? (
          <ErrorMessage
            message={error}
            onRetry={() => setRetryKey((current) => current + 1)}
          />
        ) : null}

        {!loading && !error && hasSearched ? (
          <View style={styles.section}>
            <Text style={styles.resultInfo}>
              {results.length} teknisi ditemukan untuk "{keyword}"
            </Text>
            {results.length > 0 ? (
              <View style={styles.list}>
                {results.map((technician) => (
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
                <Ionicons name="person-remove-outline" size={34} color="#9AA7B6" />
                <Text style={sharedStyles.emptyTitle}>Teknisi tidak ditemukan</Text>
                <Text style={sharedStyles.emptyText}>
                  Coba kata kunci lain atau periksa ejaan nama teknisi.
                </Text>
              </View>
            )}
          </View>
        ) : null}

        {!loading && !error && !hasSearched && keyword ? (
          <View style={sharedStyles.notice}>
            <Ionicons name="information-circle-outline" size={20} color={colors.green} />
            <Text style={sharedStyles.noticeText}>
              Menunggu hasil pencarian...
            </Text>
          </View>
        ) : null}
      </ScrollView>
    </View>
  );
}
