import type { ComponentProps } from "react";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { Pressable, Text, View } from "react-native";
import { colors } from "../styles/acareStyles";
import { technicianStyles as styles } from "../styles/technicianStyles";

type ScreenHeaderProps = {
  eyebrow: string;
  title: string;
  onBack?: () => void;
  actionIcon?: ComponentProps<typeof Ionicons>["name"];
  actionLabel?: string;
  onAction?: () => void;
};

export default function ScreenHeader({
  eyebrow,
  title,
  onBack,
  actionIcon,
  actionLabel,
  onAction
}: ScreenHeaderProps) {
  const router = useRouter();

  const handleBack = () => {
    if (onBack) {
      onBack();
      return;
    }
    if (router.canGoBack()) {
      router.back();
      return;
    }
    router.replace("/");
  };

  return (
    <View style={styles.header}>
      <View style={styles.headerRow}>
        <Pressable accessibilityLabel="Kembali" onPress={handleBack} style={styles.backButton}>
          <Ionicons name="arrow-back" size={19} color={colors.navy} />
        </Pressable>
        <View style={styles.headerText}>
          <Text style={styles.headerEyebrow}>{eyebrow}</Text>
          <Text style={styles.headerTitle}>{title}</Text>
        </View>
        {actionIcon && onAction ? (
          <Pressable
            accessibilityLabel={actionLabel}
            onPress={onAction}
            style={styles.headerAction}
          >
            <Ionicons name={actionIcon} size={19} color={colors.blue} />
          </Pressable>
        ) : null}
      </View>
    </View>
  );
}
