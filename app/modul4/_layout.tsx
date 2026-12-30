import React, { useEffect } from "react";
import { Stack, useGlobalSearchParams, usePathname, useRouter } from "expo-router";
import { ActivityIndicator, View } from "react-native";
import { useAuth } from "../../src/context/AuthContext";
import { colors } from "../../src/styles/acareStyles";

export default function Modul4Layout() {
  const { session, isLoading } = useAuth();
  const pathname = usePathname();
  const router = useRouter();
  const params = useGlobalSearchParams();
  const hasNext = Array.isArray(params.next)
    ? params.next.length > 0
    : Boolean(params.next);

  useEffect(() => {
    if (isLoading) {
      return;
    }

    const inLogin = pathname.startsWith("/modul4/login");

    if (!session && !inLogin) {
      router.replace("/modul4/login" as any);
    } else if (session && inLogin && !hasNext) {
      router.replace("/modul4" as any);
    }
  }, [session, isLoading, pathname, router, hasNext]);

  if (isLoading) {
    return (
      <View style={{ flex: 1, alignItems: "center", justifyContent: "center", backgroundColor: colors.background }}>
        <ActivityIndicator size="large" color={colors.blue} />
      </View>
    );
  }

  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="index" />
      <Stack.Screen name="login" />
    </Stack>
  );
}
