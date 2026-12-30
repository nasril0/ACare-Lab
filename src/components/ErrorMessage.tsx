import { Ionicons } from "@expo/vector-icons";
import { Pressable, Text, View } from "react-native";
import { colors, styles as sharedStyles } from "../styles/acareStyles";
import { technicianStyles as styles } from "../styles/technicianStyles";

type ErrorMessageProps = {
  message: string;
  onRetry?: () => void;
};

export default function ErrorMessage({ message, onRetry }: ErrorMessageProps) {
  return (
    <View style={styles.errorBox}>
      <Ionicons name="cloud-offline-outline" size={34} color={colors.red} />
      <Text style={styles.errorTitle}>Gagal memuat data</Text>
      <Text style={styles.errorText}>{message}</Text>
      {onRetry ? (
        <Pressable onPress={onRetry} style={sharedStyles.secondaryButton}>
          <Text style={sharedStyles.secondaryButtonText}>Coba lagi</Text>
        </Pressable>
      ) : null}
    </View>
  );
}
