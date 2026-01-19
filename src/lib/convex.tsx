"use client";

import { ConvexReactClient } from "convex/react";
import { createContext, useContext, useState, useEffect, ReactNode } from "react";

const convexUrl = process.env.NEXT_PUBLIC_CONVEX_URL ?? "";

interface ConvexClientContextType {
  client: ConvexReactClient | null;
  isLoading: boolean;
}

const ConvexClientContext = createContext<ConvexClientContextType>({
  client: null,
  isLoading: true,
});

export function ConvexProvider({ children }: { children: ReactNode }) {
  const [client, setClient] = useState<ConvexReactClient | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let convexClient: ConvexReactClient | null = null;

    const initConvex = async () => {
      try {
        if (convexUrl) {
          convexClient = new ConvexReactClient(convexUrl);
          setClient(convexClient);
        } else {
          console.warn("NEXT_PUBLIC_CONVEX_URL is not set. Convex features will not work.");
        }
      } catch (error) {
        console.warn("Failed to initialize Convex client:", error);
      } finally {
        setIsLoading(false);
      }
    };

    initConvex();

    return () => {
      convexClient = null;
    };
  }, []);

  return (
    <ConvexClientContext.Provider value={{ client, isLoading }}>
      {children}
    </ConvexClientContext.Provider>
  );
}

export function useConvex() {
  const { client } = useContext(ConvexClientContext);
  if (!client) {
    throw new Error("useConvex must be used within a ConvexProvider");
  }
  return client;
}

export function useConvexLoading() {
  const { isLoading } = useContext(ConvexClientContext);
  return isLoading;
}
