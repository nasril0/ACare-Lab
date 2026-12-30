import { ActivityIndicator, Text, View } from "react-native";
import { colors } from "../styles/acareStyles";
import { technicianStyles as styles } from "../styles/technicianStyles";

type LoadingProps = {
  message?: string;
};

export default function Loading({ message = "Memuat data teknisi..." }: LoadingProps) {
  return (
    <View style={styles.loadingBox}>
      <ActivityIndicator size="large" color={colors.blue} />
      <Text style={styles.loadingText}>{message}</Text>
    </View>
  );
}
