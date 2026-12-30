import React, { useCallback, useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  FlatList,
  Platform,
  Pressable,
  RefreshControl,
  Text,
  TextInput,
  View
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { hasSupabaseConfig } from "../../lib/supabase";
import { useAuth } from "../../src/context/AuthContext";
import { services } from "../../src/data/services";
import {
  createOrder,
  deleteOrder,
  fetchOrders,
  updateOrderStatus
} from "../../src/services/orderService";
import { colors } from "../../src/styles/acareStyles";
import { modul4Styles } from "../../src/styles/modul4Styles";
import type { ServiceOrder, ServiceOrderStatus } from "../../src/types";

export default function Modul4DashboardScreen() {
  const router = useRouter();
  const { user, signOut } = useAuth();
  const [orders, setOrders] = useState<ServiceOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [signingOut, setSigningOut] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [title, setTitle] = useState("");
  const [serviceName, setServiceName] = useState(services[0].name);
  const [customerName, setCustomerName] = useState("");
  const [schedule, setSchedule] = useState("");
  const [address, setAddress] = useState("");

  const loadOrders = useCallback(async () => {
    try {
      const data = await fetchOrders();
      setOrders(data);
    } catch (error) {
      const message = error instanceof Error ? error.message : "Gagal memuat pesanan.";
      if (message.includes("does not exist") || message.includes("PGRST205")) {
        Alert.alert("Tabel belum ada", "Jalankan supabase/service_orders.sql di SQL Editor Supabase.");
      } else {
        Alert.alert("Sinkronisasi gagal", message);
      }
      setOrders([]);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadOrders();
  }, [loadOrders, user?.id]);

  const onRefresh = () => {
    setRefreshing(true);
    loadOrders();
  };

  const handleCreate = async () => {
    const cleanTitle = title.trim();
    const cleanCustomer = customerName.trim();

    if (!cleanTitle || !cleanCustomer) {
      Alert.alert("Data belum lengkap", "Isi judul pesanan dan nama pelanggan.");
      return;
    }

    if (!user) {
      return;
    }

    setSubmitting(true);
    try {
      await createOrder(user.id, {
        title: cleanTitle,
        service_name: serviceName,
        customer_name: cleanCustomer,
        schedule: schedule.trim() || null,
        address: address.trim() || null
      });
      setTitle("");
      setCustomerName("");
      setSchedule("");
      setAddress("");
      await loadOrders();
    } catch (error) {
      const message = error instanceof Error ? error.message : "Gagal menyimpan pesanan.";
      Alert.alert("Pesanan gagal dibuat", message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleToggleStatus = async (item: ServiceOrder) => {
    const nextStatus: ServiceOrderStatus =
      item.status === "completed" ? "pending" : "completed";

    setOrders((current) =>
      current.map((order) =>
        order.id === item.id ? { ...order, status: nextStatus } : order
      )
    );

    try {
      await updateOrderStatus(item.id, nextStatus);
    } catch (error) {
      const message = error instanceof Error ? error.message : "Gagal memperbarui status.";
      Alert.alert("Pembaruan gagal", message);
      loadOrders();
    }
  };

  const handleDelete = async (id: string) => {
    setOrders((current) => current.filter((order) => order.id !== id));

    try {
      await deleteOrder(id);
    } catch (error) {
      const message = error instanceof Error ? error.message : "Gagal menghapus pesanan.";
      Alert.alert("Penghapusan gagal", message);
      loadOrders();
    }
  };

  const confirmDelete = (id: string, title: string) => {
    if (Platform.OS === "web") {
      const confirmed =
        typeof globalThis.confirm === "function" &&
        globalThis.confirm(`Hapus pesanan "${title}" dari cloud?`);
      if (confirmed) {
        void handleDelete(id);
      }
      return;
    }

    Alert.alert(
      "Hapus pesanan?",
      `Pesanan "${title}" akan dihapus dari cloud.`,
      [
        { text: "Batal", style: "cancel" },
        { text: "Hapus", style: "destructive", onPress: () => void handleDelete(id) }
      ]
    );
  };

  const handleSignOut = async () => {
    setSigningOut(true);
    try {
      await signOut();
    } catch (error) {
      const message = error instanceof Error ? error.message : "Gagal keluar dari akun.";
      Alert.alert("Keluar gagal", message);
    } finally {
      setSigningOut(false);
    }
  };

  const renderOrder = ({ item }: { item: ServiceOrder }) => {
    const completed = item.status === "completed";
    return (
      <View style={modul4Styles.orderCard}>
        <View style={modul4Styles.orderTop}>
          <Text style={modul4Styles.orderName}>{item.title}</Text>
          <View
            style={[
              modul4Styles.statusPill,
              completed ? modul4Styles.statusCompleted : modul4Styles.statusPending
            ]}
          >
            <Text
              style={completed ? modul4Styles.statusTextCompleted : modul4Styles.statusTextPending}
            >
              {completed ? "Selesai" : "Menunggu"}
            </Text>
          </View>
        </View>
        <View style={modul4Styles.orderRow}>
          <Text style={modul4Styles.orderLabel}>Layanan</Text>
          <Text style={modul4Styles.orderValue}>{item.service_name}</Text>
        </View>
        <View style={modul4Styles.orderRow}>
          <Text style={modul4Styles.orderLabel}>Pelanggan</Text>
          <Text style={modul4Styles.orderValue}>{item.customer_name}</Text>
        </View>
        {item.schedule ? (
          <View style={modul4Styles.orderRow}>
            <Text style={modul4Styles.orderLabel}>Jadwal</Text>
            <Text style={modul4Styles.orderValue}>{item.schedule}</Text>
          </View>
        ) : null}
        {item.address ? (
          <View style={modul4Styles.orderRow}>
            <Text style={modul4Styles.orderLabel}>Alamat</Text>
            <Text style={modul4Styles.orderValue}>{item.address}</Text>
          </View>
        ) : null}
        <View style={modul4Styles.orderActions}>
          <Pressable style={modul4Styles.actionButton} onPress={() => handleToggleStatus(item)}>
            <Text style={modul4Styles.actionText}>
              {completed ? "Tandai menunggu" : "Tandai selesai"}
            </Text>
          </Pressable>
          <Pressable
            style={[modul4Styles.actionButton, modul4Styles.actionDanger]}
            onPress={() => confirmDelete(item.id, item.title)}
          >
            <Text style={modul4Styles.actionTextDanger}>Hapus</Text>
          </Pressable>
        </View>
      </View>
    );
  };

  const displayName = String(
    user?.user_metadata?.name ?? user?.email?.split("@")[0] ?? "Pelanggan"
  );

  return (
    <View style={modul4Styles.screen}>
      <FlatList
        data={orders}
        keyExtractor={(item) => item.id}
        renderItem={renderOrder}
        contentContainerStyle={modul4Styles.scroll}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.blue} />
        }
        ListHeaderComponent={
          <>
            <Pressable
              onPress={() => router.replace("/")}
              style={{ flexDirection: "row", alignItems: "center", gap: 6, alignSelf: "flex-start" }}
            >
              <Ionicons name="arrow-back" size={18} color={colors.navy} />
              <Text style={{ color: colors.navy, fontSize: 12, fontWeight: "700" }}>
                Kembali ke Beranda
              </Text>
            </Pressable>

            <View style={modul4Styles.header}>
              <View style={modul4Styles.headerLeft}>
                <Text style={modul4Styles.eyebrow}>DATABASE & AUTENTIKASI</Text>
                <Text style={modul4Styles.title}>Pesanan Servis Cloud</Text>
                <Text style={modul4Styles.subtitle}>Masuk sebagai {displayName}</Text>
              </View>
              <Pressable
                onPress={handleSignOut}
                disabled={signingOut}
                style={[modul4Styles.signOutButton, signingOut && modul4Styles.buttonDisabled]}
              >
                {signingOut ? (
                  <ActivityIndicator size="small" color={colors.blue} />
                ) : (
                  <Text style={modul4Styles.signOutText}>Keluar</Text>
                )}
              </Pressable>
            </View>

            {!hasSupabaseConfig && (
              <View style={modul4Styles.warning}>
                <Ionicons name="warning-outline" size={18} color={colors.orange} />
                <Text style={modul4Styles.warningText}>
                  Supabase belum dikonfigurasi. Isi file .env dan jalankan SQL sebelum memakai fitur cloud.
                </Text>
              </View>
            )}

            <View style={modul4Styles.card}>
              <Text style={modul4Styles.cardTitle}>Buat pesanan servis</Text>
              <View style={modul4Styles.field}>
                <Text style={modul4Styles.label}>Judul pesanan</Text>
                <TextInput
                  value={title}
                  onChangeText={setTitle}
                  placeholder="Contoh: Servis AC kamar utama"
                  placeholderTextColor="#9AA7B6"
                  style={modul4Styles.input}
                />
              </View>
              <View style={modul4Styles.field}>
                <Text style={modul4Styles.label}>Jenis layanan</Text>
                <View style={modul4Styles.chipRow}>
                  {services.map((service) => {
                    const selected = serviceName === service.name;
                    return (
                      <Pressable
                        key={service.id}
                        onPress={() => setServiceName(service.name)}
                        style={[modul4Styles.chip, selected && modul4Styles.chipSelected]}
                      >
                        <Text style={[modul4Styles.chipText, selected && modul4Styles.chipTextSelected]}>
                          {service.name}
                        </Text>
                      </Pressable>
                    );
                  })}
                </View>
              </View>
              <View style={modul4Styles.field}>
                <Text style={modul4Styles.label}>Nama pelanggan</Text>
                <TextInput
                  value={customerName}
                  onChangeText={setCustomerName}
                  placeholder="Contoh: Andi Pratama"
                  placeholderTextColor="#9AA7B6"
                  style={modul4Styles.input}
                />
              </View>
              <View style={modul4Styles.field}>
                <Text style={modul4Styles.label}>Jadwal (opsional)</Text>
                <TextInput
                  value={schedule}
                  onChangeText={setSchedule}
                  placeholder="Contoh: 10 Okt 2026 · 11.00"
                  placeholderTextColor="#9AA7B6"
                  style={modul4Styles.input}
                />
              </View>
              <View style={modul4Styles.field}>
                <Text style={modul4Styles.label}>Alamat (opsional)</Text>
                <TextInput
                  value={address}
                  onChangeText={setAddress}
                  placeholder="Alamat lokasi servis"
                  placeholderTextColor="#9AA7B6"
                  style={modul4Styles.input}
                />
              </View>
              <Pressable
                onPress={handleCreate}
                disabled={submitting}
                style={[modul4Styles.primaryButton, submitting && modul4Styles.buttonDisabled]}
              >
                {submitting ? (
                  <ActivityIndicator color={colors.white} size="small" />
                ) : (
                  <>
                    <Ionicons name="cloud-upload-outline" size={17} color={colors.white} />
                    <Text style={modul4Styles.primaryButtonText}>Simpan ke Cloud</Text>
                  </>
                )}
              </Pressable>
            </View>

            <View>
              <Text style={modul4Styles.listTitle}>Daftar pesanan</Text>
              <Text style={modul4Styles.listMeta}>
                Tarik ke bawah untuk menyegarkan data dari Supabase.
              </Text>
            </View>
          </>
        }
        ListEmptyComponent={
          loading ? (
            <View style={modul4Styles.loadingBox}>
              <ActivityIndicator size="small" color={colors.blue} />
              <Text style={modul4Styles.loadingText}>Memuat pesanan dari cloud...</Text>
            </View>
          ) : (
            <View style={modul4Styles.emptyCard}>
              <Ionicons name="cloud-outline" size={30} color="#9AA7B6" />
              <Text style={modul4Styles.emptyTitle}>Belum ada pesanan cloud</Text>
              <Text style={modul4Styles.emptyText}>
                Pesanan yang kamu buat akan muncul di sini dan hanya terlihat oleh akunmu.
              </Text>
            </View>
          )
        }
      />
    </View>
  );
}
