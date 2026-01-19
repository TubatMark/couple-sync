"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Heart, Mail, Lock, ArrowRight, User } from "lucide-react";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { validateEmail, validatePin } from "@/lib/auth";
import { useAuth } from "@/hooks/useAuth";

type AuthMode = "sign-in" | "sign-up";

interface HeartConfig {
  left: string;
  top: string;
  size: number;
  delay: number;
  duration: number;
}

function generateHearts(): HeartConfig[] {
  return [...Array(6)].map((_, i) => ({
    left: `${Math.random() * 100}%`,
    top: `${Math.random() * 100}%`,
    size: 40 + Math.random() * 40,
    delay: Math.random() * 5,
    duration: 5 + Math.random() * 5,
  }));
}

export default function AuthPage() {
  const { signIn, signUp, loading: authLoading, error: authError } = useAuth();
  const [mode, setMode] = useState<AuthMode>("sign-in");
  const [email, setEmail] = useState("");
  const [pin, setPin] = useState("");
  const [name, setName] = useState("");
  const [gender, setGender] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [hearts, setHearts] = useState<HeartConfig[]>([]);
  const [mounted, setMounted] = useState(false);

  // Generate hearts only on client to avoid hydration mismatch
  useEffect(() => {
    setHearts(generateHearts());
    setMounted(true);
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (!validateEmail(email)) {
      setError("Please enter a valid email address");
      return;
    }

    if (!validatePin(pin)) {
      setError("PIN must be exactly 4 digits");
      return;
    }

    if (mode === "sign-up" && !name.trim()) {
      setError("Please enter your name");
      return;
    }

    if (mode === "sign-up" && !gender) {
      setError("Please select your gender");
      return;
    }

    setLoading(true);

    try {
      if (mode === "sign-in") {
        await signIn(email, pin);
      } else {
        await signUp(email, pin, name, gender);
      }
    } catch (err) {
      const message = err instanceof Error ? err.message : "Authentication failed";
      setError(message);
    } finally {
      setLoading(false);
    }
  };

  const toggleMode = () => {
    setMode(mode === "sign-in" ? "sign-up" : "sign-in");
    setError("");
    setGender("");
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary/20 via-white to-secondary/20 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900 flex items-center justify-center p-4">
      {/* Animated background hearts - only render after mount to avoid hydration mismatch */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        {mounted && hearts.map((heart, i) => (
          <motion.div
            key={i}
            className="absolute text-primary/10"
            style={{
              left: heart.left,
              top: heart.top,
            }}
            animate={{
              y: [0, -30, 0],
              scale: [1, 1.2, 1],
              opacity: [0.1, 0.2, 0.1],
            }}
            transition={{
              duration: heart.duration,
              repeat: Infinity,
              delay: heart.delay,
            }}
          >
            <Heart size={heart.size} fill="currentColor" />
          </motion.div>
        ))}
      </div>

      <motion.div
        className="w-full max-w-md"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        {/* Logo */}
        <motion.div
          className="flex justify-center mb-8"
          animate={{ scale: [1, 1.05, 1] }}
          transition={{ duration: 2, repeat: Infinity }}
        >
          <div className="w-20 h-20 bg-gradient-to-br from-primary to-secondary rounded-full flex items-center justify-center shadow-lg">
            <Heart className="w-10 h-10 text-white fill-white" />
          </div>
        </motion.div>

        {/* Title */}
        <motion.h1
          className="text-3xl font-bold text-center text-gray-900 dark:text-white mb-2"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.1 }}
        >
          {mode === "sign-in" ? "Welcome Back!" : "Join CoupleSync"}
        </motion.h1>

        <motion.p
          className="text-center text-gray-600 dark:text-gray-400 mb-8"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.2 }}
        >
          {mode === "sign-in"
            ? "Sign in to connect with your partner"
            : "Create an account to get started"}
        </motion.p>

        <Card className="p-6">
          <form onSubmit={handleSubmit} className="space-y-4">
            {mode === "sign-up" && (
              <motion.div
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.1 }}
              >
                <Input
                  label="Your Name"
                  type="text"
                  placeholder="Enter your name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  icon={<User className="w-5 h-5" />}
                  autoComplete="name"
                />
              </motion.div>
            )}

            {mode === "sign-up" && (
              <motion.div
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.15 }}
              >
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Gender
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {[
                    { value: "male", label: "Male" },
                    { value: "female", label: "Female" },
                    { value: "non-binary", label: "Non-binary" },
                  ].map((option) => (
                    <button
                      key={option.value}
                      type="button"
                      onClick={() => setGender(option.value)}
                      className={`py-2 px-3 rounded-lg text-sm font-medium transition-all ${
                        gender === option.value
                          ? "bg-primary text-white shadow-md"
                          : "bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600"
                      }`}
                    >
                      {option.label}
                    </button>
                  ))}
                </div>
                <div className="grid grid-cols-2 gap-2 mt-2">
                  {[
                    { value: "other", label: "Other" },
                    { value: "prefer-not-to-say", label: "Prefer not to say" },
                  ].map((option) => (
                    <button
                      key={option.value}
                      type="button"
                      onClick={() => setGender(option.value)}
                      className={`py-2 px-3 rounded-lg text-sm font-medium transition-all ${
                        gender === option.value
                          ? "bg-primary text-white shadow-md"
                          : "bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600"
                      }`}
                    >
                      {option.label}
                    </button>
                  ))}
                </div>
              </motion.div>
            )}

            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: mode === "sign-up" ? 0.25 : 0.1 }}
            >
              <Input
                label="Email"
                type="email"
                placeholder="Enter your email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                icon={<Mail className="w-5 h-5" />}
                autoComplete="email"
                error={error && !validateEmail(email) ? error : undefined}
              />
            </motion.div>

            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: mode === "sign-up" ? 0.35 : 0.2 }}
            >
              <Input
                label="4-Digit PIN"
                type="password"
                placeholder="Enter 4-digit PIN"
                value={pin}
                onChange={(e) => setPin(e.target.value.replace(/\D/g, "").slice(0, 4))}
                icon={<Lock className="w-5 h-5" />}
                maxLength={4}
                error={
                  error && validateEmail(email) && !validatePin(pin)
                    ? error
                    : undefined
                }
              />
            </motion.div>

            {error && !validateEmail(email) && (
              <motion.p
                className="text-sm text-error"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
              >
                {error}
              </motion.p>
            )}

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
            >
              <Button
                title={mode === "sign-in" ? "Sign In" : "Create Account"}
                size="lg"
                className="w-full"
                loading={loading}
                icon={<ArrowRight className="w-5 h-5" />}
              />
            </motion.div>
          </form>

          <motion.div
            className="mt-6 text-center"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.5 }}
          >
            <button
              onClick={toggleMode}
              className="text-primary hover:text-primary-dark font-medium transition-colors"
            >
              {mode === "sign-in"
                ? "Don't have an account? Sign up"
                : "Already have an account? Sign in"}
            </button>
          </motion.div>
        </Card>

        <motion.p
          className="text-center text-sm text-gray-500 dark:text-gray-400 mt-6"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.6 }}
        >
          By continuing, you agree to our Terms of Service and Privacy Policy
        </motion.p>
      </motion.div>
    </div>
  );
}
