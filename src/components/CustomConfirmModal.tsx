import React from "react";
import { motion, AnimatePresence } from "motion/react";
import { AlertTriangle, Info, Trash2 } from "lucide-react";

interface CustomConfirmModalProps {
  isOpen: boolean;
  title: string;
  message: string;
  confirmText?: string;
  cancelText?: string;
  type?: "danger" | "info" | "success";
  onConfirm: () => void;
  onCancel: () => void;
}

export default function CustomConfirmModal({
  isOpen,
  title,
  message,
  confirmText = "ยืนยัน",
  cancelText = "ยกเลิก",
  type = "danger",
  onConfirm,
  onCancel,
}: CustomConfirmModalProps) {
  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
          {/* Backdrop Blur */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onCancel}
            className="absolute inset-0 bg-neutral-900/40 backdrop-blur-sm"
          />

          {/* Modal Container */}
          <motion.div
            initial={{ scale: 0.95, y: 15, opacity: 0 }}
            animate={{ scale: 1, y: 0, opacity: 1 }}
            exit={{ scale: 0.95, y: 15, opacity: 0 }}
            transition={{ type: "spring", duration: 0.35 }}
            className="relative w-full max-w-sm bg-white border border-neutral-100 shadow-[0_20px_50px_rgba(0,0,0,0.15)] rounded-3xl p-6 font-sans select-none overflow-hidden"
          >
            {/* Visual Header Icon */}
            <div className="flex items-center gap-3.5 mb-4">
              <div
                className={`p-2.5 rounded-2xl shrink-0 ${
                  type === "danger"
                    ? "bg-rose-50 text-rose-500"
                    : type === "info"
                    ? "bg-amber-50 text-amber-500"
                    : "bg-emerald-50 text-emerald-500"
                }`}
              >
                {type === "danger" && <Trash2 size={20} />}
                {type === "info" && <AlertTriangle size={20} />}
                {type === "success" && <Info size={20} />}
              </div>
              <h3 className="text-sm font-bold text-neutral-800 leading-snug">
                {title}
              </h3>
            </div>

            {/* Message Body */}
            <p className="text-xs text-neutral-500 leading-relaxed mb-6 font-medium">
              {message}
            </p>

            {/* Actions Grid */}
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={onCancel}
                className="py-2.5 px-4 text-xs font-semibold text-neutral-600 bg-neutral-50 hover:bg-neutral-100/80 rounded-2xl transition-all cursor-pointer border border-neutral-100"
              >
                {cancelText}
              </button>
              <button
                type="button"
                onClick={() => {
                  onConfirm();
                  onCancel();
                }}
                className={`py-2.5 px-4 text-xs font-semibold text-white rounded-2xl transition-all cursor-pointer shadow-sm ${
                  type === "danger"
                    ? "bg-rose-500 hover:bg-rose-600 active:scale-[0.98]"
                    : type === "info"
                    ? "bg-amber-500 hover:bg-amber-600 active:scale-[0.98]"
                    : "bg-emerald-500 hover:bg-emerald-600 active:scale-[0.98]"
                }`}
              >
                {confirmText}
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
