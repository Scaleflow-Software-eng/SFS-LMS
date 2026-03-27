"use client";
import React from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X } from "lucide-react";

const whatsappNumber = "+91 9910911940";
const defaultMsg = "Hi! I’m interested in My Language Guru courses. Please share details.";
const digits = whatsappNumber.replace(/\D/g, "");
const whatsappLink = `https://wa.me/${digits}?text=${encodeURIComponent(defaultMsg)}`;

const WhatsApp = () => {
  const [visible, setVisible] = React.useState(true);
  if (!visible) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ scale: 0, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0, opacity: 0 }}
        transition={{ type: "spring", damping: 20 }}
        className="fixed bottom-20 right-6 z-50"
        >
        <a href={whatsappLink} target="_blank" rel="noopener noreferrer" className="group relative flex items-center" aria-label="Chat with us on WhatsApp">
          <button
            className="bg-green-500 hover:bg-green-600 text-white rounded-full shadow-lg p-4 flex items-center justify-center transition-all focus:outline-none focus:ring-2 focus:ring-green-400 focus:ring-offset-2 hover:scale-110"
            style={{ boxShadow: "0 8px 24px rgba(34, 197, 94, 0.25)" }}
          >
            <svg
              width="28"
              height="28"
              viewBox="0 0 24 24"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              className="w-7 h-7"
            >
              <path
                d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347z"
                fill="white"
              />
              <path
                d="M20.52 3.449C18.24 1.245 15.24 0 12.045 0 5.463 0 .104 5.334.101 11.893c0 2.096.547 4.142 1.588 5.945L0 24l6.335-1.652a12.062 12.062 0 005.713 1.447h.005c6.582 0 11.941-5.334 11.944-11.893 0-3.176-1.238-6.165-3.477-8.453zm-8.475 18.294h-.004a9.96 9.96 0 01-5.073-1.387l-.364-.215-3.77.985 1.006-3.67-.237-.376a9.86 9.86 0 01-1.516-5.26c.002-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.993c-.002 5.45-4.436 9.885-9.887 9.885l-.924-.069z"
                fill="white"
              />
            </svg>
            </button>
        </a>
      </motion.div>
    </AnimatePresence>
  );
};

export default WhatsApp;