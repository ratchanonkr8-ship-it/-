import { motion } from "motion/react";
import {
  Phone,
  User,
  Calendar,
  Layers,
  Edit2,
  Trash2,
  CheckCircle2,
  LogOut,
  RotateCcw,
} from "lucide-react";
import { Booking } from "../types";
import { MONTH_ABBR_TH } from "../constants";

interface BookingCardProps {
  key?: any;
  booking: Booking;
  onEdit: (id: number) => void;
  onDelete: (id: number) => void;
  onCheckIn: (id: number) => void;
  onCheckOut: (id: number) => void;
  onReset: (id: number) => void;
  onPaymentStatusChange: (id: number, status: 'paid' | 'unpaid' | 'sponsored') => void;
  calculatePrice: (rooms: string[], ci: string, co: string) => { total: number; nights: number };
}

export default function BookingCard({
  booking,
  onEdit,
  onDelete,
  onCheckIn,
  onCheckOut,
  onReset,
  onPaymentStatusChange,
  calculatePrice,
}: BookingCardProps) {
  // Helper to format Thai date nicely e.g. 11 มิ.ย. 2569
  const formatThaiDate = (dateStr: string) => {
    if (!dateStr) return "";
    const [y, m, d] = dateStr.split("-");
    const thaiYear = parseInt(y, 10) + 543;
    const monthIndex = parseInt(m, 10);
    const month = MONTH_ABBR_TH[monthIndex] || "";
    return `${parseInt(d, 10)} ${month} ${thaiYear}`;
  };

  const getBookingState = () => {
    if (booking.actualCheckOut) return { id: "dn", label: "Check-out แล้ว", color: "text-neutral-500 bg-neutral-100 border-neutral-200" };
    if (booking.actualCheckIn) return { id: "ci", label: "Check-in แล้ว", color: "text-emerald-700 bg-emerald-50 border-emerald-200" };
    return { id: "up", label: "รอ Check-in", color: "text-amber-700 bg-amber-50 border-amber-200" };
  };

  const state = getBookingState();
  const { total, nights } = calculatePrice(booking.rooms, booking.checkIn, booking.checkOut);

  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.95 }}
      className="ios-squircle glass-panel p-6 shadow-apple-soft hover:shadow-apple-floating transition-shadow duration-300 relative border overflow-hidden flex flex-col gap-5"
    >
      {/* Top Header Row within the card */}
      <div className="flex items-start justify-between gap-3">
        <div className="flex gap-3">
          {/* Circular avatar */}
          <div className="w-10 h-10 rounded-full bg-gradient-to-br from-hotel-gold/15 to-hotel-gold/35 text-hotel-gold font-bold flex items-center justify-center text-sm shadow-inner shrink-0 leading-none border border-hotel-gold/10">
            {booking.name.replace(/คุณ|นาย|นางสาว|นาง|ดร\./g, "").trim().charAt(0) || "G"}
          </div>

          <div className="space-y-1 min-w-0">
            <h4 className="text-[15px] font-bold text-neutral-950 tracking-tight truncate">
              {booking.name}
            </h4>
            <div className="flex flex-wrap gap-1">
              {booking.rooms.map((room) => (
                <span
                  key={room}
                  className="inline-block px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-neutral-900 text-white tracking-wide uppercase shadow-sm"
                >
                  ห้อง {room}
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* Action Button cluster */}
        <div className="flex items-center gap-1">
          <motion.button
            whileHover={{ scale: 1.1, y: -1 }}
            whileTap={{ scale: 0.9 }}
            onClick={() => onEdit(booking.id)}
            className="p-2 text-neutral-500 hover:text-neutral-900 rounded-lg hover:bg-neutral-100 transition-colors"
            title="แก้ไขข้อมลู"
          >
            <Edit2 size={14} />
          </motion.button>
          <motion.button
            whileHover={{ scale: 1.1, y: -1 }}
            whileTap={{ scale: 0.9 }}
            onClick={() => onDelete(booking.id)}
            className="p-2 text-rose-500 hover:text-rose-700 rounded-lg hover:bg-rose-50 transition-colors"
            title="ลบรายการ"
          >
            <Trash2 size={14} />
          </motion.button>
        </div>
      </div>

      {/* Details body */}
      <div className="text-xs text-neutral-600 space-y-2 font-sans">
        <div className="flex items-center gap-2">
          <Calendar size={13} className="text-neutral-400 shrink-0" />
          <span className="font-semibold text-neutral-800">
            {formatThaiDate(booking.checkIn)} — {formatThaiDate(booking.checkOut)}
          </span>
          <span className="text-neutral-400 text-[10px] font-medium bg-neutral-100 px-1.5 py-0.5 rounded-md">
            ({nights} คืน)
          </span>
        </div>

        {booking.phone && (
          <div className="flex items-center gap-2">
            <Phone size={13} className="text-neutral-400 shrink-0" />
            <span>{booking.phone}</span>
          </div>
        )}

        {booking.notes && (
          <div className="mt-1 p-2 bg-neutral-50/50 rounded-lg border border-neutral-100 text-neutral-500 text-[11px] leading-relaxed italic">
            หมายเหตุ: {booking.notes}
          </div>
        )}

        {/* Real-time sync status badges */}
        <div className="flex items-center gap-2 mt-3 pt-2 border-t border-neutral-100/55">
          <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${state.color}`}>
            <span className={`w-1.5 h-1.5 rounded-full ${state.id === "ci" ? "bg-emerald-500" : state.id === "up" ? "bg-amber-400" : "bg-neutral-400"}`} />
            {state.label}
          </span>
        </div>
      </div>

      {/* Price tag summary banner */}
      <div className="bg-amber-500/[0.04] p-3.5 rounded-xl border border-amber-500/10 flex items-center justify-between text-xs">
        <span className="text-neutral-500 text-[11px] font-medium">ค่าที่พัก ({booking.rooms.length} ห้อง × {nights} คืน)</span>
        <span className="text-amber-600 font-extrabold text-[15px]">{total.toLocaleString()}฿</span>
      </div>

      {/* Check In / Out Control Center */}
      <div className="flex items-center gap-2 pt-1">
        {state.id === "up" && (
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => onCheckIn(booking.id)}
            className="flex-1 py-2 px-3 border border-transparent rounded-xl text-xs font-bold bg-hotel-gold hover:bg-neutral-900 text-neutral-950 hover:text-white shadow-md flex items-center justify-center gap-1.5 transition-all cursor-pointer"
          >
            <CheckCircle2 size={13} />
            Check-in ตอนนี้
          </motion.button>
        )}

        {state.id === "ci" && (
          <>
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => onCheckOut(booking.id)}
              className="flex-1 py-2 px-3 rounded-xl text-xs font-semibold bg-rose-50 border border-rose-200 text-rose-700 hover:bg-rose-100 hover:text-rose-800 flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
            >
              <LogOut size={13} />
              Check-out ตอนนี้
            </motion.button>
            <motion.button
              whileHover={{ scale: 1.1, rotate: -45 }}
              whileTap={{ scale: 0.9 }}
              onClick={() => onReset(booking.id)}
              className="p-2 border border-neutral-200 rounded-xl text-neutral-500 hover:text-neutral-900 transition-colors"
              title="รีเซ็ตสถานะการเช็คอิน"
            >
              <RotateCcw size={13} />
            </motion.button>
          </>
        )}

        {state.id === "dn" && (
          <>
            <div className="flex-1 text-[11px] text-neutral-400 font-semibold flex flex-col pt-1 pl-1">
              <span>เช็คอิน: {booking.actualCheckIn}</span>
              <span>เช็คเอาท์: {booking.actualCheckOut}</span>
            </div>
            <motion.button
              whileHover={{ scale: 1.1, rotate: -45 }}
              whileTap={{ scale: 0.9 }}
              onClick={() => onReset(booking.id)}
              className="p-2 border border-neutral-200 rounded-xl text-neutral-500 hover:text-neutral-900 transition-colors"
              title="รีเซ็ตเป็นรอเช็คอิน"
            >
              <RotateCcw size={13} />
            </motion.button>
          </>
        )}
      </div>

      {/* Payment Status Buttons */}
      <div className="flex items-center gap-2 pt-1 border-t border-neutral-100">
        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={() => onPaymentStatusChange(booking.id, 'paid')}
          className={`flex-1 py-1.5 px-2 rounded-lg text-[10px] font-bold border transition-colors cursor-pointer ${
            booking.paymentStatus === 'paid' 
              ? 'bg-emerald-50 text-emerald-700 border-emerald-200' 
              : 'bg-white text-neutral-500 border-neutral-200 hover:bg-neutral-50'
          }`}
        >
          จ่าย
        </motion.button>
        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={() => onPaymentStatusChange(booking.id, 'unpaid')}
          className={`flex-1 py-1.5 px-2 rounded-lg text-[10px] font-bold border transition-colors cursor-pointer ${
            booking.paymentStatus === 'unpaid' 
              ? 'bg-rose-50 text-rose-700 border-rose-200' 
              : 'bg-white text-neutral-500 border-neutral-200 hover:bg-neutral-50'
          }`}
        >
          ยังไม่ได้จ่าย
        </motion.button>
        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={() => onPaymentStatusChange(booking.id, 'sponsored')}
          className={`flex-1 py-1.5 px-2 rounded-lg text-[10px] font-bold border transition-colors cursor-pointer ${
            booking.paymentStatus === 'sponsored' 
              ? 'bg-blue-50 text-blue-700 border-blue-200' 
              : 'bg-white text-neutral-500 border-neutral-200 hover:bg-neutral-50'
          }`}
        >
          สนับสนุน
        </motion.button>
      </div>
    </motion.div>
  );
}
