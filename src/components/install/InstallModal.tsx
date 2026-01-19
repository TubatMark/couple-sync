"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Download, Smartphone, Heart, X } from "lucide-react";

interface InstallModalProps {
  onClose: () => void;
  onContinueInBrowser: () => void;
}

export function InstallModal({ onClose, onContinueInBrowser }: InstallModalProps) {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    // Small delay for smooth entrance
    const timer = setTimeout(() => setIsVisible(true), 100);
    return () => clearTimeout(timer);
  }, []);

  const handleDownload = () => {
    // In a real app, this would link to App Store / Play Store
    alert("Download button clicked! In production, this would open the app store.");
  };

  const handleContinue = () => {
    onContinueInBrowser();
    onClose();
  };

  return (
    <AnimatePresence>
      {isVisible && (
        <div className="fixed inset-0 z-[1300] flex items-center justify-center p-4">
          {/* Backdrop */}
          <motion.div
            className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={handleContinue}
          />

          {/* Modal */}
          <motion.div
            className="relative w-full max-w-md bg-white dark:bg-gray-800 rounded-3xl shadow-2xl overflow-hidden"
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 20 }}
            transition={{ type: "spring", stiffness: 300, damping: 25 }}
          >
            {/* Decorative gradient header */}
            <div className="h-32 bg-gradient-to-br from-primary via-primary-light to-secondary relative">
              <motion.button
                onClick={handleContinue}
                className="absolute top-4 right-4 p-2 bg-white/20 rounded-full text-white/80 hover:bg-white/30 transition-colors"
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.9 }}
              >
                <X className="w-5 h-5" />
              </motion.button>

              {/* Animated hearts */}
              <div className="absolute inset-0 flex items-center justify-center">
                {[0, 1, 2].map((index) => (
                  <motion.div
                    key={index}
                    className="absolute"
                    animate={{
                      y: [0, -20, 0],
                      scale: [1, 1.2, 1],
                    }}
                    transition={{
                      duration: 2,
                      repeat: Infinity,
                      delay: index * 0.3,
                    }}
                  >
                    <Heart className="w-8 h-8 text-white/40" fill="currentColor" />
                  </motion.div>
                ))}
              </div>
            </div>

            {/* Content */}
            <div className="p-6 text-center">
              <motion.div
                className="mx-auto w-20 h-20 bg-gradient-to-br from-primary to-secondary rounded-full flex items-center justify-center -mt-16 mb-4 shadow-lg"
                animate={{
                  scale: [1, 1.1, 1],
                  rotate: [0, 5, -5, 0],
                }}
                transition={{
                  duration: 3,
                  repeat: Infinity,
                  ease: "easeInOut",
                }}
              >
                <Smartphone className="w-10 h-10 text-white" />
              </motion.div>

              <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
                💕 CoupleSync 💕
              </h2>

              <p className="text-gray-600 dark:text-gray-300 mb-6">
                Experience the best of CoupleSync with our mobile app!
                <br />
                <span className="text-sm">Get the full experience with native notifications and offline support.</span>
              </p>

              {/* Download button */}
              <motion.button
                onClick={handleDownload}
                className="w-full py-4 bg-gradient-to-r from-primary to-primary-light text-white font-semibold rounded-xl shadow-lg mb-3 flex items-center justify-center gap-3"
                whileHover={{ scale: 1.02, boxShadow: "0 10px 30px rgba(255,105,180,0.3)" }}
                whileTap={{ scale: 0.98 }}
              >
                <Download className="w-5 h-5" />
                Download Mobile App
              </motion.button>

              {/* Continue in browser */}
              <motion.button
                onClick={handleContinue}
                className="w-full py-3 text-gray-600 dark:text-gray-400 font-medium hover:bg-gray-100 dark:hover:bg-gray-700 rounded-xl transition-colors"
                whileHover={{ scale: 1.01 }}
                whileTap={{ scale: 0.99 }}
              >
                Continue in Browser
              </motion.button>

              {/* Don't show again option */}
              <p className="text-xs text-gray-400 mt-4">
                You can download the app later from settings
              </p>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}

// Helper functions for detection
export function isMobileUser(): boolean {
  if (typeof window === "undefined") return false;
  return "ontouchstart" in window && window.innerWidth < 768;
}

// Extend Window interface for Capacitor
declare global {
  interface Window {
    Capacitor?: {
      isNativePlatform: boolean;
    };
  }
}

export async function isAppInstalled(): Promise<boolean> {
  if (typeof window === "undefined") return false;
  if (window.Capacitor?.isNativePlatform) return true;
  if (window.matchMedia("(display-mode: standalone)").matches) return true;
  return false;
}

export function shouldShowInstallModal(): boolean {
  if (typeof window === "undefined") return false;
  const dismissed = localStorage.getItem("couple-sync-install-dismissed");
  if (dismissed) {
    const dismissedDate = new Date(dismissed);
    const daysSinceDismissed = (Date.now() - dismissedDate.getTime()) / (1000 * 60 * 60 * 24);
    if (daysSinceDismissed < 7) return false;
  }
  return true;
}

export function dismissInstallModal() {
  localStorage.setItem("couple-sync-install-dismissed", new Date().toISOString());
}
