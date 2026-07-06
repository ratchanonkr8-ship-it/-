import { motion, AnimatePresence } from "motion/react";
import { X, Calendar, Phone, CreditCard, Hash, MapPin, Clipboard, FileText } from "lucide-react";
import { Booking } from "../types";

interface ViewBookingModalProps {
  booking: Booking | null;
  onClose: () => void;
  calculatePrice: (rooms: string[], ci: string, co: string) => { total: number; nights: number };
}

export function ViewBookingModal({ booking, onClose, calculatePrice }: ViewBookingModalProps) {
  if (!booking) return null;

  const { total, nights } = calculatePrice(booking.rooms, booking.checkIn, booking.checkOut);

  const getThaiFormattedDate = (dateString: string) => {
    const d = new Date(dateString);
    if (isNaN(d.getTime())) return dateString;
    const months = [
      "ม.ค.", "ก.พ.", "มี.ค.", "เม.ย.", "พ.ค.", "มิ.ย.",
      "ก.ค.", "ส.ค.", "ก.ย.", "ต.ค.", "พ.ย.", "ธ.ค."
    ];
    return `${d.getDate()} ${months[d.getMonth()]} ${d.getFullYear() + 543}`;
  };

  const getStatusText = (status: 'paid' | 'unpaid' | 'sponsored' | null | undefined) => {
    if (status === 'paid') return 'จ่ายเงินแล้ว';
    if (status === 'unpaid') return 'ยังไม่ได้จ่ายเงิน';
    if (status === 'sponsored') return 'สนับสนุน';
    return 'ยังไม่ระบุสถานะการชำระเงิน';
  };
  
  const getStatusColor = (status: 'paid' | 'unpaid' | 'sponsored' | null | undefined) => {
    if (status === 'paid') return 'bg-emerald-50 text-emerald-700 border-emerald-200';
    if (status === 'unpaid') return 'bg-rose-50 text-rose-700 border-rose-200';
    if (status === 'sponsored') return 'bg-blue-50 text-blue-700 border-blue-200';
    return 'bg-neutral-50 text-neutral-600 border-neutral-200';
  };

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-50 bg-black/40 backdrop-blur-sm flex items-center justify-center p-4"
      >
        <motion.div
          initial={{ scale: 0.95, opacity: 0, y: 10 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          exit={{ scale: 0.95, opacity: 0, y: -10 }}
          className="bg-white w-full max-w-sm rounded-[24px] shadow-2xl overflow-hidden font-sans border border-neutral-100"
        >
          {/* Header */}
          <div className="px-5 py-4 flex justify-between items-center border-b border-neutral-100 bg-neutral-50/50">
            <h3 className="font-bold text-neutral-800 flex items-center gap-2">
              <Clipboard size={16} className="text-neutral-500" />
              รายละเอียดการจอง
            </h3>
            <button
              onClick={onClose}
              className="p-1.5 bg-neutral-100 hover:bg-neutral-200 text-neutral-600 rounded-full transition-colors cursor-pointer"
            >
              <X size={16} />
            </button>
          </div>

          {/* Content */}
          <div className="p-5 space-y-4">
            
            {/* Guest Info */}
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 text-white flex items-center justify-center font-bold text-lg flex-shrink-0 shadow-inner">
                {booking.name.charAt(0)}
              </div>
              <div>
                <p className="font-extrabold text-neutral-900 text-base">{booking.name}</p>
                <div className="flex items-center gap-1.5 text-neutral-500 text-xs mt-0.5">
                  <Phone size={12} />
                  <span>{booking.phone || "-"}</span>
                </div>
              </div>
            </div>

            {/* Room & Dates */}
            <div className="bg-neutral-50 rounded-xl p-3.5 border border-neutral-100 space-y-3">
              <div className="flex items-center gap-2 text-sm">
                <MapPin size={14} className="text-indigo-500" />
                <span className="font-semibold text-neutral-700">ห้องพัก:</span>
                <span className="font-bold text-indigo-700">{booking.rooms.join(", ")}</span>
              </div>
              
              <div className="grid grid-cols-2 gap-3 pt-2 border-t border-neutral-200">
                <div>
                  <p className="text-[10px] uppercase font-bold text-neutral-400 mb-0.5 flex items-center gap-1">
                    <Calendar size={10} /> Check-in
                  </p>
                  <p className="text-xs font-semibold text-neutral-800">{getThaiFormattedDate(booking.checkIn)}</p>
                  {booking.actualCheckIn && (
                    <p className="text-[10px] text-emerald-600 font-medium mt-0.5">จริง: {booking.actualCheckIn}</p>
                  )}
                </div>
                <div>
                  <p className="text-[10px] uppercase font-bold text-neutral-400 mb-0.5 flex items-center gap-1">
                    <Calendar size={10} /> Check-out
                  </p>
                  <p className="text-xs font-semibold text-neutral-800">{getThaiFormattedDate(booking.checkOut)}</p>
                  {booking.actualCheckOut && (
                    <p className="text-[10px] text-emerald-600 font-medium mt-0.5">จริง: {booking.actualCheckOut}</p>
                  )}
                </div>
              </div>
            </div>

            {/* Payment & Status */}
            <div className="grid grid-cols-2 gap-3">
              <div className="bg-amber-50 rounded-xl p-3 border border-amber-100">
                <p className="text-[10px] uppercase font-bold text-amber-600/70 mb-0.5 flex items-center gap-1">
                  <CreditCard size={10} /> ยอดรวม
                </p>
                <p className="font-bold text-amber-700 text-base">{total.toLocaleString()}฿</p>
                <p className="text-[10px] text-amber-600/80">({nights} คืน)</p>
              </div>
              <div className="bg-neutral-50 rounded-xl p-3 border border-neutral-100 flex flex-col justify-center">
                 <p className="text-[10px] uppercase font-bold text-neutral-400 mb-1.5 flex items-center gap-1">
                  <Hash size={10} /> สถานะ
                </p>
                <div className={`px-2 py-1 rounded-md text-[10px] font-bold text-center border ${getStatusColor(booking.paymentStatus)}`}>
                  {getStatusText(booking.paymentStatus)}
                </div>
              </div>
            </div>

            {/* Notes */}
            {booking.notes && (
              <div className="bg-neutral-50 rounded-xl p-3.5 border border-neutral-100">
                <p className="text-[10px] uppercase font-bold text-neutral-400 mb-1 flex items-center gap-1">
                  <FileText size={10} /> หมายเหตุ
                </p>
                <p className="text-xs text-neutral-700 whitespace-pre-wrap">{booking.notes}</p>
              </div>
            )}

          </div>
          
          <div className="px-5 py-4 border-t border-neutral-100">
            <button
              onClick={onClose}
              className="w-full py-2.5 bg-neutral-900 text-white rounded-xl font-bold text-sm hover:bg-neutral-800 transition-colors"
            >
              ปิด
            </button>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
