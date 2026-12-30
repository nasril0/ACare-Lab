import {
  ActivityIndicator,
  Modal,
  Pressable,
  StyleSheet,
  Text,
  View
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { colors } from "../styles/acareStyles";

export type AccountRole = "pelanggan" | "admin" | "teknisi";

interface AccountSheetProps {
  visible: boolean;
  name: string;
  email: string;
  role: AccountRole;
  signingOut: boolean;
  confirmingSignOut: boolean;
  signOutError: string | null;
  onClose: () => void;
  onRequestSignOut: () => void;
  onCancelSignOut: () => void;
  onConfirmSignOut: () => void;
}

const roleDetails: Record<
  AccountRole,
  {
    label: string;
    description: string;
    icon: "person-outline" | "shield-checkmark-outline" | "construct-outline";
  }
> = {
  pelanggan: {
    label: "Pelanggan",
    description: "Memesan layanan servis AC dan memantau status pesanannya.",
    icon: "person-outline"
  },
  admin: {
    label: "Admin",
    description: "Melihat semua pesanan dan mengonfirmasi pesanan baru.",
    icon: "shield-checkmark-outline"
  },
  teknisi: {
    label: "Teknisi",
    description: "Mengambil pesanan terkonfirmasi dan memperbarui progres servis.",
    icon: "construct-outline"
  }
};

const getInitials = (name: string) => {
  const parts = name
    .trim()
    .split(/[\s._-]+/)
    .filter(Boolean);

  if (parts.length === 0) {
    return "A";
  }

  if (parts.length === 1) {
    return parts[0].slice(0, 2).toUpperCase();
  }

  return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
};

export default function AccountSheet({
  visible,
  name,
  email,
  role,
  signingOut,
  confirmingSignOut,
  signOutError,
  onClose,
  onRequestSignOut,
  onCancelSignOut,
  onConfirmSignOut
}: AccountSheetProps) {
  const insets = useSafeAreaInsets();
  const details = roleDetails[role];
  const displayName = name.trim() || "Pengguna ACare";
  const displayEmail = email.trim() || "Email tidak tersedia";

  const handleRequestClose = () => {
    if (!signingOut) {
      onClose();
    }
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      statusBarTranslucent
      onRequestClose={handleRequestClose}
    >
      <View style={accountStyles.overlay}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Tutup rincian akun"
          disabled={signingOut}
          onPress={handleRequestClose}
          style={StyleSheet.absoluteFill}
        />

        <View
          accessibilityViewIsModal
          style={[
            accountStyles.sheet,
            { paddingBottom: Math.max(insets.bottom, 18) }
          ]}
        >
          <View style={accountStyles.handle} />

          <View style={accountStyles.topRow}>
            <Text style={accountStyles.eyebrow}>AKUN ACARE</Text>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Tutup"
              disabled={signingOut}
              hitSlop={8}
              onPress={handleRequestClose}
              style={({ pressed }) => [
                accountStyles.closeIcon,
                pressed && accountStyles.pressed,
                signingOut && accountStyles.disabled
              ]}
            >
              <Ionicons name="close" size={20} color={colors.navy} />
            </Pressable>
          </View>

          <View style={accountStyles.identityRow}>
            <View style={accountStyles.avatar}>
              <Text style={accountStyles.avatarText}>
                {getInitials(displayName)}
              </Text>
            </View>
            <View style={accountStyles.identityCopy}>
              <Text style={accountStyles.name} numberOfLines={2}>
                {displayName}
              </Text>
              <View style={accountStyles.emailRow}>
                <Ionicons name="mail-outline" size={14} color={colors.muted} />
                <Text style={accountStyles.email} numberOfLines={1}>
                  {displayEmail}
                </Text>
              </View>
            </View>
          </View>

          <View style={accountStyles.roleCard}>
            <View style={accountStyles.roleIcon}>
              <Ionicons name={details.icon} size={21} color={colors.blue} />
            </View>
            <View style={accountStyles.roleCopy}>
              <Text style={accountStyles.roleCaption}>Peran akun</Text>
              <Text style={accountStyles.roleName}>{details.label}</Text>
              <Text style={accountStyles.roleDescription}>
                {details.description}
              </Text>
            </View>
          </View>

          {signOutError ? (
            <View accessibilityLiveRegion="polite" style={accountStyles.errorBox}>
              <Ionicons
                name="alert-circle-outline"
                size={18}
                color={colors.red}
              />
              <Text style={accountStyles.errorText}>{signOutError}</Text>
            </View>
          ) : null}

          {confirmingSignOut ? (
            <>
              <View style={accountStyles.confirmBox}>
                <View style={accountStyles.confirmHeader}>
                  <Ionicons name="log-out-outline" size={18} color={colors.red} />
                  <Text style={accountStyles.confirmTitle}>Keluar dari akun?</Text>
                </View>
                <Text style={accountStyles.confirmText}>
                  Kamu akan kembali ke beranda sebagai tamu. Masuk lagi untuk
                  memesan atau mengelola pesanan.
                </Text>
              </View>

              <View style={accountStyles.confirmActions}>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel="Batal keluar"
                  disabled={signingOut}
                  onPress={onCancelSignOut}
                  style={({ pressed }) => [
                    accountStyles.cancelButton,
                    pressed && accountStyles.pressed,
                    signingOut && accountStyles.disabled
                  ]}
                >
                  <Text style={accountStyles.cancelText}>Batal</Text>
                </Pressable>

                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel="Ya, Keluar"
                  accessibilityState={{ disabled: signingOut, busy: signingOut }}
                  disabled={signingOut}
                  onPress={onConfirmSignOut}
                  style={({ pressed }) => [
                    accountStyles.confirmLogoutButton,
                    pressed && accountStyles.logoutButtonPressed,
                    signingOut && accountStyles.disabled
                  ]}
                >
                  {signingOut ? (
                    <ActivityIndicator size="small" color={colors.white} />
                  ) : (
                    <Ionicons
                      name="log-out-outline"
                      size={19}
                      color={colors.white}
                    />
                  )}
                  <Text style={accountStyles.logoutText}>
                    {signingOut ? "Keluar..." : "Ya, Keluar"}
                  </Text>
                </Pressable>
              </View>
            </>
          ) : (
            <View style={accountStyles.actions}>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Keluar dari Akun"
                disabled={signingOut}
                onPress={onRequestSignOut}
                style={({ pressed }) => [
                  accountStyles.logoutButton,
                  pressed && accountStyles.logoutButtonPressed,
                  signingOut && accountStyles.disabled
                ]}
              >
                <Ionicons name="log-out-outline" size={19} color={colors.white} />
                <Text style={accountStyles.logoutText}>Keluar dari Akun</Text>
              </Pressable>

              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Tutup"
                disabled={signingOut}
                onPress={handleRequestClose}
                style={({ pressed }) => [
                  accountStyles.closeButton,
                  pressed && accountStyles.pressed,
                  signingOut && accountStyles.disabled
                ]}
              >
                <Text style={accountStyles.closeText}>Tutup</Text>
              </Pressable>
            </View>
          )}
        </View>
      </View>
    </Modal>
  );
}

const accountStyles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: "rgba(9, 24, 41, 0.5)",
    justifyContent: "flex-end",
    alignItems: "center"
  },
  sheet: {
    width: "100%",
    maxWidth: 520,
    backgroundColor: colors.white,
    borderTopLeftRadius: 26,
    borderTopRightRadius: 26,
    paddingHorizontal: 20,
    paddingTop: 10,
    gap: 18,
    shadowColor: "#000000",
    shadowOpacity: 0.16,
    shadowRadius: 18,
    shadowOffset: { width: 0, height: -4 },
    elevation: 16
  },
  handle: {
    alignSelf: "center",
    width: 42,
    height: 4,
    borderRadius: 2,
    backgroundColor: "#D7E0EA"
  },
  topRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between"
  },
  eyebrow: {
    color: colors.blueDark,
    fontSize: 10,
    fontWeight: "800",
    letterSpacing: 1
  },
  closeIcon: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: "#F1F5F9",
    alignItems: "center",
    justifyContent: "center"
  },
  identityRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14
  },
  avatar: {
    width: 58,
    height: 58,
    borderRadius: 20,
    backgroundColor: colors.paleBlue,
    alignItems: "center",
    justifyContent: "center"
  },
  avatarText: {
    color: colors.blueDark,
    fontSize: 20,
    fontWeight: "800",
    letterSpacing: 0.5
  },
  identityCopy: {
    flex: 1,
    gap: 5
  },
  name: {
    color: colors.navy,
    fontSize: 19,
    fontWeight: "800",
    lineHeight: 24
  },
  emailRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6
  },
  email: {
    color: colors.muted,
    fontSize: 12,
    flex: 1
  },
  roleCard: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 12,
    backgroundColor: "#F4F9FF",
    borderWidth: 1,
    borderColor: "#D8EAFB",
    borderRadius: 16,
    padding: 14
  },
  roleIcon: {
    width: 42,
    height: 42,
    borderRadius: 13,
    backgroundColor: colors.white,
    alignItems: "center",
    justifyContent: "center"
  },
  roleCopy: {
    flex: 1,
    gap: 2
  },
  roleCaption: {
    color: colors.muted,
    fontSize: 10,
    fontWeight: "700",
    letterSpacing: 0.4,
    textTransform: "uppercase"
  },
  roleName: {
    color: colors.navy,
    fontSize: 15,
    fontWeight: "800"
  },
  roleDescription: {
    color: colors.muted,
    fontSize: 11,
    lineHeight: 16,
    marginTop: 2
  },
  errorBox: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 8,
    backgroundColor: "#FFF4F3",
    borderWidth: 1,
    borderColor: "#F2CBC7",
    borderRadius: 13,
    paddingHorizontal: 12,
    paddingVertical: 10
  },
  errorText: {
    color: colors.red,
    fontSize: 12,
    lineHeight: 17,
    flex: 1,
    fontWeight: "600"
  },
  actions: {
    gap: 10,
    marginTop: 2
  },
  logoutButton: {
    backgroundColor: colors.red,
    borderRadius: 14,
    paddingVertical: 14,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8
  },
  logoutButtonPressed: {
    opacity: 0.82
  },
  logoutText: {
    color: colors.white,
    fontSize: 14,
    fontWeight: "800"
  },
  closeButton: {
    borderRadius: 14,
    paddingVertical: 13,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#F3F6FA",
    borderWidth: 1,
    borderColor: colors.border
  },
  closeText: {
    color: colors.navy,
    fontSize: 13,
    fontWeight: "700"
  },
  confirmBox: {
    backgroundColor: "#FFF7F6",
    borderWidth: 1,
    borderColor: "#F4D3CF",
    borderRadius: 16,
    padding: 14,
    gap: 6
  },
  confirmHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 7
  },
  confirmTitle: {
    color: colors.navy,
    fontSize: 14,
    fontWeight: "800",
    flex: 1
  },
  confirmText: {
    color: colors.muted,
    fontSize: 12,
    lineHeight: 18
  },
  confirmActions: {
    flexDirection: "row",
    gap: 10,
    marginTop: 2
  },
  cancelButton: {
    flex: 1,
    borderRadius: 14,
    paddingVertical: 14,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#F3F6FA",
    borderWidth: 1,
    borderColor: colors.border
  },
  cancelText: {
    color: colors.navy,
    fontSize: 13,
    fontWeight: "700"
  },
  confirmLogoutButton: {
    flex: 1.25,
    backgroundColor: colors.red,
    borderRadius: 14,
    paddingVertical: 14,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 7
  },
  pressed: {
    opacity: 0.65
  },
  disabled: {
    opacity: 0.6
  }
});
