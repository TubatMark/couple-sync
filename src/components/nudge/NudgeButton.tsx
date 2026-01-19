"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Heart, Sparkles } from "lucide-react";

interface NudgeButtonProps {
  onNudge: () => void;
  loading?: boolean;
  justNudged?: boolean;
  className?: string;
}

export function NudgeButton({
  onNudge,
  loading = false,
  justNudged = false,
  className = "",
}: NudgeButtonProps) {
  const [isPressed, setIsPressed] = useState(false);

  const handlePress = () => {
    setIsPressed(true);
    onNudge();
    setTimeout(() => setIsPressed(false), 2000);
  };

  return (
    <div className={`relative ${className}`}>
      {/* Pulse ring effect when nudged */}
      <AnimatePresence>
        {justNudged && (
          <>
            {[0, 1, 2].map((index) => (
              <motion.div
                key={index}
                className="absolute inset-0 rounded-full"
                initial={{
                  scale: 1,
                  opacity: 0.8,
                  borderWidth: 4,
                  borderColor: "#FF69B4",
                }}
                animate={{
                  scale: 1.8 + index * 0.3,
                  opacity: 0,
                  borderWidth: 0,
                }}
                transition={{
                  duration: 1.5,
                  delay: index * 0.2,
                  ease: "easeOut",
                }}
              />
            ))}
          </>
        )}
      </AnimatePresence>

      {/* Heart particles burst when nudged */}
      <AnimatePresence>
        {justNudged && (
          <>
            {[
              { x: -100, y: -100, rotate: -45 },
              { x: 100, y: -80, rotate: 45 },
              { x: -80, y: 80, rotate: -30 },
              { x: 80, y: 100, rotate: 30 },
              { x: 0, y: -120, rotate: 0 },
            ].map((params, index) => (
              <motion.div
                key={`heart-${index}`}
                className="absolute top-1/2 left-1/2"
                initial={{
                  x: 0,
                  y: 0,
                  scale: 0,
                  opacity: 1,
                }}
                animate={{
                  x: params.x,
                  y: params.y,
                  scale: [0, 1.2, 0],
                  opacity: [1, 1, 0],
                  rotate: params.rotate,
                }}
                transition={{
                  duration: 0.8,
                  delay: index * 0.05,
                  ease: "easeOut",
                }}
              >
                <Heart className="w-8 h-8 text-primary fill-primary" />
              </motion.div>
            ))}
          </>
        )}
      </AnimatePresence>

      {/* Main button */}
      <motion.button
        className={`
          relative
          w-48 h-48
          rounded-full
          bg-gradient-to-br from-primary to-primary-light
          shadow-[0_0_40px_rgba(255,105,180,0.4)]
          flex flex-col items-center justify-center
          overflow-hidden
        `}
        onClick={handlePress}
        disabled={loading || justNudged}
        whileHover={!loading && !justNudged ? { scale: 1.05 } : {}}
        whileTap={!loading && !justNudged ? { scale: 0.95 } : {}}
        animate={
          justNudged
            ? { scale: [1, 1.1, 1] }
            : isPressed
            ? { scale: 0.95 }
            : {}
        }
        transition={
          justNudged
            ? { duration: 0.4, repeat: 2, repeatType: "reverse" }
            : { type: "spring", stiffness: 400, damping: 17 }
        }
      >
        {/* Animated heartbeat background */}
        <motion.div
          className="absolute inset-0 rounded-full"
          animate={
            justNudged
              ? {
                  boxShadow: [
                    "0 0 20px rgba(255,105,180,0.4)",
                    "0 0 60px rgba(255,105,180,0.8)",
                    "0 0 20px rgba(255,105,180,0.4)",
                  ],
                }
              : {
                  boxShadow: [
                    "0 0 20px rgba(255,105,180,0.2)",
                    "0 0 40px rgba(255,105,180,0.4)",
                    "0 0 20px rgba(255,105,180,0.2)",
                  ],
                }
          }
          transition={{
            duration: justNudged ? 0.3 : 2,
            repeat: Infinity,
            ease: "easeInOut",
          }}
        />

        {/* Inner glow effect */}
        <motion.div
          className="absolute inset-2 rounded-full bg-gradient-to-br from-white/30 to-transparent"
          animate={{ opacity: [0.3, 0.6, 0.3] }}
          transition={{ duration: 2, repeat: Infinity }}
        />

        {/* Heart icon */}
        <motion.div
          animate={
            justNudged
              ? {
                  scale: [1, 1.3, 1],
                  rotate: [0, 10, -10, 0],
                }
              : {
                  scale: [1, 1.05, 1],
                }
          }
          transition={
            justNudged
              ? { duration: 0.5, repeat: 2 }
              : { duration: 1.5, repeat: Infinity }
          }
        >
          <Heart
            className={`w-20 h-20 ${
              justNudged
                ? "text-white fill-white"
                : "text-white/90 fill-white/30"
            }`}
          />
        </motion.div>

        {/* Sparkles when nudged */}
        <AnimatePresence>
          {justNudged && (
            <>
              {Array.from({ length: 8 }).map((_, index) => {
                const angle = (index / 8) * Math.PI * 2;
                const radius = 80;
                return (
                  <motion.div
                    key={`sparkle-${index}`}
                    className="absolute"
                    style={{
                      top: "50%",
                      left: "50%",
                      x: Math.cos(angle) * radius,
                      y: Math.sin(angle) * radius,
                    }}
                    initial={{ scale: 0, opacity: 1 }}
                    animate={{ scale: [0, 1.5, 0], opacity: [1, 1, 0] }}
                    transition={{
                      duration: 0.6,
                      delay: 0.1 + index * 0.03,
                    }}
                  >
                    <Sparkles className="w-6 h-6 text-white" />
                  </motion.div>
                );
              })}
            </>
          )}
        </AnimatePresence>

        {/* Label */}
        <motion.span
          className="absolute bottom-8 text-white font-bold text-lg tracking-widest"
          animate={{
            opacity: justNudged ? [1, 0.5, 1] : 1,
          }}
          transition={{ duration: 0.3, repeat: justNudged ? 3 : 0 }}
        >
          {justNudged ? "SENT!" : "NUDGE"}
        </motion.span>

        {/* Loading spinner */}
        {loading && (
          <motion.div
            className="absolute inset-0 rounded-full bg-primary/80 flex items-center justify-center"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <motion.div
              className="w-12 h-12 border-4 border-white/30 border-t-white rounded-full"
              animate={{ rotate: 360 }}
              transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
            />
          </motion.div>
        )}
      </motion.button>

      {/* Instructions */}
      <motion.p
        className="text-center text-gray-500 dark:text-gray-400 text-sm mt-4"
        animate={{ opacity: [0.5, 1, 0.5] }}
        transition={{ duration: 3, repeat: Infinity }}
      >
        Tap to send a nudge to your partner
      </motion.p>
    </div>
  );
}
