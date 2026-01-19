"use client";

import { motion } from "framer-motion";
import { Heart } from "lucide-react";

interface NudgeCounterProps {
  count: number;
  label: string;
  showHeart?: boolean;
  animated?: boolean;
  className?: string;
}

export function NudgeCounter({
  count,
  label,
  showHeart = true,
  animated = true,
  className = "",
}: NudgeCounterProps) {
  return (
    <motion.div
      className={`
        flex items-center gap-3
        px-6 py-4
        rounded-2xl
        bg-gradient-to-r from-primary/10 to-primary-light/10
        border border-primary/20
        ${className}
      `}
      initial={animated ? { opacity: 0, x: -20 } : false}
      animate={{ opacity: 1, x: 0 }}
      transition={{ type: "spring", stiffness: 300, damping: 30 }}
    >
      {showHeart && (
        <motion.div
          animate={animated ? { scale: [1, 1.2, 1] } : {}}
          transition={{ duration: 2, repeat: Infinity }}
        >
          <Heart className="w-6 h-6 text-primary fill-primary" />
        </motion.div>
      )}
      <div>
        <motion.p
          className="text-sm text-gray-600 dark:text-gray-400"
          animate={animated && count > 0 ? { scale: [1, 1.1, 1] } : {}}
          transition={{ duration: 0.3 }}
        >
          {label}
        </motion.p>
        <motion.p
          className="text-3xl font-bold text-primary"
          key={count}
          initial={animated ? { scale: 1.5, opacity: 0 } : false}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ type: "spring", stiffness: 500, damping: 20 }}
        >
          {count}
        </motion.p>
      </div>
    </motion.div>
  );
}

interface PartnerNudgeCountProps {
  count: number;
  partnerName?: string;
  animated?: boolean;
  className?: string;
}

export function PartnerNudgeCount({
  count,
  partnerName,
  animated = true,
  className = "",
}: PartnerNudgeCountProps) {
  return (
    <motion.div
      className={`
        flex items-center gap-3
        px-6 py-4
        rounded-2xl
        bg-gradient-to-r from-secondary/10 to-secondary-light/10
        border border-secondary/20
        ${className}
      `}
      initial={animated ? { opacity: 0, x: 20 } : false}
      animate={{ opacity: 1, x: 0 }}
      transition={{ type: "spring", stiffness: 300, damping: 30, delay: 0.1 }}
    >
      <motion.div
        animate={animated && count > 0 ? { scale: [1, 1.2, 1] } : {}}
        transition={{ duration: 2, repeat: Infinity, delay: 0.5 }}
      >
        <Heart className="w-6 h-6 text-secondary fill-secondary" />
      </motion.div>
      <div>
        <motion.p
          className="text-sm text-gray-600 dark:text-gray-400"
          animate={
            animated && count > 0 ? { scale: [1, 1.1, 1] } : {}
          }
          transition={{ duration: 0.3, delay: 0.1 }}
        >
          {partnerName ? `${partnerName} nudged you` : "Partner nudged you"}
        </motion.p>
        <motion.p
          className="text-3xl font-bold text-secondary"
          key={count}
          initial={animated ? { scale: 1.5, opacity: 0 } : false}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ type: "spring", stiffness: 500, damping: 20 }}
        >
          {count}
        </motion.p>
      </div>
    </motion.div>
  );
}
