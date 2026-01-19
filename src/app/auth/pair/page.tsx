"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Heart, Users, Copy, Check, ArrowRight, Sparkles } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Badge } from "@/components/ui/Badge";
import { usePairing } from "@/hooks/usePairing";
import { useRouter } from "next/navigation";

export default function PairPage() {
  const router = useRouter();
  const {
    loading,
    pairingSuccess,
    partnerInfo,
    getPairingCode,
    pairWithCode,
    formatPairingCode,
  } = usePairing();

  const [pairingCode, setPairingCode] = useState("");
  const [inputCode, setInputCode] = useState("");
  const [mode, setMode] = useState<"share" | "enter">("share");
  const [copied, setCopied] = useState(false);
  const [pairing, setPairing] = useState(false);
  const [error, setError] = useState("");

  // Fetch pairing code on mount
  useEffect(() => {
    const fetchCode = async () => {
      const code = await getPairingCode();
      if (code) {
        setPairingCode(code);
      }
    };
    fetchCode();
  }, [getPairingCode]);

  const handleCopyCode = () => {
    navigator.clipboard.writeText(pairingCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handlePair = async () => {
    if (inputCode.length !== 7) return;

    setPairing(true);
    setError("");

    try {
      await pairWithCode(inputCode);
    } catch (err) {
      const message = err instanceof Error ? err.message : "Pairing failed";
      setError(message);
    } finally {
      setPairing(false);
    }
  };

  // Redirect to home on successful pairing
  useEffect(() => {
    if (pairingSuccess) {
      const timer = setTimeout(() => {
        router.push("/");
      }, 2000);
      return () => clearTimeout(timer);
    }
  }, [pairingSuccess, router]);

  if (pairingSuccess) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-primary/20 via-white to-secondary/20 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900 flex items-center justify-center p-4">
        <motion.div
          className="text-center"
          initial={{ opacity: 0, scale: 0.5 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ type: "spring", stiffness: 300, damping: 25 }}
        >
          <motion.div
            className="w-32 h-32 mx-auto mb-8 bg-gradient-to-br from-primary to-secondary rounded-full flex items-center justify-center shadow-2xl"
            animate={{
              scale: [1, 1.2, 1],
              rotate: [0, 10, -10, 0],
            }}
            transition={{ duration: 0.5, repeat: 2 }}
          >
            <Heart className="w-16 h-16 text-white fill-white" />
          </motion.div>

          <motion.h1
            className="text-3xl font-bold text-gray-900 dark:text-white mb-4"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
          >
            You're Connected! 💕
          </motion.h1>

          <motion.p
            className="text-gray-600 dark:text-gray-400 mb-8"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
          >
            You and {partnerInfo?.name ?? "your partner"} are now paired!
          </motion.p>

          {/* Sparkles effect */}
          <div className="flex justify-center gap-4 mb-8">
            {[...Array(5)].map((_, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, scale: 0 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.5 + i * 0.1 }}
              >
                <Sparkles className="w-8 h-8 text-primary" />
              </motion.div>
            ))}
          </div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6 }}
          >
            <Button
              title="Start Connecting"
              size="lg"
              onClick={() => router.push("/")}
              icon={<ArrowRight className="w-5 h-5" />}
            />
          </motion.div>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary/20 via-white to-secondary/20 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900 flex items-center justify-center p-4">
      <motion.div
        className="w-full max-w-md"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        {/* Header */}
        <motion.div
          className="text-center mb-8"
          animate={{ scale: [1, 1.02, 1] }}
          transition={{ duration: 3, repeat: Infinity }}
        >
          <div className="w-16 h-16 mx-auto bg-gradient-to-br from-primary to-secondary rounded-full flex items-center justify-center mb-4 shadow-lg">
            <Users className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
            Pair with Your Partner
          </h1>
          <p className="text-gray-600 dark:text-gray-400">
            Share your code or enter your partner's code to connect
          </p>
        </motion.div>

        {/* Mode toggle */}
        <div className="flex gap-2 mb-6">
          <button
            onClick={() => setMode("share")}
            className={`flex-1 py-3 rounded-xl font-medium transition-all ${
              mode === "share"
                ? "bg-primary text-white shadow-lg"
                : "bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400"
            }`}
          >
            Share My Code
          </button>
          <button
            onClick={() => setMode("enter")}
            className={`flex-1 py-3 rounded-xl font-medium transition-all ${
              mode === "enter"
                ? "bg-primary text-white shadow-lg"
                : "bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400"
            }`}
          >
            Enter Partner's Code
          </button>
        </div>

        <AnimatePresence mode="wait">
          {mode === "share" ? (
            <motion.div
              key="share"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
            >
              <Card className="p-6 text-center">
                <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">
                  Share this code with your partner
                </p>

                <motion.div
                  className="text-5xl font-bold text-primary tracking-widest mb-6 font-mono"
                  key={pairingCode}
                  initial={{ scale: 1.5, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ type: "spring", stiffness: 300, damping: 25 }}
                >
                  {pairingCode ? formatPairingCode(pairingCode) : "--- ---"}
                </motion.div>

                <div className="flex gap-3">
                  <Button
                    title={copied ? "Copied!" : "Copy Code"}
                    variant="outline"
                    className="flex-1"
                    icon={copied ? <Check className="w-5 h-5" /> : <Copy className="w-5 h-5" />}
                    onClick={handleCopyCode}
                  />
                </div>

                <p className="text-xs text-gray-500 dark:text-gray-400 mt-6">
                  Your partner can enter this code to connect with you
                </p>
              </Card>
            </motion.div>
          ) : (
            <motion.div
              key="enter"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
            >
              <Card className="p-6">
                <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">
                  Enter your partner's 6-digit pairing code
                </p>

                <Input
                  label="Pairing Code"
                  placeholder="Enter 6-digit code (e.g., 123-456)"
                  value={inputCode}
                  onChange={(e) =>
                    setInputCode(
                      e.target.value
                        .replace(/\D/g, "")
                        .slice(0, 6)
                        .replace(/(\d{3})(?=\d)/g, "$1-")
                    )
                  }
                  error={
                    inputCode.length > 0 && inputCode.length !== 7
                      ? error || "Please enter a valid 6-digit code"
                      : undefined
                  }
                />

                <div className="mt-6">
                  <Button
                    title="Connect"
                    className="w-full"
                    size="lg"
                    loading={pairing || loading}
                    disabled={inputCode.length !== 7}
                    onClick={handlePair}
                    icon={<Heart className="w-5 h-5" />}
                  />
                </div>
              </Card>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Progress indicator */}
        <motion.div
          className="mt-8 flex justify-center gap-2"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5 }}
        >
          <Badge variant="success">Step 2 of 2</Badge>
        </motion.div>
      </motion.div>
    </div>
  );
}
