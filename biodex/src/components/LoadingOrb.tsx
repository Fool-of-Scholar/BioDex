"use client";

import { motion } from "framer-motion";

export function LoadingOrb() {
  return (
    <div className="pointer-events-none fixed inset-0 z-0 flex items-center justify-center">
      <motion.div
        className="relative h-32 w-32 rounded-full bg-slate-900/70 shadow-[0_0_80px_rgba(56,189,248,0.35)] ring-1 ring-sky-500/40"
        animate={{
          boxShadow: [
            "0 0 60px rgba(56,189,248,0.20)",
            "0 0 90px rgba(56,189,248,0.36)",
            "0 0 60px rgba(56,189,248,0.20)",
          ],
        }}
        transition={{
          duration: 4,
          repeat: Infinity,
          ease: "easeInOut",
        }}
      >
        <motion.div
          className="absolute inset-3 rounded-full bg-gradient-to-b from-sky-300/70 via-sky-500/60 to-slate-900/0 blur-[1px]"
          animate={{
            rotate: [0, 8, -6, 0],
          }}
          transition={{
            duration: 10,
            repeat: Infinity,
            ease: "easeInOut",
          }}
        />
        <motion.div
          className="absolute inset-6 rounded-full border border-dashed border-sky-200/60"
          animate={{
            rotate: 360,
          }}
          transition={{
            duration: 18,
            repeat: Infinity,
            ease: "linear",
          }}
        />
        <motion.div
          className="absolute left-1/2 top-3 h-2 w-2 -translate-x-1/2 rounded-full bg-white"
          animate={{
            y: [0, 4, 0],
            opacity: [0.6, 1, 0.6],
          }}
          transition={{
            duration: 2.6,
            repeat: Infinity,
            ease: "easeInOut",
          }}
        />
      </motion.div>
    </div>
  );
}

