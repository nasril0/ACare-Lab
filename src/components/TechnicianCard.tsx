import { Ionicons } from "@expo/vector-icons";
import { Image, Pressable, Text, View } from "react-native";
import type { Technician } from "../types/technician";
import { colors } from "../styles/acareStyles";
import { technicianStyles as styles } from "../styles/technicianStyles";

type TechnicianCardProps = {
  technician: Technician;
  favorite: boolean;
  onPress: () => void;
  onToggleFavorite: () => void;
};

export default function TechnicianCard({
  technician,
  favorite,
  onPress,
  onToggleFavorite
}: TechnicianCardProps) {
  return (
    <View style={styles.card}>
      <Pressable
        accessibilityLabel={`Lihat detail ${technician.name}`}
        onPress={onPress}
        style={styles.cardMain}
      >
        <Image source={{ uri: technician.image }} style={styles.avatar} />
        <View style={styles.cardBody}>
          <Text numberOfLines={1} style={styles.cardName}>
            {technician.name}
          </Text>
          <Text numberOfLines={1} style={styles.cardMeta}>
            {technician.specialization} · {technician.city}
          </Text>
          <View style={styles.badgeRow}>
            <View style={styles.badge}>
              <Text style={styles.badgeText}>★ {technician.rating}</Text>
            </View>
            <View style={styles.badge}>
              <Text style={styles.badgeText}>{technician.completedJobs} pekerjaan</Text>
            </View>
          </View>
          <View style={styles.metaRow}>
            <View
              style={
                technician.available ? styles.availableDot : styles.unavailableDot
              }
            />
            <Text style={styles.metaText}>
              {technician.available ? "Tersedia" : "Sedang bertugas"}
            </Text>
            <Text style={styles.metaText}>{technician.experienceYears} tahun pengalaman</Text>
          </View>
        </View>
      </Pressable>
      <Pressable
        accessibilityLabel={
          favorite ? `Hapus ${technician.name} dari favorit` : `Simpan ${technician.name} ke favorit`
        }
        onPress={onToggleFavorite}
        style={[styles.favoriteButton, favorite ? styles.favoriteActive : null]}
      >
        <Ionicons
          name={favorite ? "heart" : "heart-outline"}
          size={19}
          color={favorite ? colors.red : colors.muted}
        />
      </Pressable>
    </View>
  );
}
