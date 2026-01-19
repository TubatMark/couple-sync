"use client";

import { useState, useEffect, useCallback, ReactNode, createContext, useContext } from "react";
import { UserData } from "@/types";
import { useRouter } from "next/navigation";

// Demo mode - set to true to use mock data without Convex
const DEMO_MODE = true;

// Context for auth state
interface AuthContextType {
  user: UserData | null;
  loading: boolean;
  error: string | null;
  isAuthenticated: boolean;
  signUp: (email: string, pin: string, name: string, gender?: string) => Promise<void>;
  signIn: (email: string, pin: string) => Promise<void>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const router = useRouter();
  const [user, setUser] = useState<UserData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Check for existing session on mount
  useEffect(() => {
    const checkSession = async () => {
      try {
        // In demo mode, check localStorage
        if (DEMO_MODE) {
          const storedUser = localStorage.getItem("couple-sync-user");
          if (storedUser) {
            setUser(JSON.parse(storedUser));
          }
        }
      } catch (err) {
        console.error("Error checking session:", err);
      } finally {
        setLoading(false);
      }
    };

    checkSession();
  }, []);

  const signUp = useCallback(
    async (email: string, pin: string, name: string, gender?: string) => {
      setLoading(true);
      setError(null);

      if (DEMO_MODE) {
        // Demo mode - simulate signup
        await new Promise((resolve) => setTimeout(resolve, 1000));

        const userData: UserData = {
          id: "currentUser",
          email,
          name,
          gender: gender as UserData["gender"],
          userId: `user-${Date.now()}`,
          isPaired: false,
        };

        localStorage.setItem("couple-sync-user", JSON.stringify(userData));
        setUser(userData);
        router.push("/auth/pair");
        setLoading(false);
        return;
      }

      // Real Convex implementation would go here
      setError("Convex not configured");
      setLoading(false);
    },
    [router]
  );

  const signIn = useCallback(
    async (email: string, pin: string) => {
      setLoading(true);
      setError(null);

      if (DEMO_MODE) {
        // Demo mode - simulate signin
        await new Promise((resolve) => setTimeout(resolve, 1000));
        
        const userData: UserData = {
          id: "currentUser",
          email,
          name: "Demo User",
          gender: undefined,
          userId: `user-${Date.now()}`,
          isPaired: false,
        };

        localStorage.setItem("couple-sync-user", JSON.stringify(userData));
        setUser(userData);
        router.push("/auth/pair");
        setLoading(false);
        return;
      }

      // Real Convex implementation would go here
      setError("Convex not configured");
      setLoading(false);
    },
    [router]
  );

  const signOut = useCallback(async () => {
    if (DEMO_MODE) {
      localStorage.removeItem("couple-sync-user");
    }
    setUser(null);
    router.push("/auth");
  }, [router]);

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        error,
        isAuthenticated: !!user,
        signUp,
        signIn,
        signOut,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
