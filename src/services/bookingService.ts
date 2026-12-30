import { supabase } from "../../lib/supabase";
import type {
  BookingStatus,
  NewServiceBooking,
  ServiceBooking
} from "../types";

const BOOKINGS_TABLE = "service_bookings";

export async function fetchBookings(): Promise<ServiceBooking[]> {
  const { data, error } = await supabase
    .from(BOOKINGS_TABLE)
    .select("*")
    .order("created_at", { ascending: false });

  if (error) {
    throw error;
  }

  return (data ?? []) as ServiceBooking[];
}

export async function createBooking(
  userId: string,
  input: NewServiceBooking
): Promise<ServiceBooking> {
  const { data, error } = await supabase
    .from(BOOKINGS_TABLE)
    .insert([{ ...input, user_id: userId }])
    .select("*")
    .single();

  if (error) {
    throw error;
  }

  if (!data) {
    throw new Error("Pesanan tidak berhasil disimpan.");
  }

  return data as ServiceBooking;
}

export async function updateBookingStatus(
  id: string,
  currentStatus: BookingStatus,
  nextStatus: BookingStatus
): Promise<ServiceBooking> {
  const { data, error } = await supabase
    .from(BOOKINGS_TABLE)
    .update({ status: nextStatus })
    .eq("id", id)
    .eq("status", currentStatus)
    .select("*")
    .maybeSingle();

  if (error) {
    throw error;
  }

  if (!data) {
    throw new Error(
      "Status pesanan tidak dapat diperbarui. Mungkin pesanan sudah berubah atau bukan milik akun ini."
    );
  }

  return data as ServiceBooking;
}

export async function claimBooking(
  id: string,
  technicianId: string,
  technicianName: string
): Promise<ServiceBooking> {
  const { data, error } = await supabase
    .from(BOOKINGS_TABLE)
    .update({
      status: "Teknisi Menuju Lokasi",
      technician_id: technicianId,
      technician_name: technicianName
    })
    .eq("id", id)
    .eq("status", "Dikonfirmasi")
    .is("technician_id", null)
    .select("*")
    .maybeSingle();

  if (error) {
    throw error;
  }

  if (!data) {
    throw new Error(
      "Pesanan sudah diambil teknisi lain atau statusnya sudah berubah."
    );
  }

  return data as ServiceBooking;
}
