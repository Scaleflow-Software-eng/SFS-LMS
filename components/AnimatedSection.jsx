"use client";
import React from "react";
import { motion } from "framer-motion";

const AnimatedSection = ({
  children,
  className = "",
  delay = 0,
  direction = "up",
  layout = "single",
  ...props
}) => {
  // Animation variants for different directions
  const variants = {
    up: {
      hidden: { opacity: 0, y: 60 },
      visible: { opacity: 1, y: 0 },
    },
    down: {
      hidden: { opacity: 0, y: -60 },
      visible: { opacity: 1, y: 0 },
    },
    left: {
      hidden: { opacity: 0, x: -60 },
      visible: { opacity: 1, x: 0 },
    },
    right: {
      hidden: { opacity: 0, x: 60 },
      visible: { opacity: 1, x: 0 },
    },
    scale: {
      hidden: { opacity: 0, scale: 0.8 },
      visible: { opacity: 1, scale: 1 },
    },
    fade: {
      hidden: { opacity: 0 },
      visible: { opacity: 1 },
    },
  };

  // For split layouts (left-right), we'll handle them in the parent components
  // This component handles single element animations
  return (
    <motion.div
      className={className}
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, amount: 0.3, margin: "-100px" }}
      transition={{
        duration: 0.6, // Reduced from 0.8 for snappier feel
        delay: delay,
        ease: [0.25, 0.46, 0.45, 0.94], // Custom easing for smooth motion
      }}
      variants={variants[direction]}
      style={{ willChange: "transform, opacity" }} // GPU acceleration hint
      {...props}
    >
      {children}
    </motion.div>
  );
};

export default AnimatedSection;
