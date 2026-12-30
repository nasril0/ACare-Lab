import type { ServiceCategory } from "../types";
import type {
  ApiUsersResponse,
  DummyUser,
  Technician,
  TechnicianStats
} from "../types/technician";
import { delay } from "../utils/delay";
import { requestJson } from "./api";

const SPECIALIZATIONS: ServiceCategory[] = [
  "Pembersihan",
  "Perawatan",
  "Perbaikan",
  "Instalasi"
];

const toTechnician = (user: DummyUser): Technician => ({
  id: user.id,
  name: `${user.firstName} ${user.lastName}`,
  email: user.email,
  phone: user.phone,
  image: user.image,
  company: user.company.name,
  city: user.address.city,
  country: user.address.country,
  specialization: SPECIALIZATIONS[user.id % SPECIALIZATIONS.length],
  rating: Number((4.5 + (user.id % 5) * 0.1).toFixed(1)),
  completedJobs: 32 + ((user.id * 17) % 140),
  experienceYears: 2 + (user.id % 9),
  available: user.id % 4 !== 0
});

const fetchTechnicians = (limit: number): Promise<Technician[]> =>
  requestJson<ApiUsersResponse>(`/users?limit=${limit}&delay=500`).then((response) =>
    response.users.map(toTechnician)
  );

export async function getTechnicians(limit = 12, retries = 2): Promise<Technician[]> {
  let lastError: unknown;

  for (let attempt = 0; attempt <= retries; attempt += 1) {
    try {
      return await fetchTechnicians(limit);
    } catch (error) {
      lastError = error;
      if (attempt < retries) {
        await delay(600 * (attempt + 1));
      }
    }
  }

  throw lastError instanceof Error
    ? lastError
    : new Error("Gagal memuat daftar teknisi.");
}

export async function searchTechnicians(query: string): Promise<Technician[]> {
  const keyword = query.trim();

  if (!keyword) {
    return [];
  }

  const response = await requestJson<ApiUsersResponse>(
    `/users/search?q=${encodeURIComponent(keyword)}&limit=20`
  );

  return response.users.map(toTechnician);
}

export const getTechnicianById = (id: number): Promise<Technician> =>
  new Promise<Technician>((resolve, reject) => {
    if (!Number.isFinite(id) || id <= 0) {
      reject(new Error("ID teknisi tidak valid."));
      return;
    }

    requestJson<DummyUser>(`/users/${id}`)
      .then((user) => resolve(toTechnician(user)))
      .catch((error: unknown) =>
        reject(
          error instanceof Error
            ? error
            : new Error("Gagal memuat detail teknisi.")
        )
      );
  });

export const getTechnicianStats = (
  technicians: Technician[],
  favorites: Technician[]
): TechnicianStats => ({
  total: technicians.length,
  available: technicians.filter((technician) => technician.available).length,
  favorites: favorites.length
});
