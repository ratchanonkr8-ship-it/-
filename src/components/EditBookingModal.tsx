import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { X, Calendar, User, Phone, Clipboard, BedDouble } from "lucide-react";
import { Booking, RoomId } from "../types";
import { CUSTOM_ROOMS } from "../constants";

interface EditBookingModalProps {
  booking: Booking | null;
  onClose: () => void;
  onSave: (id: number, updatedFields: Partial<Booking>) => void;
  calculatePrice: (rooms: string[], ci: string, co: string) => { total: number; nights: number };
}

export default function EditBookingModal({
  booking,
  onClose,
  onSave,
  calculatePrice,
}: EditBookingModalProps) {
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [checkIn, setCheckIn] = useState("");
  const [checkOut, setCheckOut] = useState("");
  const [notes, setNotes] = useState("");
  const [selectedRooms, setSelectedRooms] = useState<RoomId[]>([]);

  useEffect(() => {
    if (booking) {
      setName(booking.name);
      setPhone(booking.phone);
      setCheckIn(booking.checkIn);
      setCheckOut(booking.checkOut);
      setNotes(booking.notes);
      setSelectedRooms(booking.rooms as RoomId[]);
    }
  }, [booking]);

  if (!booking) return null;

  const handleToggleRoom = (roomId: RoomId) => {
    if (selectedRooms.includes(roomId)) {
      setSelectedRooms(selectedRooms.filter((id) => id !== roomId));
    } else {
      setSelectedRooms([...selectedRooms, roomId]);
    }
  };

  const handleSave = () => {
    if (!name.trim()) return;
    if (!checkIn) return;
    if (selectedRooms.length === 0) return;

    onSave(booking.id, {
      name: name.trim(),
      phone: phone.trim(),
      checkIn,
      checkOut: checkOut || checkIn,
      notes: notes.trim(),
      rooms: selectedRooms,
    });
  };

  const { total, nights } = calculatePrice(selectedRooms, checkIn, checkOut);

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
        {/* Blur overlay */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="absolute inset-0 bg-neutral-900/40 backdrop-blur-md"
        />

        {/* Squircle Modal Body */}
        <motion.div
          initial={{ scale: 0.9, y: 20, opacity: 0 }}
          animate={{ scale: 1, y: 0, opacity: 1 }}
          exit={{ scale: 0.9, y: 20, opacity: 0 }}
          transition={{ type: "spring", stiffness: 350, damping: 26 }}
          className="relative w-full max-w-lg ios-squircle glass-modal p-6 shadow-apple-modal overflow-hidden z-10 max-h-[90vh] overflow-y-auto"
        >
          {/* Header */}
          <div className="flex items-center justify-between pb-4 border-b border-neutral-200/50 mb-5">
            <h3 className="text-lg font-bold tracking-tight text-neutral-900 flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-hotel-gold shadow-[0_0_6px_rgba(197,160,89,0.8)]" />
              แก้ไขข้อมูลการจอง
            </h3>
            <motion.button
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
              onClick={onClose}
              className="p-1 px-1.5 hover:bg-neutral-200/50 text-neutral-500 hover:text-neutral-900 rounded-lg shrink-0 transition-colors cursor-pointer"
            >
              <X size={18} />
            </motion.button>
          </div>

          <div className="space-y-4">
            {/* Guest Name info */}
            <div className="space-y-1">
              <label className="text-[11px] font-bold text-neutral-500 uppercase tracking-wider flex items-center gap-1">
                <User size={12} className="text-neutral-400" />
                ชื่อ-นามสกุลผู้จอง *
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="กรอกชื่อ-นามสกุล..."
                className="w-full ios-squircle-input bg-neutral-100/50 border border-neutral-200 py-2.5 px-3.5 text-xs text-neutral-800 focus:bg-white focus:outline-none focus:ring-1 focus:ring-hotel-gold transition-all font-sans"
              />
            </div>

            {/* Telephone input */}
            <div className="space-y-1">
              <label className="text-[11px] font-bold text-neutral-500 uppercase tracking-wider flex items-center gap-1">
                <Phone size={12} className="text-neutral-400" />
                เบอร์โทรศัพท์
              </label>
              <input
                type="text"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="กรอกเบอร์โทร..."
                className="w-full ios-squircle-input bg-neutral-100/50 border border-neutral-200 py-2.5 px-3.5 text-xs text-neutral-800 focus:bg-white focus:outline-none focus:ring-1 focus:ring-hotel-gold transition-all font-sans"
              />
            </div>

            {/* Interactive Room Grid within Modal */}
            <div className="space-y-1">
              <label className="text-[11px] font-bold text-neutral-500 uppercase tracking-wider flex items-center gap-1 mb-2">
                <BedDouble size={12} className="text-neutral-400" />
                เลือกห้องพัก (จองพร้อมกันหลายห้องได้)
              </label>
              <div className="grid grid-cols-3 gap-2">
                {CUSTOM_ROOMS.map((room) => {
                  const isRoomSelected = selectedRooms.includes(room.id);
                  return (
                    <motion.div
                      key={room.id}
                      whileHover={{ scale: 1.03 }}
                      whileTap={{ scale: 0.97 }}
                      onClick={() => handleToggleRoom(room.id)}
                      className={`py-2 px-1 text-center rounded-xl border text-[11px] font-bold transition-all cursor-pointer ${
                        isRoomSelected
                          ? "bg-hotel-gold text-neutral-950 border-transparent shadow-sm font-extrabold"
                          : "bg-neutral-50 border-neutral-200 text-neutral-700 hover:bg-neutral-100"
                      }`}
                    >
                      <div>ห้อง {room.id}</div>
                      <div className={`text-[9px] mt-0.5 ${isRoomSelected ? "text-neutral-950/70 font-semibold" : "text-neutral-400"}`}>
                        {room.price}฿/คืน
                      </div>
                    </motion.div>
                  );
                })}
              </div>
            </div>

            {/* Date entries */}
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="text-[11px] font-bold text-neutral-500 uppercase tracking-wider flex items-center gap-1">
                  <Calendar size={12} className="text-neutral-400" />
                  Check-in *
                </label>
                <input
                  type="date"
                  value={checkIn}
                  onChange={(e) => setCheckIn(e.target.value)}
                  className="w-full ios-squircle-input bg-neutral-100/50 border border-neutral-200 py-2 px-3 text-xs text-neutral-800 focus:bg-white focus:outline-none focus:ring-1 focus:ring-hotel-gold transition-all"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[11px] font-bold text-neutral-500 uppercase tracking-wider flex items-center gap-1">
                  <Calendar size={12} className="text-neutral-400" />
                  Check-out
                </label>
                <input
                  type="date"
                  value={checkOut}
                  onChange={(e) => setCheckOut(e.target.value)}
                  className="w-full ios-squircle-input bg-neutral-100/50 border border-neutral-200 py-2 px-3 text-xs text-neutral-800 focus:bg-white focus:outline-none focus:ring-1 focus:ring-hotel-gold transition-all"
                />
              </div>
            </div>

            {/* Notes field */}
            <div className="space-y-1">
              <label className="text-[11px] font-bold text-neutral-500 uppercase tracking-wider flex items-center gap-1">
                <Clipboard size={12} className="text-neutral-400" />
                หมายเหตุเพิ่มเติม
              </label>
              <input
                type="text"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="เช่น เตียงคู่, อุปกรณ์อาหารเช้าเพิ่ม"
                className="w-full ios-squircle-input bg-neutral-100/50 border border-neutral-200 py-2.5 px-3.5 text-xs text-neutral-800 focus:bg-white focus:outline-none focus:ring-1 focus:ring-hotel-gold transition-all font-sans"
              />
            </div>

            {/* Calculations summaries */}
            {selectedRooms.length > 0 && checkIn && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                className="bg-amber-500/[0.04] p-4 rounded-xl border border-amber-500/10 space-y-1 text-xs"
              >
                <div className="text-[10px] font-bold uppercase text-amber-600/80 tracking-wider mb-1">
                  สรุปผลลัพธ์การคํานวณใหม่
                </div>
                {selectedRooms.map((room) => {
                  const rData = CUSTOM_ROOMS.find((r) => r.id === room);
                  const rate = rData?.price || 0;
                  return (
                    <div key={room} className="flex justify-between text-neutral-600">
                      <span>ห้อง {room} ({rate}฿ × {nights} คืน)</span>
                      <span>{(rate * nights).toLocaleString()}฿</span>
                    </div>
                  );
                })}
                <div className="flex justify-between border-t border-amber-500/10 pt-2 mt-2 font-bold text-amber-700 text-sm">
                  <span>รวมทั้งสิ้น</span>
                  <span>{total.toLocaleString()}฿</span>
                </div>
              </motion.div>
            )}
          </div>

          {/* Action Footer Buttons */}
          <div className="flex items-center gap-3 mt-6 pt-4 border-t border-neutral-200/50">
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={onClose}
              className="flex-1 py-3 text-center border border-neutral-200 text-neutral-600 rounded-xl text-xs font-semibold hover:bg-neutral-100 transition-colors cursor-pointer"
            >
              ยกเลิก
            </motion.button>
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={handleSave}
              disabled={!name.trim() || !checkIn || selectedRooms.length === 0}
              className={`flex-1 py-3 text-center rounded-xl text-xs font-bold shadow-md transition-colors ${
                name.trim() && checkIn && selectedRooms.length > 0
                  ? "bg-hotel-gold text-neutral-950 hover:bg-neutral-900 hover:text-white cursor-pointer"
                  : "bg-neutral-200 text-neutral-400 cursor-not-allowed shadow-none"
              }`}
            >
              บันทึกการแก้ไข
            </motion.button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
