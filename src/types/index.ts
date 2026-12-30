export type ServiceCategory = "Pembersihan" | "Perbaikan" | "Instalasi" | "Perawatan";

export interface ACService {
  id: string;
  name: string;
  description: string;
  price: number;
  duration: string;
  category: ServiceCategory;
  icon: string;
}

export type BookingStatus =
  | "Menunggu Konfirmasi"
  | "Dikonfirmasi"
  | "Teknisi Menuju Lokasi"
  | "Sedang Dikerjakan"
  | "Selesai"
  | "Dibatalkan";

export type OrderStatus = BookingStatus;

export interface OrderLocation {
  latitude: number;
  longitude: number;
  accuracy: number | null;
}

export type DeviceAttachmentKind = "document" | "photo";

export interface DeviceAttachment {
  uri: string;
  name: string;
  kind: DeviceAttachmentKind;
  mimeType?: string | null;
  size?: number | null;
}

export interface ACOrder {
  id: string;
  service: ACService;
  date: string;
  time: string;
  address: string;
  note: string;
  status: OrderStatus;
  customerName: string;
  location?: OrderLocation | null;
  attachment?: DeviceAttachment | null;
}

export interface ServiceBooking {
  id: string;
  user_id: string;
  customer_name: string;
  service_name: string;
  schedule: string;
  address: string;
  note: string | null;
  location: OrderLocation | null;
  attachment_name: string | null;
  status: BookingStatus;
  technician_id: string | null;
  technician_name: string | null;
  created_at: string;
  updated_at: string;
}

export interface NewServiceBooking {
  customer_name: string;
  service_name: string;
  schedule: string;
  address: string;
  note: string | null;
  location: OrderLocation | null;
  attachment_name: string | null;
}

export type ServiceOrderStatus = "pending" | "completed";

export interface ServiceOrder {
  id: string;
  user_id: string;
  title: string;
  service_name: string;
  customer_name: string;
  schedule: string | null;
  address: string | null;
  status: ServiceOrderStatus;
  created_at: string;
}

export interface NewServiceOrder {
  title: string;
  service_name: string;
  customer_name: string;
  schedule: string | null;
  address: string | null;
}
