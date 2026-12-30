import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { Platform } from "react-native";
import * as SecureStore from "expo-secure-store";

type WebStorage = {
  getItem: (key: string) => string | null;
  setItem: (key: string, value: string) => void;
  removeItem: (key: string) => void;
};

const webMemoryStore: Record<string, string> = {};

const getWebStorage = (): WebStorage | undefined =>
  (globalThis as { localStorage?: WebStorage }).localStorage;

const ExpoSecureStoreAdapter = {
  getItem: (key: string) => {
    if (Platform.OS === "web") {
      const storage = getWebStorage();
      return Promise.resolve(storage ? storage.getItem(key) : webMemoryStore[key] ?? null);
    }
    return SecureStore.getItemAsync(key);
  },
  setItem: (key: string, value: string) => {
    if (Platform.OS === "web") {
      const storage = getWebStorage();
      if (storage) {
        storage.setItem(key, value);
      } else {
        webMemoryStore[key] = value;
      }
      return Promise.resolve();
    }
    return SecureStore.setItemAsync(key, value);
  },
  removeItem: (key: string) => {
    if (Platform.OS === "web") {
      const storage = getWebStorage();
      if (storage) {
        storage.removeItem(key);
      } else {
        delete webMemoryStore[key];
      }
      return Promise.resolve();
    }
    return SecureStore.deleteItemAsync(key);
  }
};

const supabaseUrl = process.env.EXPO_PUBLIC_SUPABASE_URL || "";
const supabaseAnonKey = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY || "";

export const hasSupabaseConfig = Boolean(supabaseUrl && supabaseAnonKey);

const configError = () =>
  new Error(
    "Supabase belum dikonfigurasi. Isi EXPO_PUBLIC_SUPABASE_URL dan EXPO_PUBLIC_SUPABASE_ANON_KEY di .env, lalu restart Expo dengan --clear."
  );

const createOfflineQuery = (): any => {
  const query: any = {
    select: () => query,
    update: () => query,
    delete: () => query,
    eq: () => Promise.resolve({ data: [], error: configError() }),
    order: () => Promise.resolve({ data: [], error: configError() }),
    insert: () => Promise.resolve({ data: [], error: configError() })
  };
  return query;
};

const offlineSupabase = {
  auth: {
    getSession: async () => ({ data: { session: null }, error: configError() }),
    onAuthStateChange: () => ({
      data: { subscription: { unsubscribe: () => undefined } }
    }),
    signOut: async () => ({ error: configError() }),
    signUp: async () => ({
      data: { user: null, session: null },
      error: configError()
    }),
    signInWithPassword: async () => ({
      data: { user: null, session: null },
      error: configError()
    })
  },
  from: () => createOfflineQuery()
} as unknown as SupabaseClient;

export const supabase: SupabaseClient = hasSupabaseConfig
  ? createClient(supabaseUrl, supabaseAnonKey, {
      auth: {
        storage: ExpoSecureStoreAdapter,
        autoRefreshToken: true,
        persistSession: true,
        detectSessionInUrl: false
      }
    })
  : offlineSupabase;
