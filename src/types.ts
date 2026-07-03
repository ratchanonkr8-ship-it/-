export interface Booking {
  id: number;
  name: string;
  phone: string;
  rooms: string[]; // e.g., ["V1", "V2"]
  checkIn: string; // ISO date string: YYYY-MM-DD
  checkOut: string; // ISO date string: YYYY-MM-DD
  notes: string;
  actualCheckIn: string | null; // formatted TS or null
  actualCheckOut: string | null; // formatted TS or null
  paymentStatus?: 'paid' | 'unpaid' | 'sponsored' | null;
}

export type RoomId = "V1" | "V2" | "V3" | "4" | "5" | "6" | "7" | "8" | "9";

export interface Room {
  id: RoomId;
  type: "VIP พิเศษ" | "VIP" | "สแตนดาร์ด";
  price: number;
}

export type TabId = "rooms" | "bookings" | "revenue" | "dash";

export interface ToastMessage {
  id: string;
  text: string;
  type: "success" | "error" | "info";
}
