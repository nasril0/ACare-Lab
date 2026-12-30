import type { ACService } from "../types";

export const services: ACService[] = [
  {
    id: "svc-01",
    name: "Cuci AC",
    description: "Membersihkan filter dan unit AC agar tetap dingin.",
    price: 75000,
    duration: "45–60 menit",
    category: "Pembersihan",
    icon: "wind"
  },
  {
    id: "svc-02",
    name: "Isi Freon",
    description: "Pemeriksaan tekanan dan pengisian freon sesuai kebutuhan.",
    price: 150000,
    duration: "45 menit",
    category: "Perawatan",
    icon: "thermometer"
  },
  {
    id: "svc-03",
    name: "Perbaikan AC",
    description: "Pengecekan awal untuk AC yang tidak dingin atau bermasalah.",
    price: 100000,
    duration: "60–90 menit",
    category: "Perbaikan",
    icon: "wrench"
  },
  {
    id: "svc-04",
    name: "Instalasi AC",
    description: "Bantuan pemasangan unit AC baru.",
    price: 250000,
    duration: "2–3 jam",
    category: "Instalasi",
    icon: "settings"
  }
];
