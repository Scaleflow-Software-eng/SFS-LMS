"use client";

import { motion } from "framer-motion";
import {
  BookOpen,
  Laptop,
  GraduationCap,
  Users,
  Brain,
  Award,
  ArrowRight,
  CheckCircle,
  Sparkles,
} from "lucide-react";

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.15,
      delayChildren: 0.1,
    },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.6,
      ease: "easeOut",
    },
  },
};

const cardVariants = {
  hidden: { opacity: 0, y: 30, scale: 0.95 },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: {
      duration: 0.7,
      ease: "easeOut",
    },
  },
};

export default function CourseSegment() {
  return (
    <section className="w-full bg-gradient-to-b from-pink-50 via-white to-blue-50 py-12 sm:py-16 md:py-20 lg:py-24 xl:py-28 2xl:py-32 relative overflow-hidden">
      {/* Decorative Background Elements */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-20 left-10 w-72 h-72 bg-blue-200/20 rounded-full blur-3xl animate-pulse"></div>
        <div className="absolute bottom-20 right-10 w-96 h-96 bg-pink-200/20 rounded-full blur-3xl animate-pulse delay-1000"></div>
      </div>

      <motion.div
        variants={containerVariants}
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, amount: 0.2 }}
        className="relative z-10"
      >
        {/* Section Heading */}
        <motion.div
          variants={itemVariants}
          className="text-center mb-10 sm:mb-12 md:mb-16 lg:mb-20 px-4 sm:px-6"
        >
          <motion.div
            variants={itemVariants}
            className="inline-flex items-center gap-2 bg-gradient-to-r from-blue-100 to-pink-100 px-4 py-2 rounded-full mb-6"
          >
            <Sparkles className="w-4 h-4 text-indigo-600" />
            <span className="text-indigo-700 font-semibold text-sm">Choose Your Path</span>
          </motion.div>

          <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl xl:text-7xl font-extrabold text-gray-900 tracking-tight mb-4 sm:mb-6">
            Choose Your Learning Path
          </h1>
          <p className="text-gray-600 max-w-3xl mx-auto text-base sm:text-lg md:text-xl lg:text-2xl leading-relaxed">
            Whether you prefer self-paced study or guided mentorship — <span className="font-semibold text-gray-800">My Language Guru</span> has got
            you covered with engaging content and real results.
          </p>
        </motion.div>

        {/* Cards Container */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 sm:gap-8 md:gap-10 lg:gap-12 xl:gap-16 relative">
            {/* Vertical Divider + OR */}
            <div className="hidden lg:block absolute top-0 bottom-0 left-1/2 w-[2px] bg-gradient-to-b from-transparent via-gray-300 to-transparent z-10"></div>
            <motion.div
              initial={{ opacity: 0, scale: 0 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              transition={{ delay: 0.5, type: "spring", stiffness: 200 }}
              className="hidden lg:flex absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-20"
            >
              <div className="bg-gradient-to-r from-pink-500 via-purple-500 to-blue-500 text-white rounded-full shadow-2xl px-6 py-3 font-bold text-base sm:text-lg md:text-xl tracking-wide backdrop-blur-sm border-4 border-white">
                OR
              </div>
            </motion.div>

            {/* Self-paced Card */}
            <motion.div
              variants={cardVariants}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true }}
              className="group relative"
            >
              {/* Smart 'Coming Soon' Banner */}
              <motion.div
                initial={{ opacity: 0, y: -30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: 0.15, type: "spring", stiffness: 200 }}
                className="absolute top-4 right-4 z-30"
              >
                <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-gradient-to-r from-blue-400 via-pink-400 to-purple-500 text-white font-bold text-xs sm:text-sm shadow-lg uppercase tracking-widest animate-pulse">
                  <span className="w-2 h-2 bg-white/80 rounded-full animate-ping opacity-80 inline-block" />
                  Launching Soon
                </span>
              </motion.div>
              <motion.div
                className="h-full rounded-3xl overflow-hidden shadow-xl border-2 border-blue-100 bg-white hover:border-blue-300 transition-all duration-500 hover:shadow-2xl"
                whileHover={{ y: -8, scale: 1.01 }}
                transition={{ type: "spring", stiffness: 300, damping: 20 }}
              >
                {/* Video Container with Proper Aspect Ratio */}
                <div className="relative w-full h-[280px] sm:h-[320px] md:h-[360px] lg:h-[400px] xl:h-[450px] overflow-hidden">
                  <video
                    src="/assets/selfpacedvid.mp4"
                    autoPlay
                    loop
                    muted
                    playsInline
                    preload="metadata"
                    className="absolute inset-0 w-full h-full object-cover"
                    style={{
                      filter: "brightness(0.85) contrast(1.1) saturate(1.15)",
                    }}
                  />
                  {/* Gradient Overlay */}
                  <div className="absolute inset-0 bg-gradient-to-t from-blue-600/40 via-transparent to-transparent"></div>
                  <div className="absolute inset-0 bg-gradient-to-br from-blue-500/20 to-transparent"></div>
                  
                  {/* Floating Badge */}
                  <motion.div
                    initial={{ opacity: 0, x: -20 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: 0.3 }}
                    className="absolute top-4 left-4 bg-white/95 backdrop-blur-sm px-4 py-2 rounded-full shadow-lg"
                  >
                    <span className="text-blue-700 text-xs sm:text-sm font-bold flex items-center gap-2">
                      <CheckCircle className="w-4 h-4" />
                      Best for Independent Learners
                    </span>
                  </motion.div>
                </div>

                {/* Content */}
                <div className="p-6 sm:p-8 md:p-10 lg:p-12 text-center opacity-60 select-none pointer-events-none">
                  <motion.div
                    initial={{ opacity: 0, scale: 0.8 }}
                    whileInView={{ opacity: 1, scale: 1 }}
                    viewport={{ once: true }}
                    transition={{ delay: 0.2, type: "spring" }}
                    className="mb-6"
                  >
                    <div className="w-16 h-16 sm:w-20 sm:h-20 bg-gradient-to-br from-blue-500 to-blue-600 rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-lg group-hover:scale-110 transition-transform duration-300">
                      <BookOpen className="w-8 h-8 sm:w-10 sm:h-10 text-white" />
                    </div>
                  </motion.div>

                  <motion.h2
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: 0.3 }}
                    className="text-2xl sm:text-3xl md:text-4xl font-bold text-gray-900 mb-3 sm:mb-4"
                  >
                    Self-Paced Learning
                  </motion.h2>

                  <motion.p
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: 0.4 }}
                    className="text-gray-600 max-w-md mx-auto mb-6 sm:mb-8 text-sm sm:text-base md:text-lg leading-relaxed"
                  >
                    Learn at your own pace with interactive videos, quizzes, and
                    progress tracking that keeps you motivated.
                  </motion.p>

                  {/* Features Grid with Stagger Animation */}
                  <motion.div
                    variants={containerVariants}
                    initial="hidden"
                    whileInView="visible"
                    viewport={{ once: true }}
                    className="grid grid-cols-2 gap-4 sm:gap-5 text-gray-700 max-w-sm mx-auto mb-6 sm:mb-8"
                  >
                    <Feature
                      icon={<Laptop className="w-5 h-5 sm:w-6 sm:h-6 text-blue-500" />}
                      text="24/7 Access"
                      delay={0.5}
                    />
                    <Feature
                      icon={<GraduationCap className="w-5 h-5 sm:w-6 sm:h-6 text-blue-500" />}
                      text="Track Progress"
                      delay={0.6}
                    />
                    <Feature
                      icon={<Brain className="w-5 h-5 sm:w-6 sm:h-6 text-blue-500" />}
                      text="AI Insights"
                      delay={0.7}
                    />
                    <Feature
                      icon={<Laptop className="w-5 h-5 sm:w-6 sm:h-6 text-blue-500" />}
                      text="Mobile Friendly"
                      delay={0.8}
                    />
                  </motion.div>
                  

                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: 0.9 }}
                  >
                    <motion.a
                      href="#"
                      tabIndex={-1}
                      aria-disabled="true"
                      className="inline-flex items-center gap-2 bg-gradient-to-r from-blue-500 to-blue-600 text-white px-6 sm:px-8 py-3 sm:py-4 rounded-xl shadow-lg text-sm sm:text-base md:text-lg font-semibold opacity-50 cursor-not-allowed group"
                    >
                      Start Self-Learning (Launching Soon)
                      <ArrowRight className="w-5 h-5" />
                    </motion.a>
                  </motion.div>
                </div>
              </motion.div>
            </motion.div>

            {/* Expert-Guided Card */}
            <motion.div
              variants={cardVariants}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true }}
              transition={{ delay: 0.2 }}
              className="group relative"
            >
              <motion.div
                className="h-full rounded-3xl overflow-hidden shadow-xl border-2 border-pink-100 bg-white hover:border-pink-300 transition-all duration-500 hover:shadow-2xl"
                whileHover={{ y: -8, scale: 1.01 }}
                transition={{ type: "spring", stiffness: 300, damping: 20 }}
              >
                {/* Video Container with Proper Aspect Ratio */}
                <div className="relative w-full h-[280px] sm:h-[320px] md:h-[360px] lg:h-[400px] xl:h-[450px] overflow-hidden">
                  <video
                    src="/assets/liveclasseswomen.mp4"
                    autoPlay
                    loop
                    muted
                    playsInline
                    preload="metadata"
                    className="absolute inset-0 w-full h-full object-cover"
                    style={{
                      filter: "brightness(0.85) contrast(1.1) saturate(1.15)",
                    }}
                  />
                  {/* Gradient Overlay */}
                  <div className="absolute inset-0 bg-gradient-to-t from-pink-600/40 via-transparent to-transparent"></div>
                  <div className="absolute inset-0 bg-gradient-to-br from-pink-500/20 to-transparent"></div>
                  
                  {/* Floating Badge */}
                  <motion.div
                    initial={{ opacity: 0, x: -20 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: 0.5 }}
                    className="absolute top-4 left-4 bg-white/95 backdrop-blur-sm px-4 py-2 rounded-full shadow-lg"
                  >
                    <span className="text-pink-700 text-xs sm:text-sm font-bold flex items-center gap-2">
                      <CheckCircle className="w-4 h-4" />
                      Best for Fast-Track Learners
                    </span>
                  </motion.div>
                </div>

                {/* Content */}
                <div className="p-6 sm:p-8 md:p-10 lg:p-12 text-center">
                  <motion.div
                    initial={{ opacity: 0, scale: 0.8 }}
                    whileInView={{ opacity: 1, scale: 1 }}
                    viewport={{ once: true }}
                    transition={{ delay: 0.4, type: "spring" }}
                    className="mb-6"
                  >
                    <div className="w-16 h-16 sm:w-20 sm:h-20 bg-gradient-to-br from-pink-500 to-pink-600 rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-lg group-hover:scale-110 transition-transform duration-300">
                      <Users className="w-8 h-8 sm:w-10 sm:h-10 text-white" />
                    </div>
                  </motion.div>

                  <motion.h2
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: 0.5 }}
                    className="text-2xl sm:text-3xl md:text-4xl font-bold text-gray-900 mb-3 sm:mb-4"
                  >
                    Expert-Guided Learning
                  </motion.h2>

                  <motion.p
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: 0.6 }}
                    className="text-gray-600 max-w-md mx-auto mb-6 sm:mb-8 text-sm sm:text-base md:text-lg leading-relaxed"
                  >
                    Get personalized mentorship, live classes, and teacher feedback
                    for faster, smarter learning results.
                  </motion.p>

                  {/* Features Grid with Stagger Animation */}
                  <motion.div
                    variants={containerVariants}
                    initial="hidden"
                    whileInView="visible"
                    viewport={{ once: true }}
                    className="grid grid-cols-2 gap-4 sm:gap-5 text-gray-700 max-w-sm mx-auto mb-6 sm:mb-8"
                  >
                    <Feature
                      icon={<Users className="w-5 h-5 sm:w-6 sm:h-6 text-pink-500" />}
                      text="Live Classes"
                      delay={0.7}
                    />
                    <Feature
                      icon={<Brain className="w-5 h-5 sm:w-6 sm:h-6 text-pink-500" />}
                      text="AI + Teacher Feedback"
                      delay={0.8}
                    />
                    <Feature
                      icon={<Laptop className="w-5 h-5 sm:w-6 sm:h-6 text-pink-500" />}
                      text="Tailored Plans"
                      delay={0.9}
                    />
                    <Feature
                      icon={<Award className="w-5 h-5 sm:w-6 sm:h-6 text-pink-500" />}
                      text="Certification"
                      delay={1.0}
                    />
                  </motion.div>

                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: 1.1 }}
                  >
                    <motion.a
                      href="/learningpath/live"
                      className="inline-flex items-center gap-2 bg-gradient-to-r from-pink-500 to-pink-600 hover:from-pink-600 hover:to-pink-700 text-white px-6 sm:px-8 py-3 sm:py-4 rounded-xl shadow-lg hover:shadow-xl transition-all text-sm sm:text-base md:text-lg font-semibold group"
                      whileHover={{ scale: 1.05, y: -2 }}
                      whileTap={{ scale: 0.98 }}
                    >
                      Join Expert Guidance
                      <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                    </motion.a>
                  </motion.div>
                </div>
              </motion.div>
            </motion.div>
          </div>
        </div>
      </motion.div>
    </section>
  );
}

function Feature({ icon, text, delay = 0 }) {
  return (
    <motion.div
      initial={{ opacity: 0, x: -20 }}
      whileInView={{ opacity: 1, x: 0 }}
      viewport={{ once: true }}
      transition={{ delay, duration: 0.5 }}
      className="flex items-center gap-3 p-3 rounded-xl bg-gradient-to-br from-gray-50 to-white hover:shadow-md transition-all group"
    >
      <div className="flex-shrink-0 group-hover:scale-110 transition-transform">
        {icon}
      </div>
      <span className="font-semibold text-xs sm:text-sm md:text-base">{text}</span>
    </motion.div>
  );
}
