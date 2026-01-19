"use client";

import { useState, useEffect, useCallback } from "react";
import { useConvex } from "@/lib/convex";
import { api } from "@/convex/_generated/api";
import { formatPairingCode } from "@/lib/auth";
import { useAuth } from "./useAuth";

// Demo mode - set to true to use mock data without Convex
const DEMO_MODE = true;

// Cast api to any to bypass type issues until Convex is properly configured
const apiAny = api as any;

export function usePairing() {
  const { user, loading: authLoading } = useAuth();
  const [partnerInfo, setPartnerInfo] = useState<{
    name?: string;
  } | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pairingSuccess, setPairingSuccess] = useState(false);

  // Demo pairing code generator
  const generateDemoCode = useCallback(() => {
    return `${Math.floor(100 + Math.random() * 900)}-${Math.floor(100 + Math.random() * 900)}`;
  }, []);

  // Get pairing code
  const getPairingCode = useCallback(async () => {
    if (!user?.userId) return null;

    if (DEMO_MODE) {
      // Demo mode - generate random code
      return generateDemoCode();
    }

    try {
      const convex = useConvex();
      const result = await convex.query(apiAny.pairing.getPairingCode, {
        userId: user.userId,
      });
      return result;
    } catch (err) {
      console.error("Error getting pairing code:", err);
      return null;
    }
  }, [user?.userId, generateDemoCode]);

  // Pair with code
  const pairWithCode = useCallback(
    async (partnerCode: string) => {
      if (!user?.userId) {
        setError("Not authenticated");
        return;
      }

      setLoading(true);
      setError(null);

      if (DEMO_MODE) {
        // Demo mode - simulate pairing
        await new Promise((resolve) => setTimeout(resolve, 1500));

        // Validate code format (e.g., "123-456")
        const cleanCode = partnerCode.replace("-", "");
        if (cleanCode.length !== 6 || isNaN(Number(cleanCode))) {
          setError("Invalid pairing code");
          setLoading(false);
          throw new Error("Invalid pairing code");
        }

        setPairingSuccess(true);
        setPartnerInfo({ name: "Your Partner" });
        setLoading(false);
        return;
      }

      try {
        const convex = useConvex();
        const cleanCode = partnerCode.replace("-", "");
        const result = await convex.mutation(apiAny.pairing.pairWithCode, {
          userId: user.userId,
          partnerPairingCode: cleanCode,
        });

        setPairingSuccess(true);
        setPartnerInfo({ name: result.partnerName });

        return result;
      } catch (err) {
        const message =
          err instanceof Error ? err.message : "Pairing failed";
        setError(message);
        throw err;
      } finally {
        setLoading(false);
      }
    },
    [user?.userId]
  );

  // Unpair
  const unpair = useCallback(async () => {
    if (DEMO_MODE) {
      setPartnerInfo(null);
      setPairingSuccess(false);
      return;
    }

    if (!user?.userId) return;

    try {
      const convex = useConvex();
      await convex.mutation(apiAny.pairing.unpair, { userId: user.userId });
      setPartnerInfo(null);
      setPairingSuccess(false);
    } catch (err) {
      console.error("Error unpairing:", err);
      throw err;
    }
  }, [user?.userId]);

  // Get partner info
  const getPartner = useCallback(async () => {
    if (DEMO_MODE) {
      if (user?.isPaired) {
        setPartnerInfo({ name: "Your Partner" });
      }
      return null;
    }

    if (!user?.userId) return null;

    try {
      const convex = useConvex();
      const result = await convex.query(apiAny.pairing.getPartner, {
        userId: user.userId,
      });
      setPartnerInfo(result);
      return result;
    } catch (err) {
      console.error("Error getting partner:", err);
      return null;
    }
  }, [user?.userId, user?.isPaired]);

  // Check pairing status
  useEffect(() => {
    if (user?.isPaired && user.userId) {
      getPartner();
    }
  }, [user?.isPaired, user?.userId, getPartner]);

  return {
    user,
    loading: loading || authLoading,
    error,
    pairingSuccess,
    partnerInfo,
    getPairingCode,
    pairWithCode,
    unpair,
    getPartner,
    formatPairingCode,
    isPaired: !!user?.isPaired,
  };
}
