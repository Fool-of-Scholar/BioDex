"use client";

import { useCallback, useRef } from "react";
import Webcam from "react-webcam";
import { motion, AnimatePresence } from "framer-motion";

type ScanOverlayProps = {
  open: boolean;
  onClose: () => void;
  onScan: (imageBlob: Blob | null) => Promise<void> | void;
};

const videoConstraints: MediaTrackConstraints = {
  facingMode: "environment",
};

export function ScanOverlay({ open, onClose, onScan }: ScanOverlayProps) {
  const webcamRef = useRef<Webcam | null>(null);

  const handleCapture = useCallback(async () => {
    const webcam = webcamRef.current;
    if (!webcam) {
      await onScan(null);
      return;
    }

    const imageSrc = webcam.getScreenshot();
    if (!imageSrc) {
      await onScan(null);
      return;
    }

    const res = await fetch(imageSrc);
    const blob = await res.blob();
    await onScan(blob);
  }, [onScan]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/95 backdrop-blur-xl"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.22 }}
        >
          <div className="absolute inset-0 pointer-events-none bg-[radial-gradient(circle_at_top,_rgba(56,189,248,0.22),_transparent_55%)]" />

          <div className="absolute top-4 right-4 z-50 flex items-center gap-2">
            <span className="hidden text-[10px] uppercase tracking-[0.24em] text-sky-200/80 sm:inline">
              Camera / Scan
            </span>
            <button
              type="button"
              onClick={onClose}
              className="pointer-events-auto inline-flex h-9 w-9 items-center justify-center rounded-full border border-sky-500/40 bg-slate-950/80 text-sky-100 shadow-lg shadow-sky-900/50"
            >
              <span className="sr-only">Close scanner</span>
              <span className="text-lg leading-none">×</span>
            </button>
          </div>

          <div className="relative z-40 flex w-full max-w-xl flex-col items-center gap-4 px-4">
            <header className="text-center">
              <p className="text-[10px] font-semibold uppercase tracking-[0.32em] text-sky-400/80">
                BioDex Scanner
              </p>
              <h2 className="mt-2 text-lg font-medium tracking-tight text-sky-50 sm:text-xl">
                Align your subject in the targeting frame
              </h2>
            </header>

            <div className="relative aspect-[9/16] w-full max-w-xs overflow-hidden rounded-[1.75rem] border border-sky-500/40 bg-slate-950 shadow-[0_0_80px_rgba(15,23,42,1)]">
              <Webcam
                ref={webcamRef}
                screenshotFormat="image/jpeg"
                videoConstraints={videoConstraints}
                className="h-full w-full object-cover"
                audio={false}
              />

              <div className="pointer-events-none absolute inset-4 rounded-[1.4rem] border border-sky-300/40">
                <div className="absolute inset-0">
                  <div className="absolute left-3 top-3 h-7 w-7 border-l-2 border-t-2 border-sky-300/80" />
                  <div className="absolute right-3 top-3 h-7 w-7 border-r-2 border-t-2 border-sky-300/80" />
                  <div className="absolute left-3 bottom-3 h-7 w-7 border-b-2 border-l-2 border-sky-300/80" />
                  <div className="absolute right-3 bottom-3 h-7 w-7 border-b-2 border-r-2 border-sky-300/80" />
                </div>

                <motion.div
                  className="absolute left-6 right-6 top-1/2 h-[1px] bg-gradient-to-r from-transparent via-sky-300/80 to-transparent"
                  initial={{ opacity: 0, scaleX: 0.2 }}
                  animate={{ opacity: [0, 1, 0.4, 1], scaleX: [0.2, 1, 0.7, 1] }}
                  transition={{
                    duration: 2.4,
                    repeat: Infinity,
                    ease: "easeInOut",
                  }}
                />

                <motion.div
                  className="absolute inset-x-10 top-10 h-[2px] bg-gradient-to-r from-sky-500/0 via-sky-400/80 to-sky-500/0"
                  initial={{ y: 0 }}
                  animate={{ y: ["0%", "55%", "0%"] }}
                  transition={{
                    duration: 3.2,
                    repeat: Infinity,
                    ease: "easeInOut",
                  }}
                />
              </div>
            </div>

            <div className="flex w-full max-w-xs items-center justify-between text-[11px] text-sky-200/80">
              <div className="flex items-center gap-2">
                <span className="inline-flex h-1.5 w-1.5 rounded-full bg-emerald-400 shadow-[0_0_10px_rgba(52,211,153,0.9)]" />
                <span>Sensor ready · offline model stub</span>
              </div>
              <span className="hidden uppercase tracking-[0.2em] text-sky-400/80 sm:inline">
                v0.1
              </span>
            </div>

            <button
              type="button"
              onClick={handleCapture}
              className="pointer-events-auto inline-flex items-center justify-center gap-2 rounded-full border border-sky-400/60 bg-sky-500/20 px-6 py-2 text-sm font-medium text-sky-50 shadow-[0_12px_40px_rgba(8,47,73,0.85)] backdrop-blur"
            >
              <span className="h-3.5 w-3.5 rounded-full border border-sky-200/90 bg-slate-950 shadow-[0_0_14px_rgba(56,189,248,0.8)]" />
              <span className="uppercase tracking-[0.22em]">Scan Subject</span>
            </button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

