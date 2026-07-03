import React, { useState } from "react";
import { motion } from "motion/react";
import { User, Phone, FileText, CheckCircle2 } from "lucide-react";
import { RoomId } from "../types";

interface AddBookingFormProps {
  selectedRooms: RoomId[];
  onAddBooking: (name: string, phone: string, notes: string) => void;
}

export default function AddBookingForm({
  selectedRooms,
  onAddBooking,
}: AddBookingFormProps) {
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [notes, setNotes] = useState("");
  const [error, setError] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setError(true);
      return;
    }
    setError(false);
    onAddBooking(name.trim(), phone.trim(), notes.trim());

    // Reset fields
    setName("");
    setPhone("");
    setNotes("");
  };

  return (
    <div className="ios-squircle bg-white/70 backdrop-blur-md p-6 border border-white/50 shadow-apple-soft">
      <h3 className="text-xs font-bold text-neutral-400 uppercase tracking-widest mb-4 flex items-center gap-1.5 border-b border-neutral-100 pb-2">
        <span className="w-1.5 h-1.5 rounded-full bg-hotel-gold shadow-[0_0_6px_rgba(197,160,89,0.8)]" />
        กรอกข้อมูลผู้เข้าพัก
      </h3>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {/* Guest Name */}
          <div className="space-y-1">
            <label className="text-[10px] font-bold text-neutral-500 uppercase tracking-wider flex items-center gap-1">
              <User size={12} className="text-neutral-400" />
              ชื่อ-นามสกุล *
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                if (error && e.target.value.trim()) setError(false);
              }}
              placeholder="เช่น คุณธวัชชัย ใจดี"
              className={`w-full ios-squircle-input py-2.5 px-3.5 text-xs text-neutral-800 bg-neutral-100/40 border focus:bg-white focus:outline-none focus:ring-1 focus:ring-hotel-gold transition-all font-sans ${
                error ? "border-rose-300 ring-1 ring-rose-200 bg-rose-50/20" : "border-neutral-200"
              }`}
            />
            {error && (
              <p className="text-[10px] font-semibold text-rose-500 mt-1">
                กรุณากรอกชื่อผู้จองเพื่อทำรายการ
              </p>
            )}
          </div>

          {/* Phone phone */}
          <div className="space-y-1">
            <label className="text-[10px] font-bold text-neutral-500 uppercase tracking-wider flex items-center gap-1">
              <Phone size={12} className="text-neutral-400" />
              เบอร์โทรศัพท์
            </label>
            <input
              type="text"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="เช่น 093-xxx-xxxx"
              className="w-full ios-squircle-input py-2.5 px-3.5 text-xs text-neutral-800 bg-neutral-100/40 border border-neutral-200 focus:bg-white focus:outline-none focus:ring-1 focus:ring-hotel-gold transition-all font-sans"
            />
          </div>
        </div>

        {/* Special Instructions */}
        <div className="space-y-1">
          <label className="text-[10px] font-bold text-neutral-500 uppercase tracking-wider flex items-center gap-1">
            <FileText size={12} className="text-neutral-400" />
            หมายเหตุเพิ่มเติม
          </label>
          <input
            type="text"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="ต้องการบริการพิเศษ (เช่น เตียงเสริม, ไม่รับอาหารเช้า)"
            className="w-full ios-squircle-input py-2.5 px-3.5 text-xs text-neutral-800 bg-neutral-100/40 border border-neutral-200 focus:bg-white focus:outline-none focus:ring-1 focus:ring-hotel-gold transition-all font-sans"
          />
        </div>

        {/* Booking Submission Action Button */}
        <motion.button
          whileHover={selectedRooms.length > 0 ? { scale: 1.01 } : {}}
          whileTap={selectedRooms.length > 0 ? { scale: 0.99 } : {}}
          type="submit"
          disabled={selectedRooms.length === 0}
          className={`w-full py-4 text-center ios-squircle-button text-xs font-bold leading-none select-none flex items-center justify-center gap-1.5 transition-all shadow-md ${
            selectedRooms.length > 0
              ? "bg-hotel-gold text-neutral-950 hover:bg-neutral-800 hover:text-white cursor-pointer"
              : "bg-neutral-100/80 text-neutral-400 border border-neutral-200 cursor-not-allowed shadow-none"
          }`}
        >
          {selectedRooms.length > 0 ? (
            <>
              <CheckCircle2 size={13} />
              ยืนยันการจองห้องพัก ({selectedRooms.map((r) => `ห้อง ${r}`).join(", ")})
            </>
          ) : (
            "กรุณาเลือกห้องพักที่ต้องการก่อนจอง"
          )}
        </motion.button>
      </form>
    </div>
  );
}
