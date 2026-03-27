"use client";
import React from "react";
import { motion } from "framer-motion";
const SplitAnimatedSection = ({
  leftContent,
  rightContent,
  className = "",
  containerClassName = "",
  leftOrder = 1,
  rightOrder = 2,
  reverseOnMobile = false,
}) => {
  const containerVariants = {
    hidden: {},
    visible: {
      transition: {
        staggerChildren: 0.3, // Delay between left and right animations
      },
    },
  };

  const leftVariants = {
    hidden: {
      opacity: 0,
      x: -80,
      scale: 0.95,
    },
    visible: {
      opacity: 1,
      x: 0,
      scale: 1,
      transition: {
        duration: 0.6, // Reduced for better performance
        ease: [0.25, 0.46, 0.45, 0.94],
      },
    },
  };

  const rightVariants = {
    hidden: {
      opacity: 0,
      x: 80,
      scale: 0.95,
    },
    visible: {
      opacity: 1,
      x: 0,
      scale: 1,
      transition: {
        duration: 0.6, // Reduced for better performance
        ease: [0.25, 0.46, 0.45, 0.94],
      },
    },
  };
  return (
   <motion.div
      className={`grid grid-cols-1 lg:grid-cols-2 gap-12 items-center ${containerClassName}`}
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, amount: 0.2, margin: "-100px" }}
      variants={containerVariants}
      style={{ willChange: "transform, opacity" }} // GPU acceleration hint
    >
      {/* Left Content */}
      <motion.div
        className={`${
          reverseOnMobile ? "order-2 lg:order-1" : `order-${leftOrder}`
        } ${className}`}
        variants={leftVariants}
        whileHover={{
          scale: 1.02,
          transition: { duration: 0.2 }, // Faster hover response
        }}
        style={{ willChange: "transform" }} // GPU acceleration for hover
      >
        {leftContent}
      </motion.div>
      {/* Right Content */}
      <motion.div
        className={`${
          reverseOnMobile ? "order-1 lg:order-2" : `order-${rightOrder}`
        } ${className}`}
        variants={rightVariants}
        whileHover={{
          scale: 1.02,
          transition: { duration: 0.2 }, // Faster hover response
        }}
        style={{ willChange: "transform" }} // GPU acceleration for hover
      >
        {rightContent}
      </motion.div>
    </motion.div>
  );
};

export default SplitAnimatedSection;
