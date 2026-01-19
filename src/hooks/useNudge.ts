"use client";

import { useState, useEffect, useCallback } from "react";

interface NudgeCount {
  count: number;
  lastNudgeDate?: string;
}

interface PartnerNudgeCount {
  count: number;
  lastNudgeDate?: string;
  name?: string;
}

// Demo mode - set to true to use mock data without Convex
const DEMO_MODE = true;

export function useNudge() {
  const [nudgeCount, setNudgeCount] = useState<NudgeCount>({ count: 0 });
  const [partnerNudgeCount, setPartnerNudgeCount] = useState<PartnerNudgeCount | null>(null);
  const [loading, setLoading] = useState(false);
  const [justNudged, setJustNudged] = useState(false);
  const [initialized, setInitialized] = useState(false);

  // Initialize demo data on mount (client-side only to avoid hydration mismatch)
  useEffect(() => {
    if (DEMO_MODE && !initialized) {
      setNudgeCount({ count: Math.floor(Math.random() * 20) });
      setPartnerNudgeCount({
        count: Math.floor(Math.random() * 100) + 50,
        name: "Partner",
      });
      setInitialized(true);
    }
  }, [initialized]);

  // Get user's nudge count
  const fetchNudgeCount = useCallback(async (_userId: string) => {
    if (DEMO_MODE) {
      // Demo mode - return mock data
      setNudgeCount({ count: Math.floor(Math.random() * 20) });
    }
  }, []);

  // Get partner's nudge count
  const fetchPartnerNudgeCount = useCallback(async (_userId: string) => {
    if (DEMO_MODE) {
      // Demo mode - return mock data
      setPartnerNudgeCount({
        count: Math.floor(Math.random() * 100) + 50,
        name: "Partner",
      });
    }
  }, []);

  // Send a nudge
  const sendNudge = useCallback(async (_userId: string) => {
    if (DEMO_MODE) {
      // Demo mode - simulate nudge
      setLoading(true);
      await new Promise((resolve) => setTimeout(resolve, 500));
      setNudgeCount((prev) => ({ count: prev.count + 1 }));
      setJustNudged(true);
      setLoading(false);

      // Reset justNudged after animation
      setTimeout(() => setJustNudged(false), 2000);
      return;
    }

    // Real implementation would go here
    setLoading(false);
  }, []);

  // Fetch both counts
  const fetchAllCounts = useCallback(
    async (userId: string) => {
      await Promise.all([fetchNudgeCount(userId), fetchPartnerNudgeCount(userId)]);
    },
    [fetchNudgeCount, fetchPartnerNudgeCount]
  );

  return {
    nudgeCount,
    partnerNudgeCount,
    loading,
    justNudged,
    sendNudge,
    fetchAllCounts,
  };
}
