import type { ComponentProps } from "react";
import { Ionicons } from "@expo/vector-icons";
import { Text, View } from "react-native";
import { colors } from "../styles/acareStyles";
import { technicianStyles as styles } from "../styles/technicianStyles";

type StatCardProps = {
  icon: ComponentProps<typeof Ionicons>["name"];
  label: string;
  value: string | number;
  tone?: { color: string; backgroundColor: string };
};

export default function StatCard({ icon, label, value, tone }: StatCardProps) {
  return (
    <View style={styles.statCard}>
      <View
        style={[
          styles.statIcon,
          tone ? { backgroundColor: tone.backgroundColor } : null
        ]}
      >
        <Ionicons name={icon} size={18} color={tone?.color ?? colors.blue} />
      </View>
      <Text style={styles.statValue}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );
}
