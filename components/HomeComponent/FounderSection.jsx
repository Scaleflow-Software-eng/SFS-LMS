"use client";

import React from "react";
import { motion } from "framer-motion";

const LanguageLearningWebsite = () => {
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { staggerChildren: 0.2, delayChildren: 0.1 },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 40, scale: 0.9 },
    visible: {
      opacity: 1,
      y: 0,
      scale: 1,
      transition: { duration: 0.6, ease: "easeOut" },
    },
  };

  const courses = [
    {
      title: "SPANISH",
      subtitle: "Spanish Essentials",
      description: "Master essential Spanish vocabulary and conversation.",
      image:
        "https://images.unsplash.com/photo-1539037116277-4db20889f2d4?auto=format&fit=crop&w=1000&q=80",
    },
    {
      title: "FRENCH",
      subtitle: "French Essentials",
      description: "Master essential French vocabulary and conversation.",
      image:
        "https://plus.unsplash.com/premium_photo-1694475228850-27acdd4e925a?q=80&w=687&auto=format&fit=crop",
    },
    {
      title: "GERMAN ESSENTIALS",
      subtitle: "German Fundamentals",
      description: "Build a strong foundation in German language skills.",
      image:
        "https://images.unsplash.com/photo-1467269204594-9661b134dd2b?auto=format&fit=crop&w=1000&q=80",
      smallText: "Start your learning journey",
    },
  ];

  return (
    <div className="min-h-screen bg-white">
      <motion.section
        className="py-12 sm:py-16 bg-white"
        initial="hidden"
        whileInView="visible"
        viewport={{ once: false, amount: 0.2 }}
        variants={containerVariants}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Section Heading */}
          <motion.div className="mb-8 sm:mb-12" variants={itemVariants}>
            <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold text-gray-900 mb-6 sm:mb-8 text-center">
              Explore My Language Guru&apos;s Free Resources
            </h2>
          </motion.div>

          {/* Cards Grid */}
          <motion.div
            className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6 sm:gap-8"
            variants={containerVariants}
          >
            {courses.map((course, index) => (
              <motion.div
                key={index}
                className="relative"
                variants={itemVariants}
              >
                <motion.div
                  className="bg-cover bg-center bg-no-repeat rounded-xl h-48 sm:h-56 md:h-64 flex flex-col justify-center items-center relative overflow-hidden shadow-lg"
                  style={{ backgroundImage: `url(${course.image})` }}
                  whileHover={{ scale: 1.03, y: -5 }}
                  transition={{ duration: 0.3 }}
                >
                  {/* Overlay */}
                  <div className="absolute inset-0 bg-black/40 rounded-xl"></div>

                  <div className="relative z-10 text-center">
                    <h3 className="text-white text-xl font-bold drop-shadow-lg">
                      {course.title}
                    </h3>
                    {course.smallText && (
                      <p className="text-white text-xs mt-2 drop-shadow-md">
                        {course.smallText}
                      </p>
                    )}
                  </div>
                </motion.div>

                {/* Text Below Card */}
                <div className="mt-4 text-center">
                  <h4 className="text-gray-800 font-semibold mb-1">
                    {course.subtitle}
                  </h4>
                  <p className="text-gray-600 text-sm">{course.description}</p>
                </div>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </motion.section>
    </div>
  );
};

export default LanguageLearningWebsite;
