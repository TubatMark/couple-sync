"use client";

import { useEffect, useRef, useCallback, useState } from "react";
import { useConvex } from "@/lib/convex";
import { api } from "@/convex/_generated/api";
import {
  addToSyncQueue,
  getSyncQueue,
  removeFromSyncQueue,
  clearSyncQueue,
} from "@/lib/offline";
import { useOnlineStatus } from "./useOnlineStatus";

// Demo mode - set to true to use mock data without Convex
const DEMO_MODE = true;

// Cast api to any to bypass type issues until Convex is properly configured
const apiAny = api as any;

interface PendingSyncItem {
  id: string;
  type: "nudge" | "list_item_add" | "list_item_update" | "list_item_delete";
  data: Record<string, unknown>;
  timestamp: number;
}

/**
 * Hook for managing offline sync queue
 * Automatically processes pending sync items when coming back online
 */
export function useSyncQueue() {
  const [isOnline, setIsOnlineState] = useState(true);
  const [wasOffline, setWasOffline] = useState(false);
  const [syncStatus, setSyncStatusState] = useState<"synced" | "syncing" | "pending" | "error">("synced");
  const [lastSyncTime, setLastSyncTime] = useState<number | null>(null);
  const processedRef = useRef<Set<string>>(new Set());
  const isProcessingRef = useRef(false);

  // Get online status from browser
  useEffect(() => {
    if (typeof window !== "undefined") {
      setIsOnlineState(navigator.onLine);
    }
  }, []);

  const setSyncStatus = useCallback((status: "synced" | "syncing" | "pending" | "error") => {
    setSyncStatusState(status);
  }, []);

  const updateLastSyncTime = useCallback(() => {
    setLastSyncTime(Date.now());
    setSyncStatusState("synced");
  }, [setSyncStatus]);

  // Process a single sync item
  const processItem = useCallback(
    async (item: PendingSyncItem): Promise<boolean> => {
      if (DEMO_MODE) {
        // Demo mode - just acknowledge the item
        await removeFromSyncQueue(item.id);
        return true;
      }

      try {
        const convex = useConvex();
        switch (item.type) {
          case "nudge": {
            await convex.mutation(apiAny.nudge.sendNudge, { userId: item.data.userId as string });
            break;
          }
          case "list_item_add": {
            await convex.mutation(apiAny.lists.addListItem, {
              listId: item.data.listId as string,
              userId: item.data.userId as string,
              text: item.data.text as string,
            });
            break;
          }
          case "list_item_update": {
            await convex.mutation(apiAny.lists.toggleListItem, {
              itemId: item.data.itemId as string,
              completed: item.data.completed as boolean,
            });
            break;
          }
          case "list_item_delete": {
            await convex.mutation(apiAny.lists.deleteListItem, {
              itemId: item.data.itemId as string,
            });
            break;
          }
        }
        await removeFromSyncQueue(item.id);
        return true;
      } catch (error) {
        console.error(`Failed to sync item ${item.id}:`, error);
        return false;
      }
    },
    [DEMO_MODE]
  );

  // Process all pending items in queue
  const processQueue = useCallback(async () => {
    if (DEMO_MODE) {
      // Demo mode - nothing to process
      return;
    }

    if (isProcessingRef.current || !isOnline) return;
    isProcessingRef.current = true;

    try {
      setSyncStatusState("syncing");
      const queue = await getSyncQueue();

      for (const item of queue) {
        // Skip already processed items
        if (processedRef.current.has(item.id)) continue;

        const success = await processItem(item);
        if (success) {
          processedRef.current.add(item.id);
        }
      }

      updateLastSyncTime();
    } catch (error) {
      console.error("Error processing sync queue:", error);
      setSyncStatusState("error");
    } finally {
      isProcessingRef.current = false;
    }
  }, [isOnline, processItem, updateLastSyncTime, DEMO_MODE]);

  // Clear processed items tracking
  const clearProcessed = useCallback(() => {
    processedRef.current.clear();
  }, []);

  // Process queue when coming back online
  useEffect(() => {
    if (isOnline && wasOffline) {
      // Small delay to ensure connection is stable
      const timer = setTimeout(() => {
        processQueue();
        clearProcessed();
      }, 1000);

      return () => clearTimeout(timer);
    }
  }, [isOnline, wasOffline, processQueue, clearProcessed]);

  // Listen for online event to trigger sync
  useEffect(() => {
    const handleOnline = () => {
      setIsOnlineState(true);
      setWasOffline(true);
      setSyncStatusState("syncing");

      if (processedRef.current.size > 0) {
        processQueue();
      }
    };

    const handleOffline = () => {
      setIsOnlineState(false);
      setSyncStatusState("pending");
    };

    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);

    return () => {
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
    };
  }, [processQueue]);

  // Clear sync queue
  const clearQueue = useCallback(async () => {
    if (DEMO_MODE) {
      // Demo mode - nothing to clear
      clearProcessed();
      return;
    }

    await clearSyncQueue();
    clearProcessed();
  }, [clearProcessed, DEMO_MODE]);

  return {
    isOnline,
    wasOffline,
    syncStatus,
    lastSyncTime,
    processQueue,
    clearQueue,
    clearProcessed,
    setSyncStatus,
    updateLastSyncTime,
    resetWasOffline: () => setWasOffline(false),
  };
}

export default useSyncQueue;
