import { StyleSheet } from "react-native";

export const colors = {
  navy: "#12304A",
  blue: "#1677D2",
  blueDark: "#0759A8",
  paleBlue: "#EAF5FF",
  background: "#F5F8FC",
  white: "#FFFFFF",
  text: "#172B4D",
  muted: "#718096",
  border: "#E1E8F0",
  green: "#14804A",
  paleGreen: "#E4F8EC",
  orange: "#B96808",
  paleOrange: "#FFF2DB",
  red: "#C2413A"
};

export const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.background },
  scrollContent: { paddingBottom: 36 },
  header: {
    backgroundColor: colors.white,
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 18,
    borderBottomWidth: 1,
    borderBottomColor: colors.border
  },
  headerTop: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  brandRow: { flexDirection: "row", alignItems: "center", gap: 10, flex: 1, marginRight: 8 },
  brandCopy: { flexShrink: 1 },
  logo: {
    width: 44, height: 44, borderRadius: 14, backgroundColor: colors.blue,
    alignItems: "center", justifyContent: "center"
  },
  brandName: { color: colors.navy, fontSize: 22, fontWeight: "800" },
  brandTagline: { color: colors.muted, fontSize: 11, marginTop: 1 },
  roleButton: {
    borderWidth: 1, borderColor: colors.border, backgroundColor: colors.white,
    borderRadius: 20, paddingHorizontal: 10, paddingVertical: 8,
    flexDirection: "row", alignItems: "center", gap: 5, flexShrink: 0
  },
  roleButtonPressed: { backgroundColor: colors.paleBlue, borderColor: "#B8D8F6" },
  roleButtonText: { color: colors.navy, fontSize: 12, fontWeight: "700" },
  content: { paddingHorizontal: 18, paddingTop: 20, gap: 22 },
  hero: {
    backgroundColor: colors.navy, borderRadius: 22, padding: 20, overflow: "hidden",
    flexDirection: "row", alignItems: "center", gap: 8
  },
  heroCopy: { flex: 1, gap: 8 },
  heroEyebrow: { color: "#A9D8FF", fontSize: 11, fontWeight: "800", letterSpacing: 1 },
  heroTitle: { color: colors.white, fontSize: 24, lineHeight: 30, fontWeight: "800" },
  heroSubtitle: { color: "#D5E7F7", fontSize: 12, lineHeight: 18 },
  heroIcon: {
    width: 76, height: 76, borderRadius: 24, backgroundColor: "#214D70",
    alignItems: "center", justifyContent: "center"
  },
  section: { gap: 12 },
  sectionTitle: { color: colors.navy, fontSize: 17, fontWeight: "800" },
  sectionSubtitle: { color: colors.muted, fontSize: 12, marginTop: 3, lineHeight: 18 },
  menuGrid: { flexDirection: "row", flexWrap: "wrap", gap: 10 },
  menuCard: {
    flexGrow: 1,
    flexBasis: "47%",
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 16,
    padding: 13,
    gap: 6
  },
  menuCardTop: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  menuIcon: {
    width: 38,
    height: 38,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center"
  },
  menuCardTitle: { color: colors.navy, fontSize: 13, fontWeight: "800", marginTop: 2 },
  menuCardText: { color: colors.muted, fontSize: 11, lineHeight: 15 },
  serviceCard: {
    backgroundColor: colors.white, borderWidth: 1, borderColor: colors.border,
    borderRadius: 16, padding: 14, flexDirection: "row", alignItems: "center", gap: 12
  },
  serviceCardSelected: { borderColor: colors.blue, backgroundColor: "#F0F8FF" },
  serviceIcon: {
    width: 46, height: 46, borderRadius: 14, backgroundColor: colors.paleBlue,
    alignItems: "center", justifyContent: "center"
  },
  serviceCopy: { flex: 1, gap: 4 },
  serviceName: { color: colors.text, fontWeight: "800", fontSize: 14 },
  serviceDescription: { color: colors.muted, fontSize: 11, lineHeight: 16 },
  serviceMeta: { color: colors.blueDark, fontSize: 11, fontWeight: "700" },
  price: { color: colors.navy, fontSize: 13, fontWeight: "800" },
  fieldLabel: { color: colors.text, fontSize: 13, fontWeight: "700", marginBottom: 8 },
  input: {
    backgroundColor: colors.white, borderColor: colors.border, borderWidth: 1,
    borderRadius: 13, paddingHorizontal: 14, paddingVertical: 13, color: colors.text,
    fontSize: 13
  },
  inputMultiline: { minHeight: 82, textAlignVertical: "top" },
  chipsRow: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  chip: {
    backgroundColor: colors.white, borderWidth: 1, borderColor: colors.border,
    borderRadius: 12, paddingHorizontal: 12, paddingVertical: 11
  },
  chipSelected: { backgroundColor: colors.paleBlue, borderColor: colors.blue },
  chipText: { color: colors.muted, fontSize: 12, fontWeight: "600" },
  chipTextSelected: { color: colors.blueDark, fontWeight: "800" },
  summaryCard: {
    backgroundColor: colors.white, borderRadius: 18, borderWidth: 1,
    borderColor: colors.border, padding: 16, gap: 10
  },
  summaryRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 10 },
  summaryLabel: { color: colors.muted, fontSize: 12 },
  summaryValue: { color: colors.text, fontSize: 12, fontWeight: "700", flexShrink: 1, textAlign: "right" },
  primaryButton: {
    backgroundColor: colors.blue, borderRadius: 14, paddingVertical: 15,
    alignItems: "center", justifyContent: "center", flexDirection: "row", gap: 8
  },
  primaryButtonText: { color: colors.white, fontWeight: "800", fontSize: 14 },
  secondaryButton: {
    backgroundColor: colors.white, borderColor: colors.border, borderWidth: 1,
    borderRadius: 12, paddingVertical: 11, paddingHorizontal: 14,
    alignItems: "center", justifyContent: "center"
  },
  secondaryButtonText: { color: colors.navy, fontWeight: "700", fontSize: 12 },
  statusCard: { backgroundColor: colors.white, borderRadius: 17, padding: 16, borderWidth: 1, borderColor: colors.border, gap: 10 },
  statusPill: { alignSelf: "flex-start", backgroundColor: colors.paleOrange, borderRadius: 20, paddingHorizontal: 10, paddingVertical: 6 },
  statusPillText: { color: colors.orange, fontSize: 11, fontWeight: "800" },
  orderId: { color: colors.muted, fontSize: 11 },
  orderTitle: { color: colors.navy, fontSize: 15, fontWeight: "800" },
  divider: { height: 1, backgroundColor: colors.border },
  emptyState: { backgroundColor: colors.white, borderRadius: 16, borderWidth: 1, borderColor: colors.border, padding: 22, alignItems: "center", gap: 8 },
  emptyTitle: { color: colors.navy, fontSize: 14, fontWeight: "800" },
  emptyText: { color: colors.muted, fontSize: 12, lineHeight: 18, textAlign: "center" },
  notice: { backgroundColor: colors.paleGreen, borderRadius: 12, padding: 12, flexDirection: "row", gap: 8, alignItems: "flex-start" },
  noticeText: { color: colors.green, fontSize: 12, flex: 1, lineHeight: 17 },
  loginCard: {
    backgroundColor: colors.white, borderRadius: 18, borderWidth: 1,
    borderColor: colors.border, padding: 18, alignItems: "center", gap: 8
  },
  loginIcon: {
    width: 52, height: 52, borderRadius: 16, backgroundColor: colors.paleBlue,
    alignItems: "center", justifyContent: "center"
  },
  loginTitle: { color: colors.navy, fontSize: 17, fontWeight: "800", marginTop: 2 },
  loginText: { color: colors.muted, fontSize: 12, lineHeight: 18, textAlign: "center" },
  loginButton: { alignSelf: "stretch", marginTop: 4 },
  loadingBox: {
    backgroundColor: colors.white, borderRadius: 16, borderWidth: 1,
    borderColor: colors.border, paddingVertical: 26, alignItems: "center", gap: 8
  },
  loadingText: { color: colors.muted, fontSize: 12 },
  infoRow: { flexDirection: "row", alignItems: "center", gap: 7 },
  infoText: { fontSize: 12, fontWeight: "700", flex: 1, lineHeight: 17 },
  adminLabel: { color: colors.blueDark, fontSize: 11, fontWeight: "800", letterSpacing: 0.8 },
  footer: { alignItems: "center", paddingTop: 8, gap: 4 },
  footerText: { color: colors.muted, fontSize: 10 }
});
