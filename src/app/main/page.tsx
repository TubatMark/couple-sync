"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Heart, List, Settings, Wifi, WifiOff } from "lucide-react";
import { NudgeButton } from "@/components/nudge/NudgeButton";
import { NudgeCounter, PartnerNudgeCount } from "@/components/nudge/NudgeCounter";
import { SyncIndicator } from "@/components/ui/SyncIndicator";
import { Card } from "@/components/ui/Card";
import { useNudge } from "@/hooks/useNudge";
import { useOnlineStatus } from "@/hooks/useOnlineStatus";
import { useAuth } from "@/hooks/useAuth";
import { useRouter } from "next/navigation";

export default function HomePage() {
  const { user } = useAuth();
  const router = useRouter();
  const { isOnline, syncStatus } = useOnlineStatus();
  const {
    nudgeCount,
    partnerNudgeCount,
    justNudged,
    sendNudge,
    fetchAllCounts,
    loading,
  } = useNudge();

  // Fetch nudge counts when user is authenticated
  useEffect(() => {
    if (user?.userId) {
      fetchAllCounts(user.userId);
    }
  }, [user?.userId, fetchAllCounts]);

  const handleNudge = async () => {
    if (!user?.userId) return;
    await sendNudge(user.userId);
  };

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
              CoupleSync
            </span>
          </div>

          <div className="flex items-center gap-2">
            <SyncIndicator status={getIndicatorStatus()} showLabel={false} />
          </div>
        </div>
      </header>

      <main className="max-w-md mx-auto px-4 py-8 space-y-8">
        {/* Partner nudge count */}
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.1 }}
        >
          <PartnerNudgeCount
            count={partnerNudgeCount?.count ?? 0}
            partnerName={partnerNudgeCount?.name}
            animated
          />
        </motion.div>

        {/* Nudge Button - Hero section */}
        <motion.div
          className="flex justify-center py-8"
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.2, type: "spring" }}
        >
          <NudgeButton
            onNudge={handleNudge}
            loading={loading}
            justNudged={justNudged}
          />
        </motion.div>

        {/* My nudge count */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.3 }}
        >
          <NudgeCounter
            count={nudgeCount.count}
            label="You nudged them"
            showHeart
            animated
          />
        </motion.div>

        {/* Quick actions */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
        >
          <Card className="p-4">
            <h3 className="font-semibold text-gray-900 dark:text-white mb-4">
              Quick Actions
            </h3>
            <div className="grid grid-cols-2 gap-3">
              <motion.button
                className="flex items-center gap-3 p-4 bg-primary/10 rounded-xl text-primary hover:bg-primary/20 transition-colors"
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => router.push("/lists")}
              >
                <List className="w-6 h-6" />
                <span className="font-medium">View Lists</span>
              </motion.button>
              <motion.button
                className="flex items-center gap-3 p-4 bg-secondary/10 rounded-xl text-secondary hover:bg-secondary/20 transition-colors"
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
              >
                <Settings className="w-6 h-6" />
                <span className="font-medium">Settings</span>
              </motion.button>
            </div>
          </Card>
        </motion.div>

        {/* Connection status card */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
        >
          <Card className="p-4" variant="outlined">
            <div className="flex items-center gap-3">
              {isOnline ? (
                <>
                  <div className="w-10 h-10 bg-green-100 dark:bg-green-900/30 rounded-full flex items-center justify-center">
                    <Wifi className="w-5 h-5 text-green-500" />
                  </div>
                  <div>
                    <p className="font-medium text-gray-900 dark:text-white">
                      Connected
                    </p>
                    <p className="text-sm text-gray-500 dark:text-gray-400">
                      {syncStatus === "syncing" ? "Syncing..." : "Synced with partner"}
                    </p>
                  </div>
                </>
              ) : (
                <>
                  <div className="w-10 h-10 bg-orange-100 dark:bg-orange-900/30 rounded-full flex items-center justify-center">
                    <WifiOff className="w-5 h-5 text-orange-500" />
                  </div>
                  <div>
                    <p className="font-medium text-gray-900 dark:text-white">
                      Offline Mode
                    </p>
                    <p className="text-sm text-gray-500 dark:text-gray-400">
                      Changes will sync when online
                    </p>
                  </div>
                </>
              )}
            </div>
          </Card>
        </motion.div>
      </main>
    </div>
  );
}
