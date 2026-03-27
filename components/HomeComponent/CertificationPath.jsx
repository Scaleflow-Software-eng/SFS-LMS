"use client";
import React from "react";
import { motion } from "framer-motion";
import { Award, ArrowRight } from "lucide-react";
import Image from "next/image";
import Link from "next/link";

const CertificatePath = () => {

  return (
    <section className="relative bg-gradient-to-r from-pink-50 to-white py-12 sm:py-16 lg:py-20 px-4 sm:px-6 overflow-hidden">
      {/* Decorative Animated Background */}
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 0.15, scale: 1 }}
        transition={{ duration: 1 }}
        className="absolute top-0 left-0 w-96 h-96 bg-pink-200 rounded-full blur-3xl"
      />
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 0.15, scale: 1 }}
        transition={{ delay: 0.3, duration: 1 }}
        className="absolute bottom-0 right-0 w-96 h-96 bg-pink-300 rounded-full blur-3xl"
      />

      <div className="max-w-6xl mx-auto relative z-10 grid grid-cols-1 md:grid-cols-2 gap-8 sm:gap-10 items-center">
        {/* Left: Certificate Image */}
        
        <div className="text-center md:text-left">
          {/* Section Title */}
          <motion.h2
            initial={{ opacity: 0, y: -30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="text-3xl sm:text-4xl md:text-5xl font-bold text-gray-800 flex justify-center md:justify-start items-center gap-2 sm:gap-3"
          >
            <Award className="text-pink-500 w-10 h-10" />
            Get Certified with My Language Guru
          </motion.h2>

          {/* Subtitle */}
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2, duration: 0.5 }}
            className="text-base sm:text-lg md:text-xl text-gray-600 max-w-lg mt-3 sm:mt-4"
          >
            Finish your learning journey with My Language Guru, earn a professional certificate, and
            share your achievement with employers or on LinkedIn.
          </motion.p>

          {/* CTA Button */}
          <Link href="/login">
            <motion.button
              whileHover={{ scale: 1.08 }}
              whileTap={{ scale: 0.95 }}
              className="mt-6 sm:mt-8 bg-gradient-to-r from-pink-500 to-pink-700 text-white px-6 sm:px-8 py-2.5 sm:py-3 rounded-xl font-semibold shadow-lg hover:shadow-xl transition-all duration-300 flex items-center gap-2 mx-auto md:mx-0 text-sm sm:text-base"
            >
              Enroll Now
              <ArrowRight className="w-5 h-5" />
            </motion.button>
          </Link>
        </div>
        {/* Right: Certificate Image */}
        <motion.div
          initial={{ opacity: 0, x: 40 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="flex justify-center md:justify-end"
        >
          <Image
            src="/assets/certificate.jpg"
            alt="Certificate Sample"
            width={500}
            height={350}
            className="rounded-2xl shadow-lg border border-pink-100 w-full max-w-md"
          />
        </motion.div>
      </div>
    </section>
  );
};

export default CertificatePath;
