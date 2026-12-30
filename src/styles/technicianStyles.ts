import { StyleSheet } from "react-native";
import { colors } from "./acareStyles";

export const technicianStyles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.background },
  header: {
    backgroundColor: colors.white,
    paddingHorizontal: 18,
    paddingTop: 16,
    paddingBottom: 14,
    borderBottomWidth: 1,
    borderBottomColor: colors.border
  },
  headerRow: { flexDirection: "row", alignItems: "center", gap: 12 },
  backButton: {
    width: 38,
    height: 38,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.white,
    alignItems: "center",
    justifyContent: "center"
  },
  headerText: { flex: 1 },
  headerEyebrow: {
    color: colors.blueDark,
    fontSize: 10,
    fontWeight: "800",
    letterSpacing: 1
  },
  headerTitle: { color: colors.navy, fontSize: 19, fontWeight: "800", marginTop: 2 },
  headerAction: {
    width: 38,
    height: 38,
    borderRadius: 12,
    backgroundColor: colors.paleBlue,
    alignItems: "center",
    justifyContent: "center"
  },
  content: { paddingHorizontal: 18, paddingTop: 18, paddingBottom: 36, gap: 18 },
  searchShortcut: {
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 14,
    flexDirection: "row",
    alignItems: "center",
    gap: 10
  },
  searchShortcutText: { flex: 1, color: colors.muted, fontSize: 12 },
  statsRow: { flexDirection: "row", gap: 10 },
  statCard: {
    flex: 1,
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 14,
    padding: 12,
    gap: 6
  },
  statIcon: {
    width: 34,
    height: 34,
    borderRadius: 10,
    backgroundColor: colors.paleBlue,
    alignItems: "center",
    justifyContent: "center"
  },
  statValue: { color: colors.navy, fontSize: 20, fontWeight: "800" },
  statLabel: { color: colors.muted, fontSize: 10, fontWeight: "600" },
  list: { gap: 10 },
  card: {
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 16,
    padding: 12,
    flexDirection: "row",
    alignItems: "center",
    gap: 10
  },
  cardMain: { flex: 1, flexDirection: "row", alignItems: "center", gap: 12 },
  avatar: { width: 56, height: 56, borderRadius: 16, backgroundColor: colors.paleBlue },
  cardBody: { flex: 1, gap: 3 },
  cardName: { color: colors.text, fontSize: 14, fontWeight: "800" },
  cardMeta: { color: colors.muted, fontSize: 11 },
  badgeRow: { flexDirection: "row", flexWrap: "wrap", gap: 6, marginTop: 2 },
  badge: {
    backgroundColor: colors.paleBlue,
    borderRadius: 999,
    paddingHorizontal: 8,
    paddingVertical: 3
  },
  badgeText: { color: colors.blueDark, fontSize: 10, fontWeight: "800" },
  metaRow: { flexDirection: "row", alignItems: "center", gap: 10, marginTop: 2 },
  metaText: { color: colors.muted, fontSize: 10, fontWeight: "600" },
  availableDot: { width: 7, height: 7, borderRadius: 4, backgroundColor: colors.green },
  unavailableDot: { width: 7, height: 7, borderRadius: 4, backgroundColor: colors.muted },
  favoriteButton: {
    width: 38,
    height: 38,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.white,
    alignItems: "center",
    justifyContent: "center"
  },
  favoriteActive: { backgroundColor: "#FFECEF", borderColor: "#F3B6BE" },
  section: { gap: 10 },
  sectionTitle: { color: colors.navy, fontSize: 16, fontWeight: "800" },
  sectionSubtitle: { color: colors.muted, fontSize: 12, lineHeight: 18, marginTop: 2 },
  loadingBox: { alignItems: "center", justifyContent: "center", paddingVertical: 28, gap: 10 },
  loadingText: { color: colors.muted, fontSize: 12 },
  errorBox: {
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 16,
    padding: 20,
    alignItems: "center",
    gap: 8
  },
  errorTitle: { color: colors.navy, fontSize: 14, fontWeight: "800" },
  errorText: { color: colors.muted, fontSize: 12, lineHeight: 18, textAlign: "center" },
  searchRow: { flexDirection: "row", gap: 8, alignItems: "center" },
  searchInputWrap: { flex: 1, justifyContent: "center" },
  searchInput: {
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 14,
    paddingLeft: 42,
    paddingRight: 14,
    paddingVertical: 13,
    color: colors.text,
    fontSize: 13
  },
  searchIcon: { position: "absolute", left: 14 },
  resultInfo: { color: colors.muted, fontSize: 11 },
  detailCard: {
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 20,
    padding: 18,
    gap: 14
  },
  detailTop: { flexDirection: "row", alignItems: "center", gap: 14 },
  detailAvatar: { width: 84, height: 84, borderRadius: 24, backgroundColor: colors.paleBlue },
  detailNameWrap: { flex: 1, gap: 4 },
  detailName: { color: colors.navy, fontSize: 20, fontWeight: "800" },
  detailMeta: { color: colors.muted, fontSize: 12 },
  detailStats: { flexDirection: "row", gap: 8 },
  detailStat: {
    flex: 1,
    backgroundColor: colors.background,
    borderRadius: 12,
    paddingVertical: 10,
    alignItems: "center",
    gap: 2
  },
  detailStatValue: { color: colors.navy, fontSize: 15, fontWeight: "800" },
  detailStatLabel: { color: colors.muted, fontSize: 10 },
  infoList: { gap: 10 },
  infoRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12
  },
  infoLabel: { color: colors.muted, fontSize: 12 },
  infoValue: {
    color: colors.text,
    fontSize: 12,
    fontWeight: "700",
    flexShrink: 1,
    textAlign: "right"
  },
  divider: { height: 1, backgroundColor: colors.border },
  actionRow: { flexDirection: "row", gap: 10 }
});
