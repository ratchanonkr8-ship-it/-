import { Room, Booking } from "./types";

export const CUSTOM_ROOMS: Room[] = [
  { id: "V1", type: "VIP พิเศษ", price: 600 },
  { id: "V2", type: "VIP", price: 400 },
  { id: "V3", type: "VIP", price: 400 },
  { id: "4", type: "สแตนดาร์ด", price: 300 },
  { id: "5", type: "สแตนดาร์ด", price: 300 },
  { id: "6", type: "สแตนดาร์ด", price: 300 },
  { id: "7", type: "สแตนดาร์ด", price: 300 },
  { id: "8", type: "สแตนดาร์ด", price: 300 },
  { id: "9", type: "สแตนดาร์ด", price: 300 },
];

export const INITIAL_BOOKINGS: Booking[] = [
  {
    id: 1,
    name: "คุณวรวุฒิ สุขสบาย",
    phone: "081-223-4455",
    rooms: ["V1"],
    checkIn: "2026-06-11",
    checkOut: "2026-06-13",
    notes: "ขอเตียงเสริมและผ้าห่มเพิ่ม 1 ผืน",
    actualCheckIn: "11/06/2569 13:15 น.",
    actualCheckOut: null,
  },
  {
    id: 2,
    name: "คุณสมชาย อบอุ่นใจ",
    phone: "089-998-8877",
    rooms: ["4", "5"],
    checkIn: "2026-06-11",
    checkOut: "2026-06-12",
    notes: "จอง 2 ห้องสำหรับครอบครัว ขอชั้นล่าง",
    actualCheckIn: null,
    actualCheckOut: null,
  },
  {
    id: 3,
    name: "คุณจิราพร สมบัติเจริญ",
    phone: "085-333-2211",
    rooms: ["V2"],
    checkIn: "2026-06-10",
    checkOut: "2026-06-11",
    notes: "เดินทางด้วยรถส่วนตัว ที่จอดรถสะดวกสบาย",
    actualCheckIn: "10/06/2569 14:02 น.",
    actualCheckOut: "11/06/2569 11:45 น.",
  },
  {
    id: 4,
    name: "คุณอลิสา แก้วเก้า",
    phone: "087-654-3210",
    rooms: ["V3", "6"],
    checkIn: "2026-06-14",
    checkOut: "2026-06-17",
    notes: "เดินทางมาสัมมนาบริษัท ต้องการใบเสร็จแยก",
    actualCheckIn: null,
    actualCheckOut: null,
  }
];

export const MONTHS_TH = [
  "มกราคม", "กุมภาพันธ์", "มีนาคม", "เมษายน", "พฤษภาคม", "มิถุนายน",
  "กรกฎาคม", "สิงหาคม", "กันยายน", "ตุลาคม", "พฤศจิกายน", "ธันวาคม"
];

export const MONTH_ABBR_TH = [
  "", "ม.ค.", "ก.พ.", "มี.ค.", "เม.ย.", "พ.ค.", "มิ.ย.", "ก.ค.", "ส.ค.", "ก.ย.", "ต.ค.", "พ.ย.", "ธ.ค."
];
