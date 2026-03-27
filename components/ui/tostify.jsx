"use client";

import { motion, AnimatePresence } from "framer-motion";
import { XCircle, CheckCircle } from "lucide-react";

export default function Tostify({ message, type = "error", show }) {
  return (
    <AnimatePresence>
      {show && (
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 40 }}
          transition={{ duration: 0.3 }}
          className="fixed bottom-6 left-1/2 -translate-x-1/2 z-[99999]"
        >
          <div
            className={`flex items-center gap-3 px-5 py-3 rounded-xl shadow-xl text-white min-w-[280px]
            ${type === "success"
              ? "bg-gradient-to-r from-green-500 to-green-600"
              : "bg-gradient-to-r from-red-500 to-red-600"
            }`}
          >
            {type === "success" ? (
              <CheckCircle className="w-6 h-6 text-white" />
            ) : (
              <XCircle className="w-6 h-6 text-white" />
            )}

            <span className="font-medium">{message}</span>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
