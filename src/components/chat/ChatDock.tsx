"use client";

import * as React from "react";
import { MessageCircle } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import { ChatPanel } from "@/components/chat/ChatPanel";

export function ChatDock() {
  const [open, setOpen] = React.useState(false);

  return (
    <>
      <button
        onClick={() => setOpen(true)}
        className="fixed bottom-5 right-5 z-40 inline-flex h-14 items-center gap-2 rounded-2xl bg-[linear-gradient(90deg,var(--oscar-primary-from),var(--oscar-primary-to))] px-4 text-sm font-semibold text-white shadow-xl shadow-indigo-500/25"
      >
        <MessageCircle className="h-4 w-4" />
        Chat with OSCAR
      </button>

      <AnimatePresence>
        {open ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 p-4"
          >
            <button
              className="absolute inset-0 bg-black/40 backdrop-blur-sm"
              onClick={() => setOpen(false)}
              aria-label="Close chatbot"
            />
            <motion.div
              initial={{ opacity: 0, y: 20, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 20, scale: 0.98 }}
              className="relative ml-auto h-[min(780px,90dvh)] w-full max-w-3xl"
            >
              <div className="mb-2 flex justify-end">
                <button
                  className="rounded-2xl border border-white/10 bg-white/10 px-3 py-2 text-xs font-semibold text-white"
                  onClick={() => setOpen(false)}
                >
                  Close
                </button>
              </div>
              <ChatPanel />
            </motion.div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </>
  );
}

