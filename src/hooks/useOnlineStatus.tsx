"use client";

import { useState, useEffect, useCallback, createContext, useContext, ReactNode } from "react";

export type SyncStatus = "synced" | "syncing" | "pending" | "error";

interface OnlineStatusContextValue {
  isOnline: boolean;
  wasOffline: boolean;
  syncStatus: SyncStatus;
  lastSyncTime: number | null;
  setSyncStatus: (status: SyncStatus) => void;
  updateLastSyncTime: () => void;
  resetWasOffline: () => void;
}

const OnlineStatusContext = createContext<OnlineStatusContextValue>({
  isOnline: true,
  wasOffline: false,
  syncStatus: "synced",
  lastSyncTime: null,
  setSyncStatus: () => {},
  updateLastSyncTime: () => {},
  resetWasOffline: () => {},
});

export function useOnlineStatus() {
  return useContext(OnlineStatusContext);
}

interface OnlineStatusProviderProps {
  children: ReactNode;
}

export function OnlineStatusProvider({ children }: OnlineStatusProviderProps) {
  const [isOnline, setIsOnline] = useState(true);
  const [wasOffline, setWasOffline] = useState(false);
  const [syncStatus, setSyncStatus] = useState<SyncStatus>("synced");
  const [lastSyncTime, setLastSyncTime] = useState<number | null>(null);

  // Handle online/offline events
  const handleOnline = useCallback(() => {
    setIsOnline(true);
    setWasOffline(true);
    setSyncStatus("syncing");
  }, []);

  const handleOffline = useCallback(() => {
    setIsOnline(false);
    setSyncStatus("pending");
  }, []);

  useEffect(() => {
    // Initialize state
    if (typeof window !== "undefined") {
      setIsOnline(navigator.onLine);
    }

    // Listen for network changes
    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);

    return () => {
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
    };
  }, [handleOnline, handleOffline]);

  const updateLastSyncTime = useCallback(() => {
    setLastSyncTime(Date.now());
    setSyncStatus("synced");
  }, []);

  const resetWasOffline = useCallback(() => {
    setWasOffline(false);
  }, []);

  return (
    <OnlineStatusContext.Provider
      value={{
        isOnline,
        wasOffline,
        syncStatus,
        lastSyncTime,
        setSyncStatus: (status: SyncStatus) => setSyncStatus(status),
        updateLastSyncTime,
        resetWasOffline,
      }}
    >
      {children}
    </OnlineStatusContext.Provider>
  );
}

export { OnlineStatusContext as default };
