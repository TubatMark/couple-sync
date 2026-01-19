"use client";

import { motion } from "framer-motion";
import { Wifi, WifiOff, RefreshCw, Check, AlertCircle } from "lucide-react";

type SyncStatus = "online" | "offline" | "syncing" | "synced" | "error";

interface SyncIndicatorProps {
  status: SyncStatus;
  showLabel?: boolean;
  className?: string;
}

const statusConfig = {
  online: {
    icon: Wifi,
    label: "Online",
    color: "text-green-500",
    bgColor: "bg-green-100 dark:bg-green-900/30",
  },
  offline: {
    icon: WifiOff,
    label: "Offline",
    color: "text-orange-500",
    bgColor: "bg-orange-100 dark:bg-orange-900/30",
  },
  syncing: {
    icon: RefreshCw,
    label: "Syncing...",
    color: "text-blue-500",
    bgColor: "bg-blue-100 dark:bg-blue-900/30",
  },
  synced: {
    icon: Check,
    label: "Synced",
    color: "text-green-500",
    bgColor: "bg-green-100 dark:bg-green-900/30",
  },
  error: {
    icon: AlertCircle,
    label: "Sync Error",
    color: "text-red-500",
    bgColor: "bg-red-100 dark:bg-red-900/30",
  },
};

export function SyncIndicator({
  status,
  showLabel = true,
  className = "",
}: SyncIndicatorProps) {
  const config = statusConfig[status];
  const Icon = config.icon;

  return (
    <motion.div
      className={`
        inline-flex items-center gap-2
        px-3 py-1.5 rounded-full
        ${config.bgColor}
        ${className}
      `}
      initial={{ opacity: 0, scale: 0.8 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ type: "spring", stiffness: 500, damping: 30 }}
    >
      <motion.div
        animate={
          status === "syncing"
            ? { rotate: 360 }
            : status === "error"
            ? { x: [0, 2, -2, 0] }
            : {}
        }
        transition={
          status === "syncing"
            ? { duration: 1, repeat: Infinity, ease: "linear" }
            : status === "error"
            ? { duration: 0.3, repeat: Infinity, repeatDelay: 2 }
            : {}
        }
      >
        <Icon className={`w-4 h-4 ${config.color}`} />
      </motion.div>
      {showLabel && (
        <span className={`text-sm font-medium ${config.color}`}>
          {config.label}
        </span>
      )}
    </motion.div>
  );
}
