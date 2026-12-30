import { supabase } from "../../lib/supabase";
import type { NewServiceOrder, ServiceOrder, ServiceOrderStatus } from "../types";

export async function fetchOrders(): Promise<ServiceOrder[]> {
  const { data, error } = await supabase
    .from("service_orders")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) {
    throw error;
  }

  return (data ?? []) as ServiceOrder[];
}

export async function createOrder(userId: string, input: NewServiceOrder): Promise<void> {
  const { error } = await supabase.from("service_orders").insert([
    {
      ...input,
      user_id: userId
    }
  ]);

  if (error) {
    throw error;
  }
}

export async function updateOrderStatus(id: string, status: ServiceOrderStatus): Promise<void> {
  const { error } = await supabase
    .from("service_orders")
    .update({ status })
    .eq("id", id);

  if (error) {
    throw error;
  }
}

export async function deleteOrder(id: string): Promise<void> {
  const { error } = await supabase.from("service_orders").delete().eq("id", id);

  if (error) {
    throw error;
  }
}
