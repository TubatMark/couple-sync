"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Plus, X } from "lucide-react";

interface AddItemFormProps {
  onAdd: (text: string) => void;
  placeholder?: string;
  className?: string;
}

export function AddItemForm({
  onAdd,
  placeholder = "Add an item...",
  className = "",
}: AddItemFormProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [text, setText] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (text.trim()) {
      onAdd(text.trim());
      setText("");
      setIsOpen(false);
    }
  };

  return (
    <div className={className}>
      <AnimatePresence mode="wait">
        {!isOpen ? (
          <motion.button
            onClick={() => setIsOpen(true)}
            className="w-full py-4 flex items-center justify-center gap-2 text-primary font-medium hover:bg-primary/10 rounded-xl transition-colors"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            whileHover={{ scale: 1.01 }}
            whileTap={{ scale: 0.99 }}
          >
            <Plus className="w-5 h-5" />
            Add new item
          </motion.button>
        ) : (
          <motion.form
            onSubmit={handleSubmit}
            className="relative"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
          >
            <div className="flex gap-2">
              <input
                type="text"
                value={text}
                onChange={(e) => setText(e.target.value)}
                placeholder={placeholder}
                className="flex-1 px-4 py-3 rounded-xl border-2 border-primary/30 focus:border-primary focus:outline-none bg-white dark:bg-gray-800 text-gray-900 dark:text-white"
                autoFocus
              />
              <motion.button
                type="submit"
                disabled={!text.trim()}
                className="px-6 py-3 bg-primary text-white rounded-xl font-medium disabled:opacity-50 disabled:cursor-not-allowed"
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
              >
                Add
              </motion.button>
              <motion.button
                type="button"
                onClick={() => {
                  setIsOpen(false);
                  setText("");
                }}
                className="p-3 bg-gray-200 dark:bg-gray-700 text-gray-600 dark:text-gray-300 rounded-xl"
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
              >
                <X className="w-5 h-5" />
              </motion.button>
            </div>
          </motion.form>
        )}
      </AnimatePresence>
    </div>
  );
}
