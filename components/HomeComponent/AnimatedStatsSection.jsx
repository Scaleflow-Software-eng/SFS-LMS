"use client";

import { useEffect, useState } from "react";
import { useInView } from "react-intersection-observer";
import { motion, useAnimation } from "framer-motion";
import { Users, BookOpen, GraduationCap, Globe, Trophy } from "lucide-react";

const stats = [
  { label: "Students", value: 5000, suffix: "+", icon: Users },
  { label: "Courses", value: 12, suffix: "+", icon: BookOpen },
  { label: "C2 Certified Tutors", value: 80, suffix: "+", icon: GraduationCap },
  { label: "Countries", value: 25, suffix: "+", icon: Globe },
  { label: "Success Rate", value: 98, suffix: "%", icon: Trophy },
];

const AnimatedStat = ({ stat, index, controls, inView }) => {
  const [count, setCount] = useState(0);

  useEffect(() => {
    if (inView) {
      let start = 0;
      const end = stat.value;
      const duration = 1500; // 1.5s animation
      const stepTime = Math.max(Math.floor(duration / end), 20);

      const timer = setInterval(() => {
        start += Math.ceil(end / (duration / stepTime));
        if (start >= end) {
          start = end;
          clearInterval(timer);
        }
        setCount(start);
      }, stepTime);

      return () => clearInterval(timer);
    } else {
      setCount(0); // Reset when scrolled out
    }
  }, [inView, stat.value]);

  const Icon = stat.icon;

  return (
    <motion.div
      custom={index}
      initial={{ opacity: 0, y: 30 }}
      animate={controls}
      whileHover={{ scale: 1.05 }}
      className="p-4 sm:p-5 md:p-6 2xl:p-8 3xl:p-10 rounded-xl sm:rounded-2xl bg-white/40 backdrop-blur-lg shadow-md border border-white/30 text-center transition-transform duration-300 flex flex-col items-center"
    >
      <Icon className="w-8 h-8 sm:w-9 sm:h-9 md:w-10 md:h-10 2xl:w-12 2xl:h-12 3xl:w-14 3xl:h-14 text-blue-600 mb-2 sm:mb-2.5 md:mb-3 2xl:mb-4" />
      <h3 className="text-2xl sm:text-2xl md:text-3xl 2xl:text-4xl 3xl:text-5xl font-extrabold text-gray-800 mb-1 sm:mb-1.5">
        {count}
        {stat.suffix}
      </h3>
      <p className="text-sm sm:text-base md:text-base 2xl:text-lg 3xl:text-xl text-gray-600">{stat.label}</p>
    </motion.div>
  );
};

export default function StatsSection() {
  const controls = useAnimation();
  const { ref, inView } = useInView({
    threshold: 0.3,
    triggerOnce: false, // ✅ animate every time it scrolls into view
  });

  useEffect(() => {
    if (inView) {
      controls.start((i) => ({
        opacity: 1,
        y: 0,
        transition: { delay: i * 0.15, duration: 0.6, ease: "easeOut" },
      }));
    } else {
      controls.start({ opacity: 0, y: 30 });
    }
  }, [inView, controls]);

  return (
    <section
      ref={ref}
      className="bg-gradient-to-r from-blue-100 via-blue-200 to-purple-200 py-8 sm:py-12 md:py-16 2xl:py-20 3xl:py-24 transition-all duration-700"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 xl:px-10 2xl:px-12 3xl:px-16">
        {/* Section Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={inView ? { opacity: 1, y: 0 } : { opacity: 0, y: -20 }}
          transition={{ duration: 0.5 }}
          className="text-center mb-8 sm:mb-10 md:mb-12 2xl:mb-16 3xl:mb-20"
        >
          <h2 className="text-2xl sm:text-3xl md:text-4xl 2xl:text-5xl 3xl:text-6xl font-bold text-gray-800 mb-2 sm:mb-3 2xl:mb-4">
            My Language Guru&apos;s Impact
          </h2>
          <p className="text-sm sm:text-base md:text-lg 2xl:text-xl 3xl:text-2xl text-gray-600 px-2 sm:px-0">
            Transforming lives through language education with My Language Guru worldwide
          </p>
        </motion.div>

        {/* Stats Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-3 sm:gap-4 md:gap-5 lg:gap-6 2xl:gap-8 3xl:gap-10">
          {stats.map((stat, index) => (
            <AnimatedStat
              key={index}
              stat={stat}
              index={index}
              controls={controls}
              inView={inView}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
