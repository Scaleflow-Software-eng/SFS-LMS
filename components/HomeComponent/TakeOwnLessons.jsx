"use client";
import React, { useState } from "react";
import Image from "next/image";
import { motion } from "framer-motion";
import SplitAnimatedSection from "../SplitAnimatedSection";
import FreeTrialForm from "../PopUpForm/Free_Trial_Form";
// The following import is required for Dialog to exist at runtime.
import { Dialog, DialogContent } from "@/components/ui/dialog";

const TakeOwnLessons = () => {
  // Fix: showPopup state must be defined so Dialog can open
  const [showPopup, setShowPopup] = useState(false);

  const leftContent = (
    <div className="relative">
      {/* Pink background element with animation */}
      <motion.div
        className="absolute -top-4 -left-4 sm:-top-6 sm:-left-6 md:-top-8 md:-left-8 w-32 h-32 sm:w-48 sm:h-48 md:w-64 md:h-64 2xl:w-80 2xl:h-80 3xl:w-96 3xl:h-96 bg-pink-100 rounded-full opacity-50 -z-10"
        animate={{
          scale: [1, 1.1, 1],
          rotate: [0, 180, 360],
        }}
        transition={{
          duration: 20,
          repeat: Infinity,
          ease: "linear",
        }}
      />

      {/* Image container with hover effects */}
      <motion.div
        className="relative bg-gray-200 rounded-lg overflow-hidden aspect-square mx-auto max-w-full"
        whileHover={{
          scale: 1.05,
          transition: { duration: 0.3 },
        }}
        initial={{ opacity: 0, scale: 0.8 }}
        whileInView={{ opacity: 1, scale: 1 }}
        viewport={{ once: true }}
        transition={{ duration: 0.8, ease: "easeOut" }}
      >
        <video
          src="/assets/selfpacedvid.mp4"
          autoPlay
          loop
          muted
          playsInline
          preload="metadata" // Only load metadata initially
          className="absolute inset-0 w-full h-full object-cover rounded-2xl"
          style={{
            filter: "brightness(0.9) contrast(1.1) saturate(1.2)",
            mixBlendMode: "multiply",
            willChange: "transform" // GPU acceleration
          }}
        />

        {/* Floating decorative elements */}
        <motion.div
          className="absolute top-2 right-2 sm:top-3 sm:right-3 md:top-4 md:right-4 w-3 h-3 sm:w-3.5 sm:h-3.5 md:w-4 md:h-4 2xl:w-5 2xl:h-5 bg-blue-400 rounded-full"
          animate={{
            y: [0, -15, 0],
            opacity: [0.5, 1, 0.5],
          }}
          transition={{
            duration: 2,
            repeat: Infinity,
            ease: "easeInOut",
          }}
        />
        <motion.div
          className="absolute bottom-2 left-2 sm:bottom-3 sm:left-3 md:bottom-4 md:left-4 w-2.5 h-2.5 sm:w-3 sm:h-3 md:w-3 md:h-3 2xl:w-4 2xl:h-4 bg-yellow-400 rounded-full"
          animate={{
            x: [0, 10, 0],
            opacity: [0.5, 1, 0.5],
          }}
          transition={{
            duration: 3,
            repeat: Infinity,
            ease: "easeInOut",
            delay: 1,
          }}
        />
      </motion.div>
    </div>
  );

  const rightContent = (
    <div className="text-left px-4 sm:px-6 md:px-0">
      <motion.h2
        className="text-xs sm:text-xs md:text-sm 2xl:text-base 3xl:text-lg font-semibold text-gray-600 tracking-wider uppercase mb-3 sm:mb-3.5 md:mb-4"
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.6 }}
      >
        TAKE YOUR OWN LESSONS
      </motion.h2>

      <motion.h1
        className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl xl:text-6xl 2xl:text-7xl 3xl:text-8xl font-bold text-gray-900 mb-4 sm:mb-5 md:mb-6 leading-tight"
        initial={{ opacity: 0, y: 30 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.8, delay: 0.2 }}
      >
        Learn a new language,{" "}
        <span className="block bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
          anywhere, anytime
        </span>
      </motion.h1>

      <motion.p
        className="text-sm sm:text-base md:text-lg 2xl:text-xl 3xl:text-2xl text-gray-600 mb-6 sm:mb-7 md:mb-8 max-w-lg leading-relaxed"
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.8, delay: 0.4 }}
      >
        <span className="font-semibold text-gray-800">My Language Guru</span> offers a seamless learning experience across all your
        devices. Start your language journey today with our free resources.
      </motion.p>

      {/* Popup button and dialog for Free Trial Form */}
      <motion.button
        className="bg-blue-600 text-white px-6 py-3 sm:px-7 sm:py-3.5 md:px-8 md:py-4 2xl:px-10 2xl:py-5 3xl:px-12 3xl:py-6 rounded-lg hover:bg-blue-700 transition-all duration-300 font-semibold text-sm sm:text-base md:text-lg 2xl:text-xl 3xl:text-2xl shadow-lg hover:shadow-xl relative overflow-hidden group"
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.8, delay: 0.6 }}
        whileHover={{
          scale: 1.05,
          boxShadow: "0 20px 40px rgba(37, 99, 235, 0.3)",
        }}
        whileTap={{ scale: 0.98 }}
        onClick={() => setShowPopup(true)}
      >
        {/* Button shimmer effect */}
        <motion.div
          className="absolute inset-0 bg-gradient-to-r from-transparent via-white to-transparent opacity-20"
          initial={{ x: "-100%" }}
          whileHover={{ x: "100%" }}
          transition={{ duration: 0.6 }}
        />
        Try a FREE sample
      </motion.button>
      {/* Dialog popup form, works SSR/CSR since Dialog is now imported */}
      <Dialog open={showPopup} onOpenChange={setShowPopup}>
        <DialogContent className="max-w-lg p-0 overflow-visible">
          <FreeTrialForm onClose={() => setShowPopup(false)} />
        </DialogContent>
      </Dialog>
    </div>
  );

  return (
    <motion.section
      className="py-8 sm:py-12 md:py-16 2xl:py-20 3xl:py-24 bg-white overflow-hidden"
      initial={{ opacity: 0 }}
      whileInView={{ opacity: 1 }}
      viewport={{ once: true }}
      transition={{ duration: 1 }}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 xl:px-10 2xl:px-12 3xl:px-16">
        <SplitAnimatedSection
          leftContent={leftContent}
          rightContent={rightContent}
          reverseOnMobile={true}
        />
      </div>
    </motion.section>
  );
};

export default TakeOwnLessons;
