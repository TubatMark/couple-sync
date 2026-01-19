"use client";

import { motion } from "framer-motion";
import { Check, Trash2 } from "lucide-react";

interface ListItemProps {
  id: string;
  text: string;
  completed: boolean;
  onToggle: (id: string, completed: boolean) => void;
  onDelete: (id: string) => void;
  className?: string;
}

export function ListItem({
  id,
  text,
  completed,
  onToggle,
  onDelete,
  className = "",
}: ListItemProps) {
  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, x: -100 }}
      transition={{ type: "spring", stiffness: 300, damping: 30 }}
      className={`
        flex items-center gap-3
        p-4
        rounded-xl
        bg-white dark:bg-gray-800
        border border-gray-200 dark:border-gray-700
        ${completed ? "opacity-60" : ""}
        ${className}
      `}
    >
      {/* Checkbox */}
      <motion.button
        className={`
          flex-shrink-0
          w-7 h-7
          rounded-full
          border-2
          flex items-center justify-center
          transition-colors duration-200
          ${
            completed
              ? "bg-primary border-primary text-white"
              : "border-gray-300 dark:border-gray-600 hover:border-primary"
          }
        `}
        onClick={() => onToggle(id, !completed)}
        whileTap={{ scale: 0.9 }}
      >
        <motion.div
          initial={false}
          animate={{ scale: completed ? 1 : 0 }}
          transition={{ type: "spring", stiffness: 500, damping: 30 }}
        >
          <Check className="w-4 h-4" />
        </motion.div>
      </motion.button>

      {/* Text */}
      <motion.span
        className={`
          flex-1
          text-base
          transition-all duration-200
          ${
            completed
              ? "line-through text-gray-400 dark:text-gray-500"
              : "text-gray-900 dark:text-white"
          }
        `}
        layout
      >
        {text}
      </motion.span>

      {/* Delete button */}
      <motion.button
        className="flex-shrink-0 p-2 text-gray-400 hover:text-error transition-colors"
        onClick={() => onDelete(id)}
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.9 }}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.1 }}
      >
        <Trash2 className="w-5 h-5" />
      </motion.button>
    </motion.div>
  );
}
