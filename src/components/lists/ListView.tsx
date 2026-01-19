"use client";

import { motion, AnimatePresence } from "framer-motion";
import { ListItem } from "./ListItem";
import { ListWithItems } from "@/types";

// Generic item interface that works with both Convex and local types
interface ListItemBase {
  _id: string;
  text: string;
  completed: boolean;
}

interface ListViewProps<T extends ListItemBase> {
  list: { name: string; items: T[] };
  onToggleItem: (itemId: string, completed: boolean) => void;
  onDeleteItem: (itemId: string) => void;
  className?: string;
}

export function ListView<T extends ListItemBase>({ list, onToggleItem, onDeleteItem, className = "" }: ListViewProps<T>) {
  const completedCount = list.items.filter((item) => item.completed).length;
  const totalCount = list.items.length;

  return (
    <motion.div
      className={`bg-white dark:bg-gray-800 rounded-2xl overflow-hidden ${className}`}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
    >
      {/* Header */}
      <div className="px-6 py-4 bg-gradient-to-r from-primary/10 to-secondary/10 border-b border-gray-200 dark:border-gray-700">
        <div className="flex items-center justify-between">
          <h3 className="text-xl font-semibold text-gray-900 dark:text-white">
            {list.name}
          </h3>
          <motion.span
            className="text-sm text-gray-600 dark:text-gray-400"
            key={`${completedCount}-${totalCount}`}
            initial={{ scale: 1.2 }}
            animate={{ scale: 1 }}
          >
            {completedCount}/{totalCount}
          </motion.span>
        </div>
        {/* Progress bar */}
        {totalCount > 0 && (
          <div className="mt-3 h-2 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
            <motion.div
              className="h-full bg-gradient-to-r from-primary to-secondary"
              initial={{ width: 0 }}
              animate={{ width: `${(completedCount / totalCount) * 100}%` }}
              transition={{ duration: 0.5, ease: "easeOut" }}
            />
          </div>
        )}
      </div>

      {/* Items */}
      <div className="p-4 space-y-2 max-h-96 overflow-y-auto">
        <AnimatePresence mode="popLayout">
          {list.items.length === 0 ? (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="text-center py-8 text-gray-500 dark:text-gray-400"
            >
              <p>No items yet</p>
              <p className="text-sm mt-1">Add something to get started!</p>
            </motion.div>
          ) : (
            list.items.map((item) => (
              <ListItem
                key={item._id}
                id={item._id}
                text={item.text}
                completed={item.completed}
                onToggle={onToggleItem}
                onDelete={onDeleteItem}
              />
            ))
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  );
}
