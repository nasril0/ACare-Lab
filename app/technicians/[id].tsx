import { useCallback, useEffect, useState } from "react";
import { useFocusEffect, useLocalSearchParams, useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import * as Contacts from "expo-contacts";
import { ActivityIndicator, Alert, Image, Pressable, ScrollView, Text, View } from "react-native";
import ErrorMessage from "../../src/components/ErrorMessage";
import Loading from "../../src/components/Loading";
import ScreenHeader from "../../src/components/ScreenHeader";
import {
  isFavorite as checkFavorite,
  toggleFavorite
} from "../../src/services/favoriteService";
import { getTechnicianById } from "../../src/services/technicianService";
import { colors, styles as sharedStyles } from "../../src/styles/acareStyles";
import { technicianStyles as styles } from "../../src/styles/technicianStyles";
import type { Technician } from "../../src/types/technician";

type InfoRowProps = {
  label: string;
  value: string;
};

function InfoRow({ label, value }: InfoRowProps) {
  return (
    <View style={styles.infoRow}>
      <Text style={styles.infoLabel}>{label}</Text>
      <Text style={styles.infoValue}>{value}</Text>
    </View>
  );
}

export default function TechnicianDetailScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ id?: string | string[] }>();
  const rawId = Array.isArray(params.id) ? params.id[0] : params.id;
  const technicianId = Number(rawId);

  const [technician, setTechnician] = useState<Technician | null>(null);
  const [favorite, setFavorite] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [retryKey, setRetryKey] = useState(0);
  const [savingContact, setSavingContact] = useState(false);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError(null);

    getTechnicianById(technicianId)
      .then((data) => {
        if (active) {
          setTechnician(data);
        }
      })
      .catch((detailError: unknown) => {
        if (active) {
          setError(
            detailError instanceof Error
              ? detailError.message
              : "Gagal memuat detail teknisi."
          );
        }
      })
      .finally(() => {
        if (active) {
          setLoading(false);
        }
      });

    return () => {
      active = false;
    };
  }, [technicianId, retryKey]);

  useFocusEffect(
    useCallback(() => {
      let active = true;
      checkFavorite(technicianId)
        .then((result) => {
          if (active) {
            setFavorite(result);
          }
        })
        .catch(() => undefined);
      return () => {
        active = false;
      };
    }, [technicianId])
  );

  const handleToggleFavorite = async () => {
    if (!technician) {
      return;
    }

    try {
      const nowFavorite = await toggleFavorite(technician);
      setFavorite(nowFavorite);
    } catch {
      setError("Gagal menyimpan favorit. Coba lagi.");
    }
  };

  const handleSaveContact = async () => {
    if (!technician) {
      return;
    }

    setSavingContact(true);
    try {
      const permission = await Contacts.requestPermissionsAsync();
      if (!permission.granted) {
        Alert.alert(
          "Izin kontak ditolak",
          "Aktifkan izin kontak untuk menyimpan data teknisi ke perangkat."
        );
        return;
      }

      const [firstName, ...rest] = technician.name.split(" ");
      await Contacts.Contact.create({
        givenName: firstName,
        familyName: rest.join(" ") || undefined,
        company: technician.company,
        phones: technician.phone ? [{ label: "mobile", number: technician.phone }] : [],
        emails: technician.email ? [{ label: "work", address: technician.email }] : []
      });

      Alert.alert(
        "Kontak tersimpan",
        `${technician.name} berhasil ditambahkan ke kontak perangkat.`
      );
    } catch (saveError) {
      const message =
        saveError instanceof Error ? saveError.message : "Gagal menyimpan kontak.";
      Alert.alert("Kontak gagal disimpan", message);
    } finally {
      setSavingContact(false);
    }
  };

  return (
    <View style={styles.page}>
      <ScreenHeader
        eyebrow="ACARE · TEKNISI"
        title="Detail Teknisi"
        actionIcon="heart-outline"
        actionLabel="Buka favorit"
        onAction={() => router.push("/technicians/favorite")}
      />
      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        {loading ? <Loading message="Memuat detail teknisi..." /> : null}

        {!loading && error ? (
          <ErrorMessage
            message={error}
            onRetry={() => setRetryKey((current) => current + 1)}
          />
        ) : null}

        {!loading && !error && technician ? (
          <View style={styles.detailCard}>
            <View style={styles.detailTop}>
              <Image
                source={{ uri: technician.image }}
                style={styles.detailAvatar}
              />
              <View style={styles.detailNameWrap}>
                <Text style={styles.detailName}>{technician.name}</Text>
                <Text style={styles.detailMeta}>
                  {technician.specialization} · {technician.city}
                </Text>
                <View style={styles.badgeRow}>
                  <View style={styles.badge}>
                    <Text style={styles.badgeText}>★ {technician.rating}</Text>
                  </View>
                  <View
                    style={[
                      styles.badge,
                      {
                        backgroundColor: technician.available
                          ? colors.paleGreen
                          : colors.paleOrange
                      }
                    ]}
                  >
                    <Text
                      style={[
                        styles.badgeText,
                        {
                          color: technician.available
                            ? colors.green
                            : colors.orange
                        }
                      ]}
                    >
                      {technician.available ? "Tersedia" : "Sedang bertugas"}
                    </Text>
                  </View>
                </View>
              </View>
            </View>

            <View style={styles.detailStats}>
              <View style={styles.detailStat}>
                <Text style={styles.detailStatValue}>{technician.rating}</Text>
                <Text style={styles.detailStatLabel}>Rating</Text>
              </View>
              <View style={styles.detailStat}>
                <Text style={styles.detailStatValue}>
                  {technician.completedJobs}
                </Text>
                <Text style={styles.detailStatLabel}>Pekerjaan</Text>
              </View>
              <View style={styles.detailStat}>
                <Text style={styles.detailStatValue}>
                  {technician.experienceYears} th
                </Text>
                <Text style={styles.detailStatLabel}>Pengalaman</Text>
              </View>
            </View>

            <View style={styles.divider} />

            <View style={styles.infoList}>
              <InfoRow label="Email" value={technician.email} />
              <InfoRow label="Telepon" value={technician.phone} />
              <InfoRow label="Perusahaan" value={technician.company} />
              <InfoRow
                label="Lokasi"
                value={`${technician.city}, ${technician.country}`}
              />
              <InfoRow label="Spesialisasi" value={technician.specialization} />
            </View>

            <Pressable
              onPress={() => void handleToggleFavorite()}
              style={[
                sharedStyles.primaryButton,
                favorite ? { backgroundColor: colors.red } : null
              ]}
            >
              <Ionicons
                name={favorite ? "heart" : "heart-outline"}
                size={18}
                color="white"
              />
              <Text style={sharedStyles.primaryButtonText}>
                {favorite ? "Hapus dari favorit" : "Simpan ke favorit"}
              </Text>
            </Pressable>

            <Pressable
              onPress={() => void handleSaveContact()}
              disabled={savingContact}
              style={sharedStyles.secondaryButton}
            >
              {savingContact ? (
                <ActivityIndicator size="small" color={colors.blue} />
              ) : (
                <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
                  <Ionicons name="person-add-outline" size={16} color={colors.navy} />
                  <Text style={sharedStyles.secondaryButtonText}>Simpan ke kontak</Text>
                </View>
              )}
            </Pressable>

            <Pressable
              onPress={() => router.replace("/technicians")}
              style={sharedStyles.secondaryButton}
            >
              <Text style={sharedStyles.secondaryButtonText}>
                Kembali ke daftar teknisi
              </Text>
            </Pressable>
          </View>
        ) : null}

        <View style={sharedStyles.notice}>
          <Ionicons name="git-network-outline" size={20} color={colors.green} />
          <Text style={sharedStyles.noticeText}>
            Detail dimuat dengan dynamic route /technicians/[id] dan fungsi
            getTechnicianById() yang memakai Promise resolve/reject.
          </Text>
        </View>
      </ScrollView>
    </View>
  );
}
