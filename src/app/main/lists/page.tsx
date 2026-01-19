"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Heart, Home, List, Plus, ShoppingCart, CheckSquare } from "lucide-react";
import { ListView } from "@/components/lists/ListView";
import { AddItemForm } from "@/components/lists/AddItemForm";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { SyncIndicator } from "@/components/ui/SyncIndicator";
import { useLists } from "@/hooks/useLists";
import { useOnlineStatus } from "@/hooks/useOnlineStatus";
import { useAuth } from "@/hooks/useAuth";
import { useRouter } from "next/navigation";
import { ListWithItems } from "@/types";

// Local type for optimistic updates (uses plain strings instead of Convex Id types)
interface LocalListItem {
  _id: string;
  listId: string;
  userId: string;
  text: string;
  completed: boolean;
  order: number;
  createdAt: number;
  updatedAt: number;
}

interface LocalListWithItems {
  _id: string;
  userId: string;
  partnerId?: string;
  name: string;
  type: "groceries" | "todos";
  isShared: boolean;
  createdAt: number;
  updatedAt: number;
  items: LocalListItem[];
}

export default function ListsPage() {
  const { user } = useAuth();
  const router = useRouter();
  const { isOnline, syncStatus } = useOnlineStatus();
  const { lists, loading, fetchLists, addItem, toggleItem, deleteItem } = useLists();
  const [activeList, setActiveList] = useState<string | null>(null);
  const [localLists, setLocalLists] = useState<LocalListWithItems[]>([]);

  // Fetch lists when user is authenticated
  useEffect(() => {
    if (user?.userId) {
      fetchLists(user.userId);
    }
  }, [user?.userId, fetchLists]);

  // Convert Convex lists to local lists for optimistic updates
  useEffect(() => {
    if (lists.length > 0) {
      const converted: LocalListWithItems[] = lists.map((list) => ({
        _id: list._id,
        userId: list.userId,
        partnerId: list.partnerId,
        name: list.name,
        type: list.type,
        isShared: list.isShared,
        createdAt: list.createdAt,
        updatedAt: list.updatedAt,
        items: list.items.map((item) => ({
          _id: item._id,
          listId: item.listId,
          userId: item.userId,
          text: item.text,
          completed: item.completed,
          order: item.order,
          createdAt: item.createdAt,
          updatedAt: item.updatedAt,
        })),
      }));
      setLocalLists(converted);
    }
  }, [lists]);

  const handleToggleItem = async (itemId: string, completed: boolean) => {
    // Optimistic update
    setLocalLists((prev) =>
      prev.map((list) => ({
        ...list,
        items: list.items.map((item) =>
          item._id === itemId ? { ...item, completed } : item
        ),
      }))
    );

    // Call API if online
    if (isOnline) {
      try {
        await toggleItem(itemId, completed);
      } catch (error) {
        console.error("Failed to toggle item:", error);
        // Revert on error
        setLocalLists((prev) =>
          prev.map((list) => ({
            ...list,
            items: list.items.map((item) =>
              item._id === itemId ? { ...item, completed: !completed } : item
            ),
          }))
        );
      }
    }
  };

  const handleDeleteItem = async (itemId: string) => {
    const itemListId = localLists.find((l) =>
      l.items.some((i) => i._id === itemId)
    )?._id;

    // Optimistic update
    setLocalLists((prev) =>
      prev.map((list) => ({
        ...list,
        items: list.items.filter((item) => item._id !== itemId),
      }))
    );

    // Call API if online
    if (isOnline && itemListId) {
      try {
        await deleteItem(itemId);
      } catch (error) {
        console.error("Failed to delete item:", error);
        // Would need to reload lists to revert
      }
    }
  };

  const handleAddItem = async (text: string) => {
    if (!activeList || !user?.userId) return;

    const tempId = `temp-${Date.now()}`;
    const newItem: LocalListItem = {
      _id: tempId,
      listId: activeList,
      userId: user.userId,
      text,
      completed: false,
      order: 0,
      createdAt: Date.now(),
      updatedAt: Date.now(),
    };

    // Optimistic update
    setLocalLists((prev) =>
      prev.map((list) =>
        list._id === activeList
          ? { ...list, items: [newItem, ...list.items] }
          : list
      )
    );

    // Call API if online
    if (isOnline) {
      try {
        await addItem(activeList, user.userId, text);
      } catch (error) {
        console.error("Failed to add item:", error);
        // Revert on error
        setLocalLists((prev) =>
          prev.map((list) =>
            list._id === activeList
              ? { ...list, items: list.items.filter((i) => i._id !== tempId) }
              : list
          )
        );
      }
    }
  };

  const displayLists = localLists.length > 0 ? localLists : [];
  const activeListData = displayLists.find((l) => l._id === activeList);

  // Convert sync status to indicator status
  const getIndicatorStatus = () => {
    if (!isOnline) return "offline";
    if (syncStatus === "syncing") return "syncing";
    return "online";
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary/10 via-white to-secondary/10 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900">
      {/* Header */}
      <header className="sticky top-0 z-10 bg-white/80 dark:bg-gray-900/80 backdrop-blur-lg border-b border-gray-200 dark:border-gray-700">
        <div className="max-w-md mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <motion.div
              className="w-8 h-8 bg-gradient-to-br from-primary to-secondary rounded-full flex items-center justify-center"
              animate={{ scale: [1, 1.1, 1] }}
              transition={{ duration: 2, repeat: Infinity }}
            >
              <Heart className="w-4 h-4 text-white fill-white" />
            </motion.div>
            <span className="font-semibold text-gray-900 dark:text-white">
              Lists
            </span>
          </div>
          <SyncIndicator status={getIndicatorStatus()} showLabel={false} />
        </div>
      </header>

      <main className="max-w-md mx-auto px-4 py-6">
        {/* List tabs */}
        <motion.div
          className="flex gap-2 mb-6 overflow-x-auto pb-2"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          {displayLists.map((list, index) => (
            <motion.button
              key={list._id}
              onClick={() => setActiveList(list._id)}
              className={`
                flex-shrink-0 flex items-center gap-2 px-4 py-2 rounded-full font-medium transition-all
                ${
                  activeList === list._id
                    ? "bg-primary text-white shadow-lg"
                    : "bg-white dark:bg-gray-800 text-gray-600 dark:text-gray-400 border border-gray-200 dark:border-gray-700"
                }
              `}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: index * 0.1 }}
            >
              {list.type === "groceries" ? (
                <ShoppingCart className="w-4 h-4" />
              ) : (
                <CheckSquare className="w-4 h-4" />
              )}
              {list.name}
            </motion.button>
          ))}
          <motion.button
            className="flex-shrink-0 flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 text-primary font-medium"
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            <Plus className="w-4 h-4" />
            New List
          </motion.button>
        </motion.div>

        {/* Active list */}
        {activeListData ? (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <ListView
              list={activeListData}
              onToggleItem={handleToggleItem}
              onDeleteItem={handleDeleteItem}
            />
            <div className="mt-4">
              <AddItemForm onAdd={handleAddItem} />
            </div>
          </motion.div>
        ) : (
          <Card className="p-8 text-center">
            <motion.div
              className="w-16 h-16 mx-auto bg-primary/10 rounded-full flex items-center justify-center mb-4"
              animate={{ scale: [1, 1.1, 1] }}
              transition={{ duration: 2, repeat: Infinity }}
            >
              <List className="w-8 h-8 text-primary" />
            </motion.div>
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
              Select a List
            </h3>
            <p className="text-gray-600 dark:text-gray-400">
              Choose a list from the tabs above or create a new one
            </p>
          </Card>
        )}
      </main>

      {/* Bottom navigation */}
      <nav className="fixed bottom-0 left-0 right-0 bg-white dark:bg-gray-900 border-t border-gray-200 dark:border-gray-700">
        <div className="max-w-md mx-auto flex justify-around py-2">
          <button
            onClick={() => router.push("/")}
            className="flex flex-col items-center gap-1 p-2 text-gray-400"
          >
            <Home className="w-6 h-6" />
            <span className="text-xs">Home</span>
          </button>
          <button className="flex flex-col items-center gap-1 p-2 text-primary">
            <List className="w-6 h-6" />
            <span className="text-xs">Lists</span>
          </button>
        </div>
      </nav>
    </div>
  );
}
