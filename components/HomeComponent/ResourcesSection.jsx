import React from "react";
import { motion } from "framer-motion";

const ResourcesSection = () => {
  const resources = [
    {
      title: "Interactive Exercises",
      description: "Practice with gamified lessons",
      color: "bg-green-400",
      icon: "🎮",
    },
    {
      title: "Audio Lessons",
      description: "Perfect your pronunciation",
      color: "bg-blue-400",
      icon: "🎧",
    },
    {
      title: "Cultural Immersion",
      description: "Learn language through culture",
      color: "bg-purple-400",
      icon: "🌍",
    },
  ];

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.2,
        delayChildren: 0.1,
      },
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

  return (
    <motion.section
      className="py-8 sm:py-12 md:py-16 2xl:py-20 3xl:py-24 bg-white"
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, amount: 0.2 }}
      variants={containerVariants}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 xl:px-10 2xl:px-12 3xl:px-16">
        <motion.div className="text-center mb-8 sm:mb-10 md:mb-12 2xl:mb-16 3xl:mb-20" variants={itemVariants}>
          <h1 className="text-2xl sm:text-3xl md:text-4xl 2xl:text-5xl 3xl:text-6xl font-bold text-gray-900 mb-3 sm:mb-4">
            Explore My Language Guru&apos;s Free Resources
          </h1>
        </motion.div>

        <motion.div
          className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 sm:gap-6 md:gap-8 2xl:gap-10 3xl:gap-12"
          variants={containerVariants}
        >
          {resources.map((resource, index) => (
            <motion.div
              key={index}
              className="relative h-48 sm:h-56 md:h-64 2xl:h-80 3xl:h-96 rounded-xl overflow-hidden group cursor-pointer"
              variants={itemVariants}
              whileHover={{
                scale: 1.05,
                y: -10,
                boxShadow: "0 20px 40px rgba(0,0,0,0.15)",
              }}
              transition={{ duration: 0.3 }}
            >
              {/* Background Color */}
              <div
                className={`${resource.color} w-full h-full flex items-center justify-center`}
              >
                {/* Content */}
                <div className="text-center text-white p-4 sm:p-5 md:p-6 2xl:p-8 3xl:p-10">
                  <motion.div
                    className="text-3xl sm:text-4xl md:text-5xl 2xl:text-6xl 3xl:text-7xl mb-3 sm:mb-3.5 md:mb-4"
                    whileHover={{ scale: 1.2, rotate: 10 }}
                    transition={{ duration: 0.3 }}
                  >
                    {resource.icon}
                  </motion.div>
                  <h3 className="text-lg sm:text-xl md:text-2xl 2xl:text-3xl 3xl:text-4xl font-bold mb-1.5 sm:mb-2 group-hover:scale-105 transition-transform duration-300">
                    {resource.title}
                  </h3>
                  <p className="text-sm sm:text-base md:text-lg 2xl:text-xl 3xl:text-2xl opacity-90 group-hover:opacity-100 transition-opacity duration-300">
                    {resource.description}
                  </p>
                </div>
              </div>

              {/* Hover Shimmer Effect */}
              <motion.div
                className="absolute inset-0 bg-gradient-to-r from-transparent via-white to-transparent opacity-0 group-hover:opacity-20"
                initial={{ x: "-100%" }}
                whileHover={{ x: "100%" }}
                transition={{ duration: 0.6 }}
              />
            </motion.div>
          ))}
        </motion.div>
      </div>
    </motion.section>
  );
};

export default ResourcesSection;
