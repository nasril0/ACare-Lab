import { StyleSheet } from "react-native";
import { colors } from "./acareStyles";

export const deviceStyles = StyleSheet.create({
  locationRow: { flexDirection: "row", alignItems: "center", gap: 8 },
  locationButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.white,
    borderRadius: 10,
    paddingHorizontal: 11,
    paddingVertical: 9
  },
  locationButtonText: { color: colors.blueDark, fontSize: 11, fontWeight: "700" },
  hintText: { color: colors.muted, fontSize: 10, lineHeight: 15, marginTop: 6 },
  pickerRow: { flexDirection: "row", gap: 8 },
  pickerButton: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.white,
    borderRadius: 12,
    paddingVertical: 11
  },
  pickerButtonText: { color: colors.navy, fontSize: 11, fontWeight: "700" },
  attachmentCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 14,
    padding: 10
  },
  attachmentThumb: {
    width: 44,
    height: 44,
    borderRadius: 10,
    backgroundColor: colors.paleBlue,
    alignItems: "center",
    justifyContent: "center"
  },
  attachmentImage: { width: 44, height: 44, borderRadius: 10 },
  attachmentCopy: { flex: 1, gap: 2 },
  attachmentName: { color: colors.text, fontSize: 12, fontWeight: "700" },
  attachmentMeta: { color: colors.muted, fontSize: 10 },
  removeButton: {
    width: 30,
    height: 30,
    borderRadius: 15,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.background
  },
  orderAttachment: { flexDirection: "row", alignItems: "center", gap: 6, flexShrink: 1 },
  orderThumb: { width: 24, height: 24, borderRadius: 6 },
  cameraContainer: { flex: 1, backgroundColor: "#000000" },
  camera: { flex: 1 },
  cameraTopBar: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    paddingTop: 56,
    paddingHorizontal: 20,
    paddingBottom: 16,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: "rgba(0, 0, 0, 0.35)"
  },
  cameraTitle: { color: colors.white, fontSize: 14, fontWeight: "800" },
  cameraControls: {
    position: "absolute",
    bottom: 40,
    left: 0,
    right: 0,
    paddingHorizontal: 34,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between"
  },
  cameraIconButton: {
    width: 46,
    height: 46,
    borderRadius: 23,
    backgroundColor: "rgba(0, 0, 0, 0.45)",
    alignItems: "center",
    justifyContent: "center"
  },
  cameraShutter: {
    width: 70,
    height: 70,
    borderRadius: 35,
    borderWidth: 4,
    borderColor: colors.white,
    alignItems: "center",
    justifyContent: "center"
  },
  cameraShutterInner: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: colors.white
  },
  cameraPermission: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: 28,
    gap: 12,
    backgroundColor: colors.background
  },
  cameraPermissionTitle: { color: colors.navy, fontSize: 17, fontWeight: "800" },
  cameraPermissionText: {
    color: colors.muted,
    fontSize: 12,
    lineHeight: 18,
    textAlign: "center"
  },
  cameraPermissionButton: {
    backgroundColor: colors.blue,
    borderRadius: 12,
    paddingHorizontal: 18,
    paddingVertical: 11
  },
  cameraPermissionButtonText: { color: colors.white, fontSize: 12, fontWeight: "800" },
  cameraCancelText: { color: colors.muted, fontSize: 12, fontWeight: "700" }
});
