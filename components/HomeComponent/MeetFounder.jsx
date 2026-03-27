"use client";

import { motion } from "framer-motion";

const containerVariants = {
  hidden: { opacity: 0, y: 30 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { staggerChildren: 0.2, duration: 0.6 },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0 },
};

export default function MeetFounder() {
  return (
    <motion.section
      className="py-12 sm:py-16 bg-gradient-to-br from-pink-50 to-purple-50 relative overflow-hidden"
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, amount: 0.2 }}
      variants={containerVariants}
    >
      {/* Decorative Blobs */}
      <motion.div
        initial={{ opacity: 0, scale: 0 }}
        whileInView={{ opacity: 0.15, scale: 1 }}
        transition={{ duration: 1 }}
        className="absolute -top-10 -left-10 w-72 h-72 bg-pink-200 rounded-full blur-3xl"
      />
      <motion.div
        initial={{ opacity: 0, scale: 0 }}
        whileInView={{ opacity: 0.15, scale: 1 }}
        transition={{ duration: 1, delay: 0.3 }}
        className="absolute bottom-0 right-0 w-96 h-96 bg-purple-200 rounded-full blur-3xl"
      />

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        {/* Section Heading */}
        <motion.div className="text-center mb-8 sm:mb-12" variants={itemVariants}>
          <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold text-gray-900 relative inline-block">
            Meet Our Founder
            {/* Animated underline */}
            <motion.div
              initial={{ scaleX: 0 }}
              whileInView={{ scaleX: 1 }}
              transition={{ duration: 0.6 }}
              className="absolute -bottom-2 left-0 w-full h-1 bg-gradient-to-r from-pink-400 to-purple-500 rounded-full origin-left"
            />
          </h2>
        </motion.div>

        {/* Content Section */}
        <motion.div
          className="grid grid-cols-1 md:grid-cols-2 gap-8 sm:gap-10 items-center"
          variants={containerVariants}
        >
          {/* Founder Image */}
          <motion.div
            className="flex justify-center"
            variants={itemVariants}
            whileHover={{ scale: 1.03 }}
            transition={{ duration: 0.3 }}
          >
            <div className="relative w-56 h-56 md:w-64 md:h-64">
              <div className="absolute inset-0 rounded-full bg-gradient-to-br from-pink-300 to-purple-300 blur-xl opacity-40" />
              <img
                src="/assets/founder.jpeg"
                alt="Founder"
                className="relative z-10 w-full h-full object-cover rounded-full shadow-lg border-4 border-white"
              />
            </div>
          </motion.div>

          {/* Founder Message */}
          <motion.div
            className="bg-white rounded-2xl shadow-lg hover:shadow-2xl p-8 md:p-10 border border-gray-100 transition-transform duration-300 hover:scale-[1.02]"
            variants={itemVariants}
          >
            <h3 className="text-xl md:text-2xl font-bold text-gray-900 mb-2">
              Ashna Bansal
            </h3>
            <p className="text-sm text-gray-600 mb-6">
              Founder & French Language Specialist
            </p>
            <p className="text-gray-700 leading-relaxed text-base">
              “At My Language Guru, we believe language learning should be exciting,
              immersive, and meaningful. My mission has always been to break
              barriers and make learning accessible to everyone, no matter where
              they are in the world. Together, we can embrace diversity and
              create a truly global community of learners.”
            </p>

            {/* Signature */}
            <p className="mt-6 text-right font-semibold text-gray-800 italic">
              — Ashna Bansal
            </p>

            {/* Optional CTA Button */}
            <motion.a
              href="mailto:admin@mylanguageguru.com?subject=Hello%20Ashna%20Bansal&body=Hi%20Ashna%2C%0A%0AI%20would%20love%20to%20connect%20with%20you%20about%20MyLanguageGuru!"
              whileHover={{ scale: 1.05 }}
              className="mt-6 inline-block px-6 py-3 bg-gradient-to-r from-pink-500 to-purple-500 text-white font-medium rounded-xl shadow-md hover:shadow-lg transition-all duration-300"
            >
              Connect with the Founder
            </motion.a>
          </motion.div>
        </motion.div>
      </div>
    </motion.section>
  );
}
