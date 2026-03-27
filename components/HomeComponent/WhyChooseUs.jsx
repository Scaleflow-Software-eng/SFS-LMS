"use client";
import React from "react";
import { motion } from "framer-motion";
import {
  MessageCircle,
  Bot,
  FileCheck2,
  BookOpen,
  Globe,
  Users,
  Mic,
  PenTool,
  Sparkles,
  Brain,
  Trophy,
  Video,
} from "lucide-react";

const uspData = [
  { icon: MessageCircle, text: "24×7 Chat Support" },
  { icon: Bot, text: "AI-Powered Assessments" },
  { icon: FileCheck2, text: "Free Trial for All Courses" },
  { icon: BookOpen, text: "Personalized Curriculum" },
  { icon: Globe, text: "Learn 15+ Languages" },
  { icon: Users, text: "Live Group Classes" },
  { icon: Mic, text: "Speaking Practice" },
  { icon: PenTool, text: "Writing Workshops" },
  { icon: Sparkles, text: "Gamified Learning" },
  { icon: Brain, text: "Progress Tracking" },
  { icon: Trophy, text: "Certification on Completion" },
  { icon: Video, text: "Recorded Lessons Access" },
];

export default function MLGLandingPage() {
  return (
    <section className="relative bg-gradient-to-b from-blue-50 via-white to-blue-50 py-12 sm:py-16 lg:py-24 px-4 sm:px-6 overflow-hidden">
      {/* Soft background blobs */}
      <motion.div
        initial={{ scale: 0, opacity: 0 }}
        whileInView={{ scale: 1, opacity: 0.15 }}
        transition={{ duration: 1 }}
        className="absolute top-10 left-20 w-80 h-80 bg-blue-300 rounded-full blur-[140px]"
      />
      <motion.div
        initial={{ scale: 0, opacity: 0 }}
        whileInView={{ scale: 1, opacity: 0.15 }}
        transition={{ duration: 1, delay: 0.3 }}
        className="absolute bottom-10 right-20 w-96 h-96 bg-purple-300 rounded-full blur-[140px]"
      />

      <div className="max-w-6xl mx-auto text-center relative z-10">
        {/* Gradient Heading */}
        <motion.h2
          initial={{ opacity: 0, y: -20 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="text-3xl sm:text-4xl md:text-5xl font-extrabold bg-gradient-to-r from-blue-700 to-purple-700 bg-clip-text text-transparent mb-4 sm:mb-6"
        >
          Why Choose My Language Guru
        </motion.h2>

        {/* Subtitle */}
        <motion.p
          initial={{ opacity: 0, y: 10 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2, duration: 0.5 }}
          className="text-gray-700 max-w-2xl mx-auto mb-10 sm:mb-14 text-base sm:text-lg leading-relaxed"
        >
          The ultimate platform from My Language Guru — powered by AI, guided by experts, and built for your success.
        </motion.p>

        {/* USPs Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3 sm:gap-4 md:gap-6">
          {uspData.map((usp, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, scale: 0.85, y: 20 }}
              whileInView={{ opacity: 1, scale: 1, y: 0 }}
              transition={{
                delay: i * 0.05,
                duration: 0.5,
                type: "spring",
                stiffness: 100,
              }}
              whileHover={{ scale: 1.08, rotate: 1 }}
              className="group relative flex flex-col items-center bg-white/80 backdrop-blur-md border border-gray-100 rounded-xl sm:rounded-2xl p-4 sm:p-6 shadow-sm hover:shadow-2xl transition-all duration-300 cursor-pointer"
            >
              {/* Subtle glow on hover */}
              <div className="absolute inset-0 rounded-2xl opacity-0 group-hover:opacity-100 transition duration-300 bg-gradient-to-br from-blue-200 via-purple-200 to-pink-200 blur-lg -z-10"></div>

              {/* Icon */}
              <motion.div
                whileHover={{ rotate: 8 }}
                transition={{ type: "spring", stiffness: 300 }}
              >
                <usp.icon className="text-blue-600 w-6 h-6 sm:w-8 sm:h-8 mb-2 sm:mb-3 drop-shadow-sm" />
              </motion.div>

              {/* Text */}
              <p className="text-xs sm:text-base font-semibold text-gray-800 text-center leading-snug">
                {usp.text}
              </p>
            </motion.div>
          ))}
        </div>

        {/* CTA */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6, duration: 0.5 }}
          className="mt-10 sm:mt-16"
        >
          <motion.button
            whileHover={{
              scale: 1.08,
              boxShadow: "0px 0px 20px rgba(99,102,241,0.5)",
            }}
            whileTap={{ scale: 0.96 }}
            className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white px-10 py-4 rounded-full font-bold shadow-lg transition"
          >
            Start Learning Today →
          </motion.button>
        </motion.div>
      </div>
    </section>
  );
}
