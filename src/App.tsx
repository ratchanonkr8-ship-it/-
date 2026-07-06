import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { auth, db, loginWithGoogle, logout, handleFirestoreError, OperationType } from './firebase';
import { onAuthStateChanged, User } from 'firebase/auth';
import { collection, onSnapshot, setDoc, doc, updateDoc, deleteDoc, query } from 'firebase/firestore';
import {
  Search,
  Plus,
  BedDouble,
  ChevronLeft,
  ChevronRight,
  TrendingUp,
  Coins,
  Smartphone,
  Sparkles,
  RefreshCw,
  Bell,
  Check,
  Trash2,
} from "lucide-react";
import { Booking, RoomId, TabId, ToastMessage } from "./types";
import { INITIAL_BOOKINGS, CUSTOM_ROOMS, MONTHS_TH } from "./constants";
import SegmentedControl from "./components/SegmentedControl";
import RoomSelector from "./components/RoomSelector";
import BookingCard from "./components/BookingCard";
import EditBookingModal from "./components/EditBookingModal";
import { ViewBookingModal } from "./components/ViewBookingModal";
import AddBookingForm from "./components/AddBookingForm";
import DynamicIsland from "./components/DynamicIsland";
import CustomConfirmModal from "./components/CustomConfirmModal";
// @ts-ignore
import logoUrl from "./assets/images/mtb34_logo_1781146481488.png";

export default function App() {
  // Custom confirmation modal state
  const [confirmModal, setConfirmModal] = useState<{
    isOpen: boolean;
    title: string;
    message: string;
    confirmText?: string;
    cancelText?: string;
    type?: "danger" | "info" | "success";
    onConfirm: () => void;
  } | null>(null);

  const [bookings, setBookings] = useState<Booking[]>([]);

  useEffect(() => {
    const q = query(collection(db, 'bookings'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const data: Booking[] = [];
      snapshot.forEach(docSnap => {
        data.push(docSnap.data() as Booking);
      });
      data.sort((a, b) => b.id - a.id);
      setBookings(data);
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, 'bookings');
    });
    return () => unsubscribe();
  }, []);

  // Tab & Notification State
  const [activeTab, setActiveTab] = useState<TabId>("rooms");
  const [toast, setToast] = useState<ToastMessage | null>(null);

  // Selector Date Ranges (Prepopulated as 2026-06-11 to 2026-06-12)
  const [checkIn, setCheckIn] = useState("2026-06-11");
  const [checkOut, setCheckOut] = useState("2026-06-12");
  const [selectedRooms, setSelectedRooms] = useState<RoomId[]>([]);

  // Search & Filters state
  const [searchQuery, setSearchQuery] = useState("");
  const [listFilter, setListFilter] = useState<"all" | "ci" | "up" | "dn">("all");

  // Revenue month controller
  const [revenueMonth, setRevenueMonth] = useState(() => new Date(2026, 5, 11)); // June 11, 2026
  const [revenueTab, setRevenueTab] = useState<'paid' | 'unpaid' | 'sponsored'>('paid');

  // Editing dialog target state
  const [editingBooking, setEditingBooking] = useState<Booking | null>(null);
  const [viewingBooking, setViewingBooking] = useState<Booking | null>(null);

  // Helper trigger notification
  const triggerToast = (text: string, type: "success" | "error" | "info" = "success") => {
    setToast({
      id: Math.random().toString(),
      text,
      type,
    });
  };

  // Date overlapping validation
  const addDays = (dateStr: string, days: number): string => {
    const result = new Date(dateStr);
    result.setDate(result.getDate() + days);
    return result.toISOString().split("T")[0];
  };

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

  // Price & duration calculations
  const calculateDuration = (ci: string, co: string) => {
    if (!ci) return 0;
    if (!co) return 1;
    const days = Math.round((new Date(co).getTime() - new Date(ci).getTime()) / 86400000);
    return days > 0 ? days : 1;
  };

  const calculatePrice = (rooms: string[], ci: string, co: string) => {
    const nights = calculateDuration(ci, co);
    const total = rooms.reduce((sum, roomId) => {
      const roomMeta = CUSTOM_ROOMS.find((r) => r.id === roomId);
      return sum + (roomMeta?.price || 0) * nights;
    }, 0);
    return { total, nights };
  };

  const getThaiFormattedDate = (dateStr: string) => {
    if (!dateStr) return "";
    const [y, m, d] = dateStr.split("-");
    const thaiYear = parseInt(y, 10) + 543;
    const months = [
      "",
      "ม.ค.",
      "ก.พ.",
      "มี.ค.",
      "เม.ย.",
      "พ.ค.",
      "มิ.ย.",
      "ก.ค.",
      "ส.ค.",
      "ก.ย.",
      "ต.ค.",
      "พ.ย.",
      "ธ.ค.",
    ];
    return `${parseInt(d, 10)} ${months[parseInt(m, 10)]} ${thaiYear}`;
  };

  // Native timestamp format output
  const generateTimestamp = () => {
    const now = new Date();
    const p = (v: number) => String(v).padStart(2, "0");
    return `${p(now.getDate())}/${p(now.getMonth() + 1)}/${now.getFullYear() + 543} ${p(
      now.getHours()
    )}:${p(now.getMinutes())} น.`;
  };

  // Actions
  const handleToggleRoom = (roomId: RoomId) => {
    if (selectedRooms.includes(roomId)) {
      setSelectedRooms(selectedRooms.filter((id) => id !== roomId));
    } else {
      setSelectedRooms([...selectedRooms, roomId]);
    }
  };

  const handleAddNewBooking = async (name: string, phone: string, notes: string) => {
    // Check overlapping safety
    const overlappingBookings = bookings.filter((b) => {
      const matchesRoom = b.rooms.some((r) => selectedRooms.includes(r as RoomId));
      if (matchesRoom) {
        return isOverlapping(checkIn, checkOut, b.checkIn, b.checkOut);
      }
      return false;
    });

    if (overlappingBookings.length > 0) {
      const conflictNames = overlappingBookings.map((b) => b.name).join(", ");
      triggerToast(`⚠️ ช่วงวันที่เลือกทับซ้อนกับการจองของ ${conflictNames}`, "error");
      return;
    }

    const id = Date.now();
    const newBk: Booking = {
      id,
      name,
      phone,
      rooms: [...selectedRooms],
      checkIn,
      checkOut: checkOut || checkIn,
      notes,
      actualCheckIn: null,
      actualCheckOut: null,
    };

    try {
      await setDoc(doc(db, 'bookings', String(id)), newBk);
      setSelectedRooms([]);
      triggerToast(`จองห้องสําเร็จ! รวม ${selectedRooms.length} ห้อง`, "success");
    } catch (e) {
      triggerToast(`❌ บันทึกข้อมูลล้มเหลว`, "error");
      handleFirestoreError(e, OperationType.WRITE, `bookings/${id}`);
    }
  };

  const handleSaveEditedBooking = async (id: number, updatedFields: Partial<Booking>) => {
    // Check conflicts for editing (exclude self)
    const activeRooms = updatedFields.rooms || [];
    const ci = updatedFields.checkIn || "";
    const co = updatedFields.checkOut || null;

    const overlappingBookings = bookings.filter((b) => {
      if (b.id === id) return false;
      const matchesRoom = b.rooms.some((r) => activeRooms.includes(r as RoomId));
      if (matchesRoom) {
        return isOverlapping(ci, co, b.checkIn, b.checkOut);
      }
      return false;
    });

    if (overlappingBookings.length > 0) {
      triggerToast("⚠️ ไม่สามารถบันทึกได้เนื่องจากห้องพักทับซ้อนกับผู้เข้าพักท่านอื่น", "error");
      return;
    }

    try {
      await updateDoc(doc(db, 'bookings', String(id)), updatedFields);
      setEditingBooking(null);
      triggerToast("แก้ไขข้อมูลการจองเสร็จเรียบร้อย", "success");
    } catch (e) {
      triggerToast(`❌ แก้ไขข้อมูลล้มเหลว`, "error");
      handleFirestoreError(e, OperationType.UPDATE, `bookings/${id}`);
    }
  };

  const handleDeleteBooking = (id: number) => {
    const target = bookings.find((b) => b.id === id);
    if (!target) return;

    setConfirmModal({
      isOpen: true,
      title: "ยืนยันการลบการจอง",
      message: `คุณยืนยันที่จะยกเลิก/ลบการจองของ "${target.name}" หรือไม่? การกระทำนี้ไม่สามารถย้อนคืนได้`,
      confirmText: "ลบข้อมูลการจอง",
      cancelText: "ยกเลิก",
      type: "danger",
      onConfirm: async () => {
        try {
          await deleteDoc(doc(db, 'bookings', String(id)));
          triggerToast("ลบรายการจองสำเร็จ", "success");
        } catch (e) {
          triggerToast(`❌ ลบการจองล้มเหลว`, "error");
          handleFirestoreError(e, OperationType.DELETE, `bookings/${id}`);
        }
      },
    });
  };

  const copyBookingInfo = (booking: Booking, checkInStamp: string | null, checkOutStamp: string | null) => {
    const formatDateThai = (dateString: string | null) => {
      if (!dateString) return '-';
      const d = new Date(dateString);
      if (isNaN(d.getTime())) return dateString;
      const p = (v: number) => String(v).padStart(2, "0");
      return `${p(d.getDate())}/${p(d.getMonth() + 1)}/${d.getFullYear() + 543}`;
    };

    const parseStamp = (stamp: string | null, fallbackDate: string | null) => {
      if (stamp) {
        const parts = stamp.split(' ');
        return { date: parts[0], time: parts.slice(1).join(' ') };
      }
      return { date: formatDateThai(fallbackDate), time: '-' };
    };

    const ci = parseStamp(checkInStamp, booking.checkIn);
    const co = parseStamp(checkOutStamp, booking.checkOut);

    const { total } = calculatePrice(booking.rooms, booking.checkIn, booking.checkOut);
    
    let paymentText = "";
    if (booking.paymentStatus === 'paid') paymentText = `ยอดรวม ${total.toLocaleString()} บาท (จ่ายเงินแล้ว)`;
    else if (booking.paymentStatus === 'unpaid') paymentText = `ยอดรวม ${total.toLocaleString()} บาท (ยังไม่ได้จ่ายเงิน)`;
    else if (booking.paymentStatus === 'sponsored') paymentText = `สนับสนุน`;

    let notesText = booking.notes || '-';
    if (paymentText) {
       notesText = booking.notes ? `${paymentText} - ${booking.notes}` : paymentText;
    }

    const text = `💂‍♂️: ${booking.name}
📞ติดต่อ: ${booking.phone || '-'}
Check in : ${ci.date}
เวลา ${ci.time}
Check out : ${co.date}
เวลา ${co.time}
🏢ห้อง: ${booking.rooms.join(', ')}
หมายเหตุ : ${notesText}`;

    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(text).then(() => {
        triggerToast("คัดลอกข้อมูลลงคลิปบอร์ดแล้ว", "info");
      }).catch(err => {
        console.error("Clipboard error:", err);
      });
    } else {
      // Fallback for non-secure context (e.g. preview)
      const textArea = document.createElement("textarea");
      textArea.value = text;
      document.body.appendChild(textArea);
      textArea.select();
      try {
        document.execCommand('copy');
        triggerToast("คัดลอกข้อมูลลงคลิปบอร์ดแล้ว", "info");
      } catch (err) {
        console.error("Clipboard fallback error:", err);
      }
      document.body.removeChild(textArea);
    }
  };

  const handleCheckIn = async (id: number) => {
    const stamp = generateTimestamp();
    const target = bookings.find((b) => b.id === id);
    if (target) {
      copyBookingInfo(target, stamp, null);
    }
    try {
      await updateDoc(doc(db, 'bookings', String(id)), { actualCheckIn: stamp, actualCheckOut: null });
      triggerToast(`เช็คอินเข้าพักสำเร็จเวลา ${stamp}`, "success");
    } catch (e) {
      triggerToast(`❌ เช็คอินล้มเหลว`, "error");
      handleFirestoreError(e, OperationType.UPDATE, `bookings/${id}`);
    }
  };

  const handleCheckOut = async (id: number) => {
    const stamp = generateTimestamp();
    const target = bookings.find((b) => b.id === id);
    if (target) {
      copyBookingInfo(target, target.actualCheckIn, stamp);
    }
    try {
      await updateDoc(doc(db, 'bookings', String(id)), { actualCheckOut: stamp });
      triggerToast(`เช็คเอาท์และบันทึกรายได้สำเร็จแล้ว`, "success");
    } catch (e) {
      triggerToast(`❌ เช็คเอาท์ล้มเหลว`, "error");
      handleFirestoreError(e, OperationType.UPDATE, `bookings/${id}`);
    }
  };

  const handlePaymentStatusChange = async (id: number, status: 'paid' | 'unpaid' | 'sponsored') => {
    const target = bookings.find((b) => b.id === id);
    if (!target) return;
    const updatedBooking = { ...target, paymentStatus: status };
    copyBookingInfo(updatedBooking, updatedBooking.actualCheckIn, updatedBooking.actualCheckOut);
    try {
      await updateDoc(doc(db, 'bookings', String(id)), { paymentStatus: status });
      triggerToast(`อัปเดตสถานะการชำระเงินสำเร็จ`, "success");
      // Switch to Revenue Tab and select the appropriate sub-tab
      setRevenueTab(status);
      setActiveTab('revenue');
    } catch (e) {
      triggerToast(`❌ อัปเดตสถานะล้มเหลว`, "error");
      handleFirestoreError(e, OperationType.UPDATE, `bookings/${id}`);
    }
  };

  const handleResetCheckStatus = (id: number) => {
    const target = bookings.find((b) => b.id === id);
    if (!target) return;

    setConfirmModal({
      isOpen: true,
      title: "รีเซ็ตสถานะการเช็คอิน",
      message: `คุณต้องการยกเลิกสถานะ เช็คอิน/เช็คเอาท์ ของลูกค้า "${target.name}" หรือไม่?`,
      confirmText: "ยืนยันรีเซ็ต",
      cancelText: "ยกเลิก",
      type: "info",
      onConfirm: async () => {
        try {
          await updateDoc(doc(db, 'bookings', String(id)), { actualCheckIn: null, actualCheckOut: null });
          triggerToast("รีเซ็ตสถานะลูกค้าเป็นรอเช็คอินแล้ว", "info");
        } catch(e) {
          triggerToast(`❌ รีเซ็ตล้มเหลว`, "error");
          handleFirestoreError(e, OperationType.UPDATE, `bookings/${id}`);
        }
      },
    });
  };

  // Helper date parsing for revenue calculation
  const getSubRevenueOfBooking = (b: Booking) => {
    const { total } = calculatePrice(b.rooms, b.checkIn, b.checkOut);
    return total;
  };

  // Revenue analytics for the chosen Month
  const filteredRevenueBookings = bookings.filter((b) => {
    if (!b.checkIn) return false;
    const dateObj = new Date(b.checkIn);
    return (
      dateObj.getFullYear() === revenueMonth.getFullYear() &&
      dateObj.getMonth() === revenueMonth.getMonth()
    );
  });

  const paidBookings = filteredRevenueBookings.filter(b => b.paymentStatus === 'paid');
  const unpaidBookings = filteredRevenueBookings.filter(b => b.paymentStatus === 'unpaid' || !b.paymentStatus);
  const sponsoredBookings = filteredRevenueBookings.filter(b => b.paymentStatus === 'sponsored');

  const currentTabBookings = revenueTab === 'paid' ? paidBookings 
                           : revenueTab === 'unpaid' ? unpaidBookings 
                           : sponsoredBookings;

  const totalMonthlyRevenue = currentTabBookings.reduce(
    (sum, b) => sum + getSubRevenueOfBooking(b),
    0
  );

  const totalNightsBooked = currentTabBookings.reduce((sum, b) => {
    return sum + calculateDuration(b.checkIn, b.checkOut) * b.rooms.length;
  }, 0);

  // Today Statistics for Overview Tab
  const todayStr = "2026-06-11";
  const checkedInToday = bookings.filter((b) => b.actualCheckIn && !b.actualCheckOut).length;
  const waitingCheckInToday = bookings.filter(
    (b) => b.checkIn === todayStr && !b.actualCheckIn
  ).length;

  // Active rooms checking status
  const checkedInRooms = bookings
    .filter((b) => b.actualCheckIn && !b.actualCheckOut)
    .flatMap((b) => b.rooms);

  const vacantRoomsTodayCount = CUSTOM_ROOMS.filter(
    (r) => !checkedInRooms.includes(r.id)
  ).length;

  return (
    <div className="w-full max-w-lg mx-auto py-8 px-4 font-sans min-h-screen">
      {/* Dynamic Island Global Notification */}
      <DynamicIsland toast={toast} onClear={() => setToast(null)} />

      {/* Styled Squircle Outer Canvas Screen Wrapper */}
      <div className="bg-white/45 backdrop-blur-xl rounded-[36px] overflow-hidden border border-white/60 shadow-[0_24px_64px_rgba(45,37,32,0.12)] flex flex-col min-h-[82vh]">
        {/* Apple Style Translucent Top Navigation Bar */}
        <div className="glass-panel px-6 py-5 flex items-center justify-between border-b border-neutral-100 z-20">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-neutral-50 border border-neutral-150/80 shadow-[inset_0_1px_2px_rgba(0,0,0,0.04),0_2px_8px_rgba(0,0,0,0.04)] flex items-center justify-center p-0.5 overflow-hidden shrink-0">
              <img
                src={logoUrl}
                alt="มณฑลทหารบกที่ 34"
                className="w-full h-full object-contain"
                referrerPolicy="no-referrer"
              />
            </div>
            <div>
              <h1 className="font-serif font-semibold text-lg text-neutral-900 tracking-tight leading-none">
                เรือนรับรอง มทบ.34
              </h1>
              <p className="text-[10px] text-neutral-500 font-semibold uppercase tracking-widest mt-1.5 flex items-center gap-1">
                <span>ระบบบริหารจัดการ</span>
                <span>•</span>
                <span>9 ห้องพัก</span>
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {/* Glowing Green Online Status indicator pill */}
            <div className="px-3 py-1 bg-emerald-500/10 rounded-full border border-emerald-500/20 flex items-center gap-2 hidden sm:flex">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              <span className="text-[10px] font-bold text-emerald-800 uppercase tracking-wide">
                ออนไลน์
              </span>
            </div>
          </div>
        </div>

        {/* Sliding Segmented iOS Tab Navigation */}
        <div className="px-6 pt-5 pb-1">
          <SegmentedControl activeTab={activeTab} onChangeTab={setActiveTab} />
        </div>

        {/* Dynamic Interactive Page Body */}
        <div className="flex-1 p-6">
          {/* TAB 1: ROOMS GRID & BOOKING SYSTEM */}
          {activeTab === "rooms" && (
            <div className="space-y-6">
              {/* Check-In and Check-Out Calendar Cards */}
              <div className="ios-squircle bg-white/70 backdrop-blur-md p-5 border border-white/50 shadow-apple-soft flex flex-col gap-4">
                <div className="flex items-center justify-between border-b border-neutral-100/70 pb-3">
                  <h3 className="text-xs font-bold text-neutral-400 uppercase tracking-wider flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-neutral-400" />
                    กำหนดวันที่ลูกค้าเข้าพัก
                  </h3>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-neutral-100 text-neutral-500 uppercase tracking-normal">
                    {calculateDuration(checkIn, checkOut)} คืน
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  {/* Check-In Date */}
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-neutral-500 uppercase tracking-wider">
                      วันที่ Check-In (13:00 น.) *
                    </label>
                    <input
                      type="date"
                      value={checkIn}
                      onChange={(e) => {
                        setCheckIn(e.target.value);
                        setSelectedRooms([]); // Clear selection when date changes
                      }}
                      className="w-full ios-squircle-input bg-neutral-100/50 border border-neutral-200/80 py-2.5 px-3.5 text-xs text-neutral-800 font-semibold focus:bg-white focus:outline-none focus:ring-1 focus:ring-hotel-gold transition-all"
                    />
                  </div>

                  {/* Check-Out Date */}
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-neutral-500 uppercase tracking-wider">
                      วันที่ Check-Out (12:00 น.) *
                    </label>
                    <input
                      type="date"
                      value={checkOut}
                      onChange={(e) => {
                        setCheckOut(e.target.value);
                        setSelectedRooms([]);
                      }}
                      className="w-full ios-squircle-input bg-neutral-100/50 border border-neutral-200/80 py-2.5 px-3.5 text-xs text-neutral-800 font-semibold focus:bg-white focus:outline-none focus:ring-1 focus:ring-hotel-gold transition-all"
                    />
                  </div>
                </div>
              </div>

              {/* Interactive Room Grid Selector */}
              <RoomSelector
                checkIn={checkIn}
                checkOut={checkOut}
                selectedRooms={selectedRooms}
                bookings={bookings}
                onToggleRoom={handleToggleRoom}
                onClearSelection={() => setSelectedRooms([])}
              />

              {/* Float pricing logic block */}
              {selectedRooms.length > 0 && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="bg-amber-500/[0.04] p-4 rounded-2xl border border-amber-500/15"
                >
                  <div className="text-[10px] font-bold uppercase tracking-wider text-amber-600 mb-2">
                    สรุปค่าใช้จ่ายห้องที่เลือก
                  </div>
                  <div className="space-y-1">
                    {selectedRooms.map((rId) => {
                      const meta = CUSTOM_ROOMS.find((r) => r.id === rId);
                      const rate = meta?.price || 0;
                      const duration = calculateDuration(checkIn, checkOut);
                      return (
                        <div key={rId} className="flex justify-between text-xs text-neutral-700 font-sans">
                          <span>ห้อง {rId} ({meta?.type} — {rate}฿ × {duration} คืน)</span>
                          <span className="font-semibold text-neutral-900">{(rate * duration).toLocaleString()}฿</span>
                        </div>
                      );
                    })}
                    <div className="border-t border-amber-500/10 mt-2.5 pt-2 flex justify-between text-sm font-extrabold text-amber-700">
                      <span>ราคารวมทั้งสิ้น ({selectedRooms.length} ห้อง)</span>
                      <span>{calculatePrice(selectedRooms, checkIn, checkOut).total.toLocaleString()}฿</span>
                    </div>
                  </div>
                </motion.div>
              )}

              {/* Booking registration fields container */}
              <AddBookingForm
                selectedRooms={selectedRooms}
                onAddBooking={handleAddNewBooking}
              />
            </div>
          )}

          {/* TAB 2: ACTIVE BOOKINGS REGISTRY LIST */}
          {activeTab === "bookings" && (
            <div className="space-y-6">
              {/* Styled iOS Search controls */}
              <div className="relative">
                <Search
                  size={14}
                  className="absolute left-3.5 top-1/2 -translate-y-1/2 text-neutral-400"
                />
                <input
                  type="text"
                  placeholder="ค้นหาชื่อผู้จอง, หมายเลขห้อง, เบอร์โทร..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full py-3 pl-10 pr-4 ios-squircle-input text-xs text-neutral-800 bg-white/70 backdrop-blur-md border border-white/50 focus:bg-white focus:outline-none focus:ring-1 focus:ring-hotel-gold shadow-apple-soft transition-all font-sans"
                />
              </div>

              {/* Action Filter chips */}
              <div className="flex flex-wrap gap-1.5 pb-2">
                {[
                  { id: "all", label: "ทั้งหมด" },
                  { id: "up", label: "รอเข้าพัก" },
                  { id: "ci", label: "เช็คอินแล้ว" },
                  { id: "dn", label: "เช็คเอาท์แล้ว" },
                ].map((chip) => (
                  <motion.button
                    key={chip.id}
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => setListFilter(chip.id as any)}
                    className={`py-1.5 px-3.5 rounded-full text-[10px] font-bold uppercase tracking-wider border cursor-pointer transition-all ${
                      listFilter === chip.id
                        ? "bg-hotel-gold text-neutral-950 border-transparent shadow-sm"
                        : "bg-white text-neutral-500 border-neutral-200/60 hover:bg-neutral-50"
                    }`}
                  >
                    {chip.label}
                  </motion.button>
                ))}
              </div>

              {/* Bookings Collection list */}
              <div className="space-y-4">
                {bookings
                  .filter((b) => {
                    // Search matching
                    const matchQuery =
                      b.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                      b.rooms.join("").includes(searchQuery) ||
                      b.phone.includes(searchQuery) ||
                      b.notes.toLowerCase().includes(searchQuery.toLowerCase());

                    if (!matchQuery) return false;

                    // Filter matching
                    if (listFilter === "up") return !b.actualCheckIn && !b.actualCheckOut;
                    if (listFilter === "ci") return b.actualCheckIn && !b.actualCheckOut;
                    if (listFilter === "dn") return b.actualCheckOut;
                    return true;
                  })
                  .map((booking) => (
                    <BookingCard
                      key={booking.id}
                      booking={booking}
                      onEdit={(id) => setEditingBooking(booking)}
                      onDelete={handleDeleteBooking}
                      onCheckIn={handleCheckIn}
                      onCheckOut={handleCheckOut}
                      onReset={handleResetCheckStatus}
                      onPaymentStatusChange={handlePaymentStatusChange}
                      calculatePrice={calculatePrice}
                    />
                  ))}

                {bookings.filter((b) => {
                  const matchQuery =
                    b.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                    b.rooms.join("").includes(searchQuery) ||
                    b.phone.includes(searchQuery);
                  if (!matchQuery) return false;
                  if (listFilter === "up") return !b.actualCheckIn && !b.actualCheckOut;
                  if (listFilter === "ci") return b.actualCheckIn && !b.actualCheckOut;
                  if (listFilter === "dn") return b.actualCheckOut;
                  return true;
                }).length === 0 && (
                  <div className="text-center py-20 text-neutral-400 bg-white/40 border border-white/50 backdrop-blur-md rounded-3xl p-6 font-sans">
                    <p className="text-sm font-semibold mb-1">ไม่บการจองห้องพัก</p>
                    <p className="text-[11px] text-neutral-400 font-medium">
                      กรุณาปรับเงื่อนไขการค้นหาใหม่ หรือเปิดเมนูทำการเพิ่มข้อมูลจองห้องพัก
                    </p>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* TAB 3: REVENUE HISTORY STATS */}
          {activeTab === "revenue" && (
            <div className="space-y-6">
              {/* Month selections slider */}
              <div className="flex items-center justify-between bg-white/70 backdrop-blur-md border border-white/50 shadow-apple-soft p-4 rounded-2xl">
                <motion.button
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => {
                    const prev = new Date(revenueMonth);
                    prev.setMonth(prev.getMonth() - 1);
                    setRevenueMonth(prev);
                  }}
                  className="p-1 px-1.5 text-neutral-600 bg-neutral-100 rounded-lg cursor-pointer"
                >
                  <ChevronLeft size={16} />
                </motion.button>
                <span className="font-serif text-sm font-extrabold text-neutral-800 tracking-tight select-none">
                  {MONTHS_TH[revenueMonth.getMonth()]} {revenueMonth.getFullYear() + 543}
                </span>
                <motion.button
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => {
                    const next = new Date(revenueMonth);
                    next.setMonth(next.getMonth() + 1);
                    setRevenueMonth(next);
                  }}
                  className="p-1 px-1.5 text-neutral-600 bg-neutral-100 rounded-lg cursor-pointer"
                >
                  <ChevronRight size={16} />
                </motion.button>
              </div>

              {/* Sub-tabs for Payment Status */}
              <div className="flex bg-neutral-100/80 p-1 rounded-xl border border-white/50 backdrop-blur-sm">
                <button
                  onClick={() => setRevenueTab('paid')}
                  className={`flex-1 py-1.5 text-xs font-bold rounded-lg transition-colors ${
                    revenueTab === 'paid' ? 'bg-white text-emerald-700 shadow-sm' : 'text-neutral-500 hover:text-neutral-700'
                  }`}
                >
                  จ่ายแล้ว
                </button>
                <button
                  onClick={() => setRevenueTab('unpaid')}
                  className={`flex-1 py-1.5 text-xs font-bold rounded-lg transition-colors ${
                    revenueTab === 'unpaid' ? 'bg-white text-rose-700 shadow-sm' : 'text-neutral-500 hover:text-neutral-700'
                  }`}
                >
                  ยังไม่ได้จ่าย
                </button>
                <button
                  onClick={() => setRevenueTab('sponsored')}
                  className={`flex-1 py-1.5 text-xs font-bold rounded-lg transition-colors ${
                    revenueTab === 'sponsored' ? 'bg-white text-blue-700 shadow-sm' : 'text-neutral-500 hover:text-neutral-700'
                  }`}
                >
                  สนับสนุน
                </button>
              </div>

              {/* Bento styled statistics cards */}
              <div className="grid grid-cols-3 gap-3">
                <div className="bg-white/80 backdrop-blur-md p-4 rounded-2xl border border-white/50 shadow-apple-soft text-center space-y-1">
                  <span className="text-[22px] font-serif font-bold text-neutral-900 leading-none">
                    {currentTabBookings.length}
                  </span>
                  <p className="text-[10px] font-bold uppercase text-neutral-400 tracking-wider">
                    ยอดจองห้อง
                  </p>
                </div>
                <div className="bg-white/80 backdrop-blur-md p-4 rounded-2xl border border-white/50 shadow-apple-soft text-center space-y-1">
                  <span className="text-[22px] font-serif font-bold text-neutral-900 leading-none">
                    {totalNightsBooked}
                  </span>
                  <p className="text-[10px] font-bold uppercase text-neutral-400 tracking-wider">
                    จำนวนคืนพัก
                  </p>
                </div>
                <div className={`${revenueTab === 'paid' ? 'bg-emerald-500/10 border-emerald-500/20' : revenueTab === 'unpaid' ? 'bg-rose-500/10 border-rose-500/20' : 'bg-blue-500/10 border-blue-500/20'} p-4 rounded-2xl border shadow-apple-soft text-center space-y-1`}>
                  <span className={`text-[17px] font-serif font-extrabold leading-none ${revenueTab === 'paid' ? 'text-emerald-600' : revenueTab === 'unpaid' ? 'text-rose-600' : 'text-blue-600'}`}>
                    {totalMonthlyRevenue.toLocaleString()}฿
                  </span>
                  <p className={`text-[9px] font-extrabold uppercase tracking-widest block pt-1.5 pb-0.5 ${revenueTab === 'paid' ? 'text-emerald-800' : revenueTab === 'unpaid' ? 'text-rose-800' : 'text-blue-800'}`}>
                    {revenueTab === 'paid' ? 'รายได้ที่พัก' : revenueTab === 'unpaid' ? 'ยังไม่ได้จ่าย' : 'สนับสนุน'}
                  </p>
                </div>
              </div>

              {/* Detail historical lists */}
              <div className="space-y-2">
                <h4 className="text-[11px] font-bold text-neutral-400 uppercase tracking-wider">
                  {revenueTab === 'paid' ? 'รายละเอียดสรุปรายได้' : revenueTab === 'unpaid' ? 'รายละเอียดรายการยังไม่ได้จ่ายเงิน' : 'รายละเอียดรายการสนับสนุน'}
                </h4>

                <div className="space-y-2 max-h-[46vh] overflow-y-auto pr-1">
                  {currentTabBookings.map((b) => {
                    const { total } = calculatePrice(b.rooms, b.checkIn, b.checkOut);
                    return (
                      <motion.div
                        key={b.id}
                        initial={{ opacity: 0, x: -5 }}
                        animate={{ opacity: 1, x: 0 }}
                        onClick={() => setViewingBooking(b)}
                        className="bg-white/60 p-3.5 rounded-xl border border-white/50 flex justify-between items-center shadow-apple-soft hover:bg-white transition-all text-xs font-sans cursor-pointer"
                      >
                        <div className="space-y-1 min-w-0">
                          <p className="font-semibold text-neutral-800 truncate">{b.name}</p>
                          <p className="text-[10px] text-neutral-500 font-medium">
                            {getThaiFormattedDate(b.checkIn)} — {getThaiFormattedDate(b.checkOut)} • ห้อง{" "}
                            {b.rooms.join(", ")}
                          </p>
                        </div>
                        <span className={`font-extrabold flex-shrink-0 ${revenueTab === 'paid' ? 'text-emerald-600' : revenueTab === 'unpaid' ? 'text-rose-600' : 'text-blue-600'}`}>
                          {total.toLocaleString()}฿
                        </span>
                      </motion.div>
                    );
                  })}

                  {currentTabBookings.length === 0 && (
                    <div className="text-center py-20 bg-white/40 border border-white/50 backdrop-blur-md rounded-2xl text-neutral-400 p-6 leading-relaxed italic text-xs font-sans">
                      ไม่มีรายการในหมวดหมู่นี้สำหรับเดือน {MONTHS_TH[revenueMonth.getMonth()]}
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* TAB 4: SYSTEM REALTIME SUMMARY OVERVIEW */}
          {activeTab === "dash" && (
            <div className="space-y-6">
              {/* Daily Statistics bento box */}
              <div className="grid grid-cols-3 gap-3">
                <div className="bg-emerald-500/10 p-4 rounded-2xl border border-emerald-500/20 text-center shadow-apple-soft">
                  <p className="text-[24px] font-serif font-extrabold text-emerald-800 leading-none">
                    {checkedInToday}
                  </p>
                  <p className="text-[9px] font-extrabold text-emerald-700 uppercase tracking-wide mt-1.5">
                    เข้าพักแล้ว
                  </p>
                </div>

                <div className="bg-amber-500/10 p-4 rounded-2xl border border-amber-500/20 text-center shadow-apple-soft">
                  <p className="text-[24px] font-serif font-extrabold text-amber-700 leading-none">
                    {waitingCheckInToday}
                  </p>
                  <p className="text-[9px] font-extrabold text-amber-600 uppercase tracking-wide mt-1.5">
                    รอ Check-in
                  </p>
                </div>

                <div className="bg-blue-500/10 p-4 rounded-2xl border border-blue-500/20 text-center shadow-apple-soft">
                  <p className="text-[24px] font-serif font-extrabold text-blue-800 leading-none">
                    {vacantRoomsTodayCount}
                  </p>
                  <p className="text-[9px] font-extrabold text-blue-700 uppercase tracking-wide mt-1.5">
                    ห้องว่างวันนี้
                  </p>
                </div>
              </div>

              {/* Room profile details list */}
              <div className="space-y-3">
                <h4 className="text-[11px] font-bold text-neutral-400 uppercase tracking-widest">
                  สถานะความเคลื่อนไหวห้องพัก ณ ปัจจุบัน
                </h4>

                <div className="space-y-2 max-h-[50vh] overflow-y-auto pr-1">
                  {CUSTOM_ROOMS.map((room) => {
                    const isOccupied = checkedInRooms.includes(room.id);
                    // Get all active bookings for this room sorted by checkIn ascending
                    const activeBks = bookings
                      .filter((b) => b.rooms.includes(room.id))
                      .sort((a, b) => a.checkIn.localeCompare(b.checkIn));

                    return (
                      <div
                        key={room.id}
                        className="bg-white/70 p-3.5 border border-white/50 shadow-apple-soft rounded-2xl flex gap-3 text-xs font-sans items-start"
                      >
                        {/* Short ID summary column */}
                        <div className="text-center w-14 shrink-0 border-r border-neutral-100 pr-2.5">
                          <p className="font-extrabold text-[15px]">{room.id}</p>
                          <p className="text-[9px] text-neutral-400 font-medium whitespace-nowrap">
                            {room.type}
                          </p>
                          <span
                            className={`inline-block px-1.5 py-0.5 rounded-full text-[9px] font-bold uppercase mt-2 border ${
                              isOccupied
                                ? "bg-rose-50 text-rose-600 border-rose-100"
                                : "bg-emerald-50 text-emerald-600 border-emerald-100"
                            }`}
                          >
                            {isOccupied ? "มีแขกพัก" : "ว่าง"}
                          </span>
                        </div>

                        {/* Guest names timeline tracking column */}
                        <div className="flex-1 min-w-0 space-y-1">
                          {activeBks.length > 0 ? (
                            activeBks.map((b) => {
                              const bState = !b.actualCheckIn
                                ? "wait"
                                : !b.actualCheckOut
                                ? "occupied"
                                : "completed";

                              return (
                                <div
                                  key={b.id}
                                  className="flex items-center justify-between gap-1.5 text-[11px] group/guest-row p-1 hover:bg-neutral-50 rounded-lg transition-colors"
                                >
                                  <div className="flex items-center gap-1.5 min-w-0 flex-1">
                                    <span
                                      className={`w-1.5 h-1.5 rounded-full shrink-0 ${
                                        bState === "occupied"
                                          ? "bg-emerald-500 animate-pulse"
                                          : bState === "wait"
                                          ? "bg-amber-400"
                                          : "bg-neutral-400"
                                      }`}
                                    />
                                    <p className="font-semibold text-neutral-800 line-clamp-1">
                                      {b.name}{" "}
                                      <span className="text-[10px] text-neutral-400 font-normal">
                                        ({getThaiFormattedDate(b.checkIn)}—{getThaiFormattedDate(b.checkOut)})
                                      </span>
                                    </p>
                                  </div>
                                  <motion.button
                                    whileHover={{ scale: 1.15 }}
                                    whileTap={{ scale: 0.9 }}
                                    onClick={() => handleDeleteBooking(b.id)}
                                    className="p-1 text-rose-500 hover:text-rose-700 hover:bg-rose-100 rounded-md transition-all shrink-0 cursor-pointer"
                                    title="ลบรายชื่อผู้เข้าพัก"
                                  >
                                    <Trash2 size={11} />
                                  </motion.button>
                                </div>
                              );
                            })
                          ) : (
                            <p className="text-[11px] text-neutral-400 font-medium italic pt-2 pl-2">
                              ยังไม่มีประวัติการจองลงทะเบียน
                            </p>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Dynamic Subtle Footer Creds */}
        <div className="p-4 text-center border-t border-neutral-100/50 text-[10px] text-neutral-400/90 font-medium tracking-tight select-none">
          เรือนรับรอง มทบ.34 Applet • ออกแบบตามมาตรฐาน Apple iOS Space Design System
        </div>
      </div>

      {/* Editing Dialog Modal Handler Popup */}
      <EditBookingModal
        booking={editingBooking}
        onClose={() => setEditingBooking(null)}
        onSave={handleSaveEditedBooking}
        calculatePrice={calculatePrice}
      />

      {/* Viewing Dialog Modal Handler Popup */}
      <ViewBookingModal
        booking={viewingBooking}
        onClose={() => setViewingBooking(null)}
        calculatePrice={calculatePrice}
      />

      {/* Modern styled confirmation modal replacement for window.confirm */}
      <CustomConfirmModal
        isOpen={!!confirmModal?.isOpen}
        title={confirmModal?.title || ""}
        message={confirmModal?.message || ""}
        confirmText={confirmModal?.confirmText}
        cancelText={confirmModal?.cancelText}
        type={confirmModal?.type}
        onConfirm={confirmModal?.onConfirm || (() => {})}
        onCancel={() => setConfirmModal(null)}
      />
    </div>
  );
}
