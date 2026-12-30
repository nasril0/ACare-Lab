import { useRef, useState } from "react";
import { ActivityIndicator, Alert, Modal, Pressable, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { CameraView, useCameraPermissions } from "expo-camera";
import { colors } from "../styles/acareStyles";
import { deviceStyles } from "../styles/deviceStyles";

type CameraCaptureModalProps = {
  visible: boolean;
  onClose: () => void;
  onCaptured: (uri: string) => void;
};

type CameraFacing = "front" | "back";

export default function CameraCaptureModal({
  visible,
  onClose,
  onCaptured
}: CameraCaptureModalProps) {
  const cameraRef = useRef<CameraView>(null);
  const [permission, requestPermission] = useCameraPermissions();
  const [facing, setFacing] = useState<CameraFacing>("back");
  const [capturing, setCapturing] = useState(false);

  const handleCapture = async () => {
    if (!cameraRef.current || capturing) {
      return;
    }

    setCapturing(true);
    try {
      const photo = await cameraRef.current.takePictureAsync({ quality: 0.7 });
      if (photo?.uri) {
        onCaptured(photo.uri);
        onClose();
      }
    } catch (error) {
      const message = error instanceof Error ? error.message : "Gagal mengambil foto.";
      Alert.alert("Kamera gagal", message);
    } finally {
      setCapturing(false);
    }
  };

  return (
    <Modal visible={visible} animationType="slide" onRequestClose={onClose}>
      {!permission ? (
        <View style={deviceStyles.cameraPermission}>
          <ActivityIndicator size="large" color={colors.blue} />
        </View>
      ) : !permission.granted ? (
        <View style={deviceStyles.cameraPermission}>
          <Ionicons name="camera-outline" size={46} color={colors.blue} />
          <Text style={deviceStyles.cameraPermissionTitle}>Izin kamera diperlukan</Text>
          <Text style={deviceStyles.cameraPermissionText}>
            ACare memakai kamera untuk memfoto kondisi AC sebelum servis.
          </Text>
          <Pressable style={deviceStyles.cameraPermissionButton} onPress={requestPermission}>
            <Text style={deviceStyles.cameraPermissionButtonText}>Izinkan Kamera</Text>
          </Pressable>
          <Pressable onPress={onClose}>
            <Text style={deviceStyles.cameraCancelText}>Batal</Text>
          </Pressable>
        </View>
      ) : (
        <View style={deviceStyles.cameraContainer}>
          <CameraView ref={cameraRef} style={deviceStyles.camera} facing={facing} />

          <View style={deviceStyles.cameraTopBar}>
            <Pressable
              accessibilityLabel="Tutup kamera"
              onPress={onClose}
              style={deviceStyles.cameraIconButton}
            >
              <Ionicons name="close" size={22} color={colors.white} />
            </Pressable>
            <Text style={deviceStyles.cameraTitle}>Foto Kondisi AC</Text>
            <View style={deviceStyles.cameraIconButton} />
          </View>

          <View style={deviceStyles.cameraControls}>
            <Pressable
              accessibilityLabel="Ganti kamera"
              onPress={() => setFacing((current) => (current === "back" ? "front" : "back"))}
              style={deviceStyles.cameraIconButton}
            >
              <Ionicons name="camera-reverse-outline" size={24} color={colors.white} />
            </Pressable>

            <Pressable
              accessibilityLabel="Ambil foto"
              disabled={capturing}
              onPress={() => void handleCapture()}
              style={deviceStyles.cameraShutter}
            >
              {capturing ? (
                <ActivityIndicator color={colors.blue} />
              ) : (
                <View style={deviceStyles.cameraShutterInner} />
              )}
            </Pressable>

            <View style={deviceStyles.cameraIconButton} />
          </View>
        </View>
      )}
    </Modal>
  );
}
