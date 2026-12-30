import React, { useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { router, useLocalSearchParams } from "expo-router";
import { hasSupabaseConfig, supabase } from "../../lib/supabase";
import { colors } from "../../src/styles/acareStyles";
import { modul4Styles } from "../../src/styles/modul4Styles";

const getSafeNextRoute = (next: string | string[] | undefined): string | null => {
  const value = Array.isArray(next) ? next[0] : next;
  if (!value || !value.startsWith("/") || value.startsWith("//")) {
    return null;
  }
  return value;
};

export default function Modul4LoginScreen() {
  const params = useLocalSearchParams();
  const nextRoute = getSafeNextRoute(params.next);
  const targetRoute = nextRoute ?? "/modul4";

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [isRegistering, setIsRegistering] = useState(false);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  const handleAuth = async () => {
    const cleanEmail = email.trim();
    const cleanName = name.trim();

    if (!cleanEmail || !password) {
      Alert.alert("Data belum lengkap", "Masukkan email dan kata sandi terlebih dahulu.");
      return;
    }

    if (isRegistering && !cleanName) {
      Alert.alert("Nama belum diisi", "Masukkan nama untuk akun ACare kamu.");
      return;
    }

    setMessage("");
    setLoading(true);
    try {
      if (isRegistering) {
        const { data, error } = await supabase.auth.signUp({
          email: cleanEmail,
          password,
          options: {
            data: {
              name: cleanName,
              role: "customer"
            }
          }
        });

        if (error) {
          setMessage("Pendaftaran gagal: " + error.message);
          return;
        }

        if (data.session) {
          Alert.alert(
            "Pendaftaran berhasil",
            "Akun ACare berhasil dibuat dan kamu sudah masuk."
          );
          router.replace(targetRoute as any);
        } else {
          Alert.alert(
            "Pendaftaran berhasil",
            "Akun dibuat. Silakan masuk dengan kredensial tersebut."
          );
          setIsRegistering(false);
          setPassword("");
        }
        return;
      }

      const { error } = await supabase.auth.signInWithPassword({
        email: cleanEmail,
        password
      });

      if (error) {
        setMessage("Login gagal: " + error.message);
        return;
      }

      router.replace(targetRoute as any);
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : "Tidak dapat menghubungi server.";
      setMessage("Terjadi kesalahan: " + errorMessage);
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={modul4Styles.screen}>
      <ScrollView contentContainerStyle={modul4Styles.scroll} keyboardShouldPersistTaps="handled">
        <Pressable
          onPress={() => router.replace("/")}
          style={{ flexDirection: "row", alignItems: "center", gap: 6, alignSelf: "flex-start" }}
        >
          <Ionicons name="arrow-back" size={18} color={colors.navy} />
          <Text style={{ color: colors.navy, fontSize: 12, fontWeight: "700" }}>
            Kembali ke Beranda
          </Text>
        </Pressable>

        {!hasSupabaseConfig && (
          <View style={modul4Styles.warning}>
            <Ionicons name="warning-outline" size={18} color={colors.orange} />
            <Text style={modul4Styles.warningText}>
              Supabase belum dikonfigurasi. Isi EXPO_PUBLIC_SUPABASE_URL dan EXPO_PUBLIC_SUPABASE_ANON_KEY di .env, lalu jalankan ulang Expo dengan --clear.
            </Text>
          </View>
        )}

        <View style={modul4Styles.card}>
          <Text style={modul4Styles.eyebrow}>AKUN ACARE</Text>
          <Text style={modul4Styles.title}>{isRegistering ? "Buat akun baru" : "Masuk ke ACare"}</Text>
          <Text style={modul4Styles.subtitle}>
            {isRegistering
              ? "Daftar untuk mulai memesan teknisi AC dan memantau pesananmu."
              : nextRoute
                ? "Masuk untuk melanjutkan pemesanan servis AC."
                : "Kelola pesanan servis ACare dengan akunmu."}
          </Text>

          {isRegistering && (
            <View style={modul4Styles.field}>
              <Text style={modul4Styles.label}>Nama</Text>
              <TextInput
                value={name}
                onChangeText={setName}
                placeholder="Nama pelanggan"
                placeholderTextColor="#9AA7B6"
                style={modul4Styles.input}
                autoCapitalize="words"
              />
            </View>
          )}

          <View style={modul4Styles.field}>
            <Text style={modul4Styles.label}>Email</Text>
            <TextInput
              value={email}
              onChangeText={setEmail}
              placeholder="nama@gmail.com"
              placeholderTextColor="#9AA7B6"
              style={modul4Styles.input}
              keyboardType="email-address"
              autoCapitalize="none"
              autoCorrect={false}
            />
          </View>

          <View style={modul4Styles.field}>
            <Text style={modul4Styles.label}>Kata sandi</Text>
            <TextInput
              value={password}
              onChangeText={setPassword}
              placeholder="Minimal 6 karakter"
              placeholderTextColor="#9AA7B6"
              style={modul4Styles.input}
              secureTextEntry
            />
          </View>

          {message !== "" && (
            <View
              style={{
                backgroundColor: "#FEE2E2",
                padding: 12,
                borderRadius: 8,
                marginBottom: 12
              }}
            >
              <Text style={{ color: "#DC2626", fontSize: 13, textAlign: "center" }}>
                {message}
              </Text>
            </View>
          )}

          <Pressable
            onPress={handleAuth}
            disabled={loading}
            style={[modul4Styles.primaryButton, loading && modul4Styles.buttonDisabled]}
          >
            {loading ? (
              <ActivityIndicator color={colors.white} size="small" />
            ) : (
              <>
                <Ionicons name="log-in-outline" size={17} color={colors.white} />
                <Text style={modul4Styles.primaryButtonText}>
                  {isRegistering
                    ? "Daftar"
                    : nextRoute
                      ? "Masuk"
                      : "Masuk & Lihat Pesanan"}
                </Text>
              </>
            )}
          </Pressable>

          <Pressable
            onPress={() => setIsRegistering(!isRegistering)}
            style={modul4Styles.switchButton}
          >
            <Text style={modul4Styles.switchText}>
              {isRegistering ? "Sudah punya akun? Masuk di sini" : "Belum punya akun? Daftar di sini"}
            </Text>
          </Pressable>
        </View>
      </ScrollView>
    </View>
  );
}
