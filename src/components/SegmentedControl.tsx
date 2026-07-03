import { motion } from "motion/react";
import { TabId } from "../types";
import { BedDouble, NotebookTabs, Coins, ChartPie } from "lucide-react";

interface SegmentedControlProps {
  activeTab: TabId;
  onChangeTab: (tab: TabId) => void;
}

export default function SegmentedControl({ activeTab, onChangeTab }: SegmentedControlProps) {
  const tabs: { id: TabId; label: string; icon: any }[] = [
    { id: "rooms", label: "จองห้อง", icon: BedDouble },
    { id: "bookings", label: "รายการ", icon: NotebookTabs },
    { id: "revenue", label: "รายได้", icon: Coins },
    { id: "dash", label: "ภาพรวม", icon: ChartPie },
  ];

  return (
    <div className="w-full bg-neutral-200/60 p-1.5 rounded-2xl flex relative overflow-hidden backdrop-blur-md border border-white/40 shadow-inner select-none">
      {tabs.map((tab) => {
        const isActive = activeTab === tab.id;
        const Icon = tab.icon;
        return (
          <button
            key={tab.id}
            id={`tab-btn-${tab.id}`}
            onClick={() => onChangeTab(tab.id)}
            className="flex-1 py-2.5 px-1 relative flex flex-col sm:flex-row items-center justify-center gap-1.5 rounded-xl z-10 transition-colors duration-200"
          >
            {/* Sliding white highlight bar */}
            {isActive && (
              <motion.div
                layoutId="active-tab-indicator"
                transition={{
                  type: "spring",
                  stiffness: 350,
                  damping: 28,
                }}
                className="absolute inset-0 bg-white rounded-xl shadow-[0_3px_10px_rgba(0,0,0,0.08),_0_1px_3px_rgba(0,0,0,0.04)]"
              />
            )}

            <span className="relative z-20 flex items-center gap-1.5 text-xs font-semibold tracking-tight">
              <Icon
                size={14}
                className={`transition-colors duration-200 ${
                  isActive ? "text-hotel-gold" : "text-neutral-500"
                }`}
              />
              <span
                className={`transition-colors duration-200 ${
                  isActive ? "text-neutral-950 font-bold" : "text-neutral-500"
                }`}
              >
                {tab.label}
              </span>
            </span>
          </button>
        );
      })}
    </div>
  );
}
