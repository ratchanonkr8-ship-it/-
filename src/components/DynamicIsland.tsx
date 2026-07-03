import { useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { CheckCircle2, AlertTriangle, Info, Bell } from "lucide-react";
import { ToastMessage } from "../types";

interface DynamicIslandProps {
  toast: ToastMessage | null;
  onClear: () => void;
}

export default function DynamicIsland({ toast, onClear }: DynamicIslandProps) {
  useEffect(() => {
    if (toast) {
      const timer = setTimeout(() => {
        onClear();
      }, 3500);
      return () => clearTimeout(timer);
    }
  }, [toast, onClear]);

  return (
    <div className="fixed top-5 left-1/2 -translate-x-1/2 z-50 pointer-events-none flex justify-center w-full max-w-sm px-4">
      <AnimatePresence mode="wait">
        {toast && (
          <motion.div
            id="dynamic-island-toast"
            initial={{ scale: 0.8, y: -40, opacity: 0 }}
            animate={{ scale: 1, y: 0, opacity: 1 }}
            exit={{ scale: 0.8, y: -40, opacity: 0 }}
            transition={{
              type: "spring",
              stiffness: 300,
              damping: 24,
              mass: 0.9,
            }}
            className="pointer-events-auto flex items-center gap-3 bg-neutral-900/95 text-white py-3 px-5 rounded-full shadow-[0_12px_36px_rgba(0,0,0,0.25)] border border-white/10 backdrop-blur-lg select-none"
          >
            {/* Elegant glowing indicator */}
            <motion.div
              animate={{ opacity: [0.5, 1, 0.5] }}
              transition={{ repeat: Infinity, duration: 2 }}
              className="flex-shrink-0"
            >
              {toast.type === "success" && (
                <CheckCircle2 size={18} className="text-emerald-400" />
              )}
              {toast.type === "error" && (
                <AlertTriangle size={18} className="text-rose-400" />
              )}
              {toast.type === "info" && (
                <Info size={18} className="text-amber-400" />
              )}
            </motion.div>

            <span className="text-xs font-semibold tracking-wide text-neutral-100 font-sans truncate">
              {toast.text}
            </span>

            {/* Glowing pill effect */}
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse flex-shrink-0" />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
