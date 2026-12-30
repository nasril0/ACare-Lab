import { useEffect, useRef, useState } from "react";
import { ActivityIndicator, Platform, View } from "react-native";
import { Stack, useGlobalSearchParams, useRouter, useSegments } from "expo-router";
import { StatusBar } from "expo-status-bar";
import * as Notifications from "expo-notifications";
import { AuthProvider, useAuth } from "../src/context/AuthContext";

// Modul 6 — atur perilaku notifikasi saat aplikasi di latar depan.
// Dipanggil di top-level (di luar komponen) dan hanya di native, bukan web.
if (Platform.OS !== "web") {
  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldShowBanner: true,
      shouldShowList: true,
      shouldPlaySound: true,
      shouldSetBadge: false
    })
  });
}

// Payload: { "screen": "/technicians" }. Tanpa tujuan -> kembali ke beranda.
function routeToMissionScreen(
  data: Record<string, unknown> | undefined,
  router: ReturnType<typeof useRouter>
) {
  const screen = typeof data?.screen === "string" ? data.screen : null;

  if (screen) {
    router.push(screen as Parameters<typeof router.push>[0]);
  } else {
    router.push("/");
  }
}

type NotificationData = Record<string, unknown> | undefined;

type PendingNotificationRoute = {
  data: NotificationData;
  source: "cold-start" | "tap";
};

function getNotificationResponseKey(
  response: Notifications.NotificationResponse
) {
  return `${response.notification.request.identifier}:${response.actionIdentifier}`;
}

// Modul 6 bagian 4.2 — siklus hidup notifikasi:
// cold start, foreground, dan tap notifikasi dari background.
// Respons yang masuk sebelum auth & navigasi siap akan diantrekan dulu,
// lalu masing-masing respons hanya diproses sekali.
function useNotificationObserver(ready: boolean) {
  const router = useRouter();
  const [pendingRoutes, setPendingRoutes] = useState<
    PendingNotificationRoute[]
  >([]);
  const handledResponsesRef = useRef<Set<string>>(new Set());

  useEffect(() => {
    if (Platform.OS === "web") return;

    let active = true;

    const enqueueResponse = (
      response: Notifications.NotificationResponse,
      source: PendingNotificationRoute["source"]
    ) => {
      const responseKey = getNotificationResponseKey(response);
      if (handledResponsesRef.current.has(responseKey)) {
        return;
      }
      handledResponsesRef.current.add(responseKey);

      const data = response.notification.request.content.data as NotificationData;
      console.log(
        source === "cold-start"
          ? "Aplikasi dibuka dari notifikasi (cold start):"
          : "Notifikasi diketuk dengan payload:",
        data
      );

      setPendingRoutes((current) => [...current, { data, source }]);

      // Respons terakhir sudah tercatat; bersihkan agar tidak diproses ulang.
      void Notifications.clearLastNotificationResponseAsync().catch(() => {
        // Pembersihan respons terakhir bersifat opsional.
      });
    };

    // Cold start: aplikasi dibuka dengan mengetuk notifikasi saat aplikasi mati.
    Notifications.getLastNotificationResponseAsync()
      .then((response) => {
        if (active && response) {
          enqueueResponse(response, "cold-start");
        }
      })
      .catch((error) => {
        console.warn("Gagal membaca respons notifikasi terakhir:", error);
      });

    // Foreground: notifikasi tiba saat aplikasi sedang aktif.
    const receivedListener = Notifications.addNotificationReceivedListener(
      (notification) => {
        console.log("Notifikasi diterima saat foreground:", notification.request.content);
      }
    );

    // Background: pengguna mengetuk notifikasi dari tray sistem.
    const responseListener =
      Notifications.addNotificationResponseReceivedListener((response) => {
        if (active) {
          enqueueResponse(response, "tap");
        }
      });

    // Pembersihan langganan agar tidak ada kebocoran memori.
    return () => {
      active = false;
      receivedListener.remove();
      responseListener.remove();
    };
  }, []);

  useEffect(() => {
    if (!ready || pendingRoutes.length === 0) return;

    const [next, ...rest] = pendingRoutes;
    routeToMissionScreen(next.data, router);
    setPendingRoutes(rest);
  }, [ready, pendingRoutes, router]);
}

function RootNavigator() {
  const { user, isLoading } = useAuth();
  const segments = useSegments();
  const router = useRouter();
  const params = useGlobalSearchParams();
  const hasNext = Array.isArray(params.next)
    ? params.next.length > 0
    : Boolean(params.next);

  useNotificationObserver(!isLoading);

  useEffect(() => {
    if (isLoading) return;

    const inModul4 = segments[0] === "modul4";
    const inLogin = inModul4 && segments[1] === "login";

    // Pengguna belum login tidak boleh masuk ke halaman
    if (inModul4 && !user && !inLogin) {
      router.replace("/modul4/login");
      return;
    }

    // Pengguna yang sudah login tidak perlu kembali ke halaman login,
    // kecuali sedang diarahkan balik ke halaman tujuan (?next=...).
    if (inLogin && user && !hasNext) {
      router.replace("/modul4");
    }
  }, [user, isLoading, segments, router, hasNext]);

  if (isLoading) {
    return (
      <View
        style={{
          flex: 1,
          justifyContent: "center",
          alignItems: "center",
        }}
      >
        <ActivityIndicator size="large" />
      </View>
    );
  }

  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="index" options={{ title: "ACare" }} />
      <Stack.Screen name="local" options={{ title: "Notifikasi Lokal" }} />
      <Stack.Screen name="push" options={{ title: "Push Token" }} />
      <Stack.Screen name="modul2" options={{ title: "Demo Modul 2" }} />
      <Stack.Screen name="detail" options={{ title: "Detail Demo Modul 2" }} />
      <Stack.Screen name="technicians/index" options={{ title: "Teknisi ACare" }} />
      <Stack.Screen name="technicians/search" options={{ title: "Cari Teknisi" }} />
      <Stack.Screen name="technicians/favorite" options={{ title: "Teknisi Favorit" }} />
      <Stack.Screen name="technicians/[id]" options={{ title: "Detail Teknisi" }} />
      <Stack.Screen name="modul4" options={{ title: "Modul 4" }} />
    </Stack>
  );
}

export default function RootLayout() {
  return (
    <AuthProvider>
      <StatusBar style="dark" />
      <RootNavigator />
    </AuthProvider>
  );
}
