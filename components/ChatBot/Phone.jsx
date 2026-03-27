"use client";
import React from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Phone } from "lucide-react";

const phoneNumber = "+91 9910911940";
const phoneLabel = "Call Us Now";
const digits = phoneNumber.replace(/\D/g, "");
const telLink = `tel:${digits}`;

const PhoneCallButton = () => {
  const [visible, setVisible] = React.useState(true);
  if (!visible) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ scale: 0, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0, opacity: 0 }}
        transition={{ type: "spring", damping: 20 }}
        className="fixed bottom-4 left-6 z-50"
      >
        <a
          href={telLink}
          className="group relative flex items-center"
          aria-label="Call us by phone"
        >
          <button
            className="bg-indigo-600 hover:bg-indigo-700 text-white rounded-full shadow-lg p-4 flex items-center justify-center transition-all focus:outline-none focus:ring-2 focus:ring-indigo-400 focus:ring-offset-2 hover:scale-110"
            style={{ boxShadow: "0 8px 24px rgba(67, 56, 202, 0.20)" }}
          >
            <Phone className="w-7 h-7" />
          </button>
        </a>
      </motion.div>
    </AnimatePresence>
  );
};

export default PhoneCallButton;
