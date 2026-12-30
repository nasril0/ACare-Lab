import AsyncStorage from "@react-native-async-storage/async-storage";
import type { Technician } from "../types/technician";

const FAVORITE_KEY = "@acare:favorite-technicians";

export async function getFavorites(): Promise<Technician[]> {
  try {
    const raw = await AsyncStorage.getItem(FAVORITE_KEY);
    if (!raw) {
      return [];
    }
    const parsed: unknown = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as Technician[]) : [];
  } catch {
    return [];
  }
}

async function saveFavorites(favorites: Technician[]): Promise<void> {
  await AsyncStorage.setItem(FAVORITE_KEY, JSON.stringify(favorites));
}

export async function isFavorite(id: number): Promise<boolean> {
  const favorites = await getFavorites();
  return favorites.some((technician) => technician.id === id);
}

export async function toggleFavorite(technician: Technician): Promise<boolean> {
  const favorites = await getFavorites();
  const exists = favorites.some((item) => item.id === technician.id);
  const nextFavorites = exists
    ? favorites.filter((item) => item.id !== technician.id)
    : [technician, ...favorites];

  await saveFavorites(nextFavorites);
  return !exists;
}

export async function removeFavorite(id: number): Promise<Technician[]> {
  const favorites = await getFavorites();
  const nextFavorites = favorites.filter((technician) => technician.id !== id);
  await saveFavorites(nextFavorites);
  return nextFavorites;
}

export async function clearFavorites(): Promise<void> {
  await AsyncStorage.removeItem(FAVORITE_KEY);
}
