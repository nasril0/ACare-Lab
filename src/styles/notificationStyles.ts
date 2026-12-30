import { Platform, StyleSheet } from "react-native";
import { colors } from "./acareStyles";

export const notificationStyles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  scroll: { padding: 18, paddingBottom: 32, gap: 16 },
  hero: {
    backgroundColor: colors.navy, borderRadius: 20, padding: 18, gap: 6
  },
  heroEyebrow: {
    color: "#A9D8FF", fontSize: 10, fontWeight: "800", letterSpacing: 1
  },
  heroTitle: {
    color: colors.white, fontSize: 20, lineHeight: 26, fontWeight: "800"
  },
  heroSubtitle: { color: "#D5E7F7", fontSize: 12, lineHeight: 18 },
  card: {
    backgroundColor: colors.white, borderWidth: 1, borderColor: colors.border,
    borderRadius: 18, padding: 16, gap: 10
  },
  cardTitle: { color: colors.navy, fontSize: 15, fontWeight: "800" },
  cardSubtitle: { color: colors.muted, fontSize: 12, lineHeight: 18 },
  primaryButton: {
    backgroundColor: colors.blue, borderRadius: 13, paddingVertical: 13,
    paddingHorizontal: 14, alignItems: "center", justifyContent: "center",
    flexDirection: "row", gap: 8
  },
  primaryButtonText: { color: colors.white, fontSize: 13, fontWeight: "800" },
  secondaryButton: {
    backgroundColor: colors.white, borderWidth: 1, borderColor: colors.blue,
    borderRadius: 13, paddingVertical: 12, paddingHorizontal: 14,
    alignItems: "center", justifyContent: "center",
    flexDirection: "row", gap: 8
  },
  secondaryButtonText: { color: colors.blueDark, fontSize: 13, fontWeight: "800" },
  dangerButton: {
    backgroundColor: colors.white, borderWidth: 1, borderColor: "#F0C98A",
    borderRadius: 13, paddingVertical: 12, paddingHorizontal: 14,
    alignItems: "center", justifyContent: "center",
    flexDirection: "row", gap: 8
  },
  dangerButtonText: { color: colors.orange, fontSize: 13, fontWeight: "800" },
  infoRow: {
    backgroundColor: colors.background, borderRadius: 12, padding: 12,
    gap: 4, borderWidth: 1, borderColor: colors.border
  },
  infoLabel: { color: colors.muted, fontSize: 11, fontWeight: "700" },
  infoValue: { color: colors.text, fontSize: 13, fontWeight: "700", lineHeight: 19 },
  tokenText: {
    color: colors.navy, fontSize: 12, lineHeight: 18,
    fontFamily: Platform.OS === "ios" ? "Courier" : "monospace"
  },
  note: { color: colors.muted, fontSize: 11, lineHeight: 16 }
});
