import { motion } from "motion/react";
import { BedDouble, Check, Sparkles, User, Info } from "lucide-react";
import { Room, RoomId, Booking } from "../types";
import { CUSTOM_ROOMS } from "../constants";

// Helper to add helper days helper
const addDays = (dateStr: string, days: number): string => {
  const result = new Date(dateStr);
  result.setDate(result.getDate() + days);
  return result.toISOString().split("T")[0];
};

interface RoomSelectorProps {
  checkIn: string;
  checkOut: string;
  selectedRooms: RoomId[];
  bookings: Booking[];
  onToggleRoom: (roomId: RoomId) => void;
  onClearSelection: () => void;
}

export default function RoomSelector({
  checkIn,
  checkOut,
  selectedRooms,
  bookings,
  onToggleRoom,
  onClearSelection,
}: RoomSelectorProps) {
  // Helper to check if dates overlap
  const isOverlapping = (
    ci1: string,
    co1: string | null,
    ci2: string,
    co2: string | null
  ) => {
    const end1 = co1 ? co1 : addDays(ci1, 1);
    const end2 = co2 ? co2 : addDays(ci2, 1);
    return ci1 < end2 && end1 > ci2;
  };

  // Get booking status of a room for selected dates
  const getRoomStatusInSelectedDates = (roomId: RoomId): { status: "available" | "booked"; booking: Booking | null } => {
    if (!checkIn) return { status: "available", booking: null }; // No dates selected yet

    const resolvedCheckOut = checkOut ? checkOut : addDays(checkIn, 1);

    // Find any conflicting booking for this specific room
    const conflictingBooking = bookings.find((b) => {
      // Check if this booking has this room and active overlaps
      if (b.rooms.includes(roomId)) {
        return isOverlapping(checkIn, resolvedCheckOut, b.checkIn, b.checkOut);
      }
      return false;
    });

    if (conflictingBooking) {
      return { status: "booked" as const, booking: conflictingBooking };
    }

    return { status: "available" as const, booking: null };
  };

  return (
    <div className="space-y-6">
      {/* Price Legend */}
      <div className="flex flex-wrap gap-2.5">
        <div className="pl-item flex items-center gap-2 bg-white/70 backdrop-blur-md px-3 py-1.5 rounded-xl border border-white/50 text-xs font-medium text-neutral-600 shadow-sm transition-all duration-300 hover:shadow-md">
          <span className="w-2.5 h-2.5 rounded-full bg-amber-500 shadow-[0_0_8px_rgba(245,158,11,0.5)]" />
          <span>VIP พิเศษ — 600฿ / คืน</span>
        </div>
        <div className="pl-item flex items-center gap-2 bg-white/70 backdrop-blur-md px-3 py-1.5 rounded-xl border border-white/50 text-xs font-medium text-neutral-600 shadow-sm transition-all duration-300 hover:shadow-md">
          <span className="w-2.5 h-2.5 rounded-full bg-hotel-sage shadow-[0_0_8px_rgba(78,106,87,0.5)]" />
          <span>VIP — 400฿ / คืน</span>
        </div>
        <div className="pl-item flex items-center gap-2 bg-white/70 backdrop-blur-md px-3 py-1.5 rounded-xl border border-white/50 text-xs font-medium text-neutral-600 shadow-sm transition-all duration-300 hover:shadow-md">
          <span className="w-2.5 h-2.5 rounded-full bg-neutral-400 shadow-[0_0_8px_rgba(156,163,175,0.5)]" />
          <span>สแตนดาร์ด — 300฿ / คืน</span>
        </div>
      </div>

      {/* Available Summary Label */}
      {checkIn && (
        <motion.div
          initial={{ opacity: 0, y: 5 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-xs text-neutral-500 font-semibold uppercase tracking-wider flex items-center gap-1.5"
        >
          <Sparkles size={12} className="text-amber-500" />
          สถานะของทุกห้องตามวันที่เลือก
        </motion.div>
      )}

      {/* Room Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3.5">
        {CUSTOM_ROOMS.map((room) => {
          const { status, booking } = getRoomStatusInSelectedDates(room.id);
          const isSelected = selectedRooms.includes(room.id);
          const isBooked = status === "booked";

          // Styling variables
          let cardBg = "bg-white/80";
          let borderStyle = "border-white/50";
          let textStyle = "text-neutral-900";
          let badgeText = "ว่าง";
          let badgeBg = "bg-emerald-50 text-emerald-700 border-emerald-100";

          if (isBooked) {
            cardBg = "bg-neutral-100/50 opacity-60 cursor-not-allowed";
            borderStyle = "border-neutral-200/50";
            textStyle = "text-neutral-400";
            badgeText = "ไม่ว่าง";
            badgeBg = "bg-rose-50 text-rose-600 border-rose-100";
          } else if (isSelected) {
            cardBg = "bg-gradient-to-br from-hotel-gold/12 to-hotel-gold/25 shadow-[0_10px_24px_-10px_rgba(197,160,89,0.3)]";
            borderStyle = "border-hotel-gold/50 ring-1 ring-hotel-gold/25";
            badgeText = "เลือกแล้ว";
            badgeBg = "bg-hotel-gold text-neutral-950 border-transparent font-extrabold";
          }

          // Special top color border for room types
          let typeIndicator = "border-t-[3.5px] border-t-neutral-300";
          if (room.id === "V1") {
            typeIndicator = "border-t-[3.5px] border-t-amber-500";
          } else if (room.id === "V2" || room.id === "V3") {
            typeIndicator = "border-t-[3.5px] border-t-hotel-sage";
          }

          return (
            <motion.div
              key={room.id}
              whileHover={!isBooked ? { scale: 1.025, y: -2 } : {}}
              whileTap={!isBooked ? { scale: 0.985 } : {}}
              transition={{ type: "spring", stiffness: 400, damping: 25 }}
              onClick={() => {
                if (!isBooked) onToggleRoom(room.id);
              }}
              className={`ios-squircle relative overflow-hidden backdrop-blur-md p-4 flex flex-col justify-between border shadow-apple-soft cursor-pointer transition-all ${cardBg} ${borderStyle} ${typeIndicator} group`}
            >
              {/* Checkmark indicator for selected */}
              {isSelected && (
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ type: "spring", stiffness: 500, damping: 15 }}
                  className="absolute top-2 right-2 w-5 h-5 rounded-full bg-hotel-gold text-neutral-950 flex items-center justify-center shadow-[0_0_6px_rgba(197,160,89,0.5)]"
                >
                  <Check size={11} strokeWidth={3.5} />
                </motion.div>
              )}

              <div className="space-y-1">
                <span className={`text-[17px] font-bold tracking-tight ${textStyle}`}>
                  ห้อง {room.id}
                </span>
                <p className="text-[10px] uppercase font-semibold text-neutral-400 tracking-wider">
                  {room.type}
                </p>
              </div>

              <div className="mt-5 space-y-2">
                <div className={`text-sm font-extrabold ${room.id === "V1" ? "text-amber-600" : "text-neutral-800"}`}>
                  {room.price}฿ <span className="text-[10px] font-normal text-neutral-400">/คืน</span>
                </div>

                <div className="flex flex-col gap-1">
                  <span className={`inline-flex items-center justify-center px-2 py-0.5 rounded-full text-[10px] font-bold border ${badgeBg} w-fit`}>
                    {badgeText}
                  </span>

                  {isBooked && booking && (
                    <span className="text-[10px] font-semibold text-rose-500/80 line-clamp-1 flex items-center gap-0.5">
                      <User size={10} />
                      {booking.name}
                    </span>
                  )}
                </div>
              </div>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}
