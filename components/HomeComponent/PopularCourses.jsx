"use client";
import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Link from "next/link";
import { Sparkles, Star, ArrowRight, TrendingUp, Award, Loader2, AlertCircle, X } from "lucide-react";
import FreeTrialForm from "../PopUpForm/Free_Trial_Form";
import { Dialog, DialogContent } from "@/components/ui/dialog";

const API_BASE_URL = process.env.NEXT_PUBLIC_BACKEND_URL;

// Fallback courses data
const fallbackCourses = [
  {
    id: 1,
    title: "French",
    description: "Master the language of love and culture",
    imageSrc: "/assets/frenchbg.webp",
    icon: "🇫🇷",
    students: "12K+",
    rating: "4.9",
    link: "/courses/french",
    gradient: "from-pink-500 to-rose-500"
  },
  {
    id: 2,
    title: "IELTS Prep",
    description: "Achieve your target band score",
    imageSrc: "/assets/english.jpg",
    icon: "🎯",
    students: "8K+",
    rating: "4.8",
    link: "/courses/ilets",
    gradient: "from-blue-500 to-indigo-500"
  },
  {
    id: 3,
    title: "German",
    description: "Unlock career opportunities",
    imageSrc: "/assets/germany.jpeg",
    icon: "🇩🇪",
    students: "6K+",
    rating: "4.7",
    link: "/courses/german",
    gradient: "from-green-500 to-emerald-500"
  },
  {
    id: 4,
    title: "Spanish",
    description: "Connect with 500M+ speakers",
    imageSrc: "/assets/spain.avif",
    icon: "🇪🇸",
    students: "10K+",
    rating: "4.9",
    link: "/courses/spanish",
    gradient: "from-orange-500 to-red-500"
  },
  {
    id: 5,
    title: "Japanese",
    description: "Discover the beauty of Japanese culture",
    imageSrc: "/assets/japan.jpg",
    icon: "🇯🇵",
    students: "4K+",
    rating: "4.6",
    link: "/courses/japanese",
    gradient: "from-indigo-500 to-purple-500"
  },
  {
    id: 6,
    title: "Mandarin",
    description: "Speak the world's most spoken language",
    imageSrc: "/assets/china.jpg",
    icon: "🇨🇳",
    students: "4K+",
    rating: "4.6",
    link: "/courses/mandarin",
    gradient: "from-red-500 to-yellow-500"
  }
];

// Helper function to get language icon from title
const getLanguageIcon = (title) => {
  const iconMap = {
    "French": "🇫🇷",
    "IELTS Prep": "🎯",
    "German": "🇩🇪",
    "Spanish": "🇪🇸",
    "Japanese": "🇯🇵",
    "Mandarin": "🇨🇳",
  };
  return iconMap[title] || "📚";
};

// Helper function to get gradient from title
const getGradient = (title) => {
  const gradientMap = {
    "French": "from-pink-500 to-rose-500",
    "IELTS Prep": "from-blue-500 to-indigo-500",
    "German": "from-green-500 to-emerald-500",
    "Spanish": "from-orange-500 to-red-500",
    "Japanese": "from-indigo-500 to-purple-500",
    "Mandarin": "from-red-500 to-yellow-500",
  };
  return gradientMap[title] || "from-blue-500 to-purple-500";
};

const PopularCourses = () => {
  const [showPopup, setShowPopup] = useState(false);
  const [courses, setCourses] = useState(fallbackCourses);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const features = [
    { icon: Award, text: "Expert-Led Sessions", desc: "Learn from native speakers" },
    { icon: TrendingUp, text: "Flexible Learning", desc: "Study at your own pace" }
  ];

  // Fetch courses from API
  useEffect(() => {
    const fetchCourses = async () => {
      try {
        setLoading(true);
        setError(null);

        // const response = await fetch(`${API_BASE_URL}/courses?limit=6&popular=true`, {
        //   method: "GET",
        //   headers: {
        //     "Content-Type": "application/json",
        //   },
        // });

        if (!response.ok) {
          // Use fallback courses if API fails
          setCourses(fallbackCourses);
          return;
        }

        const data = await response.json();
        
        // Handle different response formats
        let coursesArray = [];
        if (Array.isArray(data)) {
          coursesArray = data;
        } else if (data.courses && Array.isArray(data.courses)) {
          coursesArray = data.courses;
        } else if (data.data && Array.isArray(data.data)) {
          coursesArray = data.data;
        }

        // Map API data to component format
        if (coursesArray.length > 0) {
          const mappedCourses = coursesArray.slice(0, 6).map((course, index) => ({
            id: course.id || course._id || index + 1,
            title: course.title || course.name || "Course",
            description: course.description || "Learn a new language",
            imageSrc: course.thumbnail_url || course.image || course.imageSrc || fallbackCourses[index]?.imageSrc || "",
            icon: getLanguageIcon(course.title || course.name),
            students: course.enrolled_count ? `${Math.round(course.enrolled_count / 1000)}K+` : "1K+",
            rating: course.rating ? course.rating.toFixed(1) : "4.5",
            link: `/courses/${course.id || course._id || course.slug || course.title?.toLowerCase().replace(/\s+/g, '-')}`,
            gradient: getGradient(course.title || course.name),
          }));
          setCourses(mappedCourses);
        } else {
          // Use fallback if no courses returned
          setCourses(fallbackCourses);
        }
      } catch (err) {
        console.error("Error fetching courses:", err);
        setError("Failed to load courses");
        // Use fallback courses on error
        setCourses(fallbackCourses);
      } finally {
        setLoading(false);
      }
    };

    fetchCourses();
  }, []);

  return (
    <section className="relative bg-gradient-to-b from-blue-50 via-purple-50/30 to-white py-12 sm:py-16 lg:py-20 px-4 overflow-hidden">
      {/* Animated Background Elements */}
      <motion.div 
        className="absolute top-0 right-0 w-64 h-64 bg-blue-200 rounded-full blur-3xl opacity-20"
        animate={{
          scale: [1, 1.2, 1],
          opacity: [0.2, 0.3, 0.2]
        }}
        transition={{ duration: 8, repeat: Infinity }}
      />
      <motion.div 
        className="absolute bottom-0 left-0 w-48 h-48 bg-purple-200 rounded-full blur-3xl opacity-20"
        animate={{
          scale: [1.2, 1, 1.2],
          opacity: [0.3, 0.2, 0.3]
        }}
        transition={{ duration: 8, repeat: Infinity, delay: 2 }}
      />

      {/* Floating Icons */}
      <motion.div
        className="absolute top-20 left-10 text-4xl opacity-10"
        animate={{
          y: [0, -20, 0],
          rotate: [0, 10, 0]
        }}
        transition={{ duration: 5, repeat: Infinity }}
      >
        📚
      </motion.div>
      <motion.div
        className="absolute bottom-20 right-20 text-4xl opacity-10"
        animate={{
          y: [0, 20, 0],
          rotate: [0, -10, 0]
        }}
        transition={{ duration: 6, repeat: Infinity, delay: 1 }}
      >
        🌍
      </motion.div>

      <div className="max-w-7xl mx-auto">
        {/* Error Message */}
        {/* {error && !loading && (
          <div className="mb-6 p-4 bg-yellow-50 border border-yellow-200 rounded-lg flex items-center gap-3">
            <AlertCircle className="w-5 h-5 text-yellow-600 flex-shrink-0" />
            <p className="text-sm text-yellow-800">{error}</p>
          </div>
        )} */}

        {/* Main Grid: Left Content + Right Courses */}
        <div className="grid lg:grid-cols-[1fr_2fr] gap-8 lg:gap-12 items-start">
          {/* Left Section - Content & CTA */}
          <motion.div
            className="space-y-6"
            initial={{ opacity: 0, x: -50 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: 0.8, ease: "easeOut" }}
          >
            <div className="space-y-4">
              <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                transition={{ delay: 0.2 }}
                className="inline-flex items-center gap-2 bg-gradient-to-r from-blue-100 to-purple-100 px-4 py-2 rounded-full"
              >
                <Sparkles className="w-4 h-4 text-blue-600" />
                <span className="text-sm font-semibold text-blue-700">Most Popular</span>
              </motion.div>

              <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-gray-900 leading-tight">
                Popular <span className="bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">Courses</span>
              </h2>
              
              <p className="text-gray-600 text-base sm:text-lg leading-relaxed">
                Join 5000+ learners worldwide. <span className="font-semibold text-gray-800">My Language Guru</span> offers globally recognized language programs for exams, travel, or professional growth.
              </p>
            </div>

            {/* Features */}
            <div className="space-y-4 pt-2">
              {features.map((feature, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, x: -30 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: 0.4 + i * 0.1 }}
                  className="flex items-start gap-3"
                >
                  <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-100 to-purple-100 flex items-center justify-center flex-shrink-0">
                    <feature.icon className="w-5 h-5 text-blue-600" />
                  </div>
                  <div>
                    <h4 className="font-semibold text-gray-900 text-sm mb-1">{feature.text}</h4>
                    <p className="text-gray-600 text-xs">{feature.desc}</p>
                  </div>
                </motion.div>
              ))}
            </div>

            {/* CTA Buttons */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.6 }}
              className="flex flex-col sm:flex-row gap-3 pt-4"
            >
              <motion.button
                onClick={() => setShowPopup(true)}
                className="px-6 py-3 bg-gradient-to-r from-blue-600 to-purple-600 text-white text-sm font-semibold rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 flex items-center justify-center gap-2"
                whileHover={{ scale: 1.05, y: -2 }}
                whileTap={{ scale: 0.98 }}
              >
                Start Free Trial
                <ArrowRight className="w-4 h-4" />
              </motion.button>
              
              <Link
                href="/shop"
                className="px-6 py-3 border-2 border-gray-300 text-gray-700 text-sm font-semibold rounded-xl hover:border-blue-500 hover:text-blue-600 hover:bg-blue-50 transition-all duration-300 flex items-center justify-center"
              >
                View All Courses
              </Link>
            </motion.div>
          </motion.div>

          {/* Right Section - Courses Grid (2 cols on mobile, 3 cols on desktop) */}
          <motion.div
            className="grid grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4"
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.2 }}
            variants={{
              hidden: {},
              visible: {
                transition: { staggerChildren: 0.1 },
              },
            }}
          >
            {loading ? (
              // Loading skeleton
              Array.from({ length: 6 }).map((_, index) => (
                <div
                  key={`skeleton-${index}`}
                  className="bg-white rounded-xl sm:rounded-2xl shadow-md border border-gray-100 overflow-hidden h-full animate-pulse"
                >
                  <div className="h-24 sm:h-32 bg-gray-200" />
                  <div className="p-3 sm:p-4 space-y-2">
                    <div className="h-4 bg-gray-200 rounded w-3/4" />
                    <div className="h-3 bg-gray-200 rounded w-full" />
                    <div className="h-3 bg-gray-200 rounded w-2/3" />
                  </div>
                </div>
              ))
            ) : courses.length > 0 ? (
              courses.map((course, index) => (
                <motion.div
                  key={course.id}
                  variants={{
                    hidden: { opacity: 0, y: 30, scale: 0.95 },
                    visible: { 
                      opacity: 1, 
                      y: 0, 
                      scale: 1,
                      transition: { 
                        duration: 0.5,
                        ease: "easeOut"
                      } 
                    },
                  }}
                  whileHover={{ y: -8, scale: 1.03 }}
                  transition={{ duration: 0.3 }}
                >
                  <Link
                    href={course.link}
                    className="group cursor-pointer block h-full"
                  >
                    <div className="bg-white rounded-xl sm:rounded-2xl shadow-md hover:shadow-2xl border border-gray-100 overflow-hidden transition-all duration-300 h-full">
                      {/* Image Header */}
                      <div className="relative h-24 sm:h-32 overflow-hidden">
                        <div className={`absolute inset-0 bg-gradient-to-r ${course.gradient} z-0`} />
                        {course.imageSrc && (
                          <img
                            src={course.imageSrc}
                            alt={`${course.title} course`}
                            className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500 relative z-10"
                            onError={(e) => {
                              e.target.style.display = 'none';
                            }}
                          />
                        )}
                        <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-black/10 z-20" />
                        
                        {/* Icon Badge */}
                        <motion.div 
                          className="absolute top-2 right-2 w-8 h-8 sm:w-10 sm:h-10 rounded-full bg-white/90 backdrop-blur-sm flex items-center justify-center text-lg sm:text-xl shadow-lg z-10"
                          whileHover={{ rotate: 360, scale: 1.1 }}
                          transition={{ duration: 0.5 }}
                        >
                          {course.icon}
                        </motion.div>

                        {/* Rating Badge */}
                        <div className="absolute bottom-2 left-2 text-white text-[10px] sm:text-xs font-medium flex items-center gap-1.5 drop-shadow-lg z-10">
                          <Star className="w-3 h-3 fill-yellow-400 text-yellow-400" />
                          <span>{course.rating}</span>
                          <span className="opacity-75">· {course.students}</span>
                        </div>
                      </div>

                      {/* Card Content */}
                      <div className="p-3 sm:p-4">
                        <h3 className="text-sm sm:text-base font-bold text-gray-900 mb-1 sm:mb-1.5 group-hover:text-blue-600 transition-colors line-clamp-1">
                          {course.title}
                        </h3>
                        <p className="text-[10px] sm:text-xs text-gray-600 mb-2 sm:mb-3 line-clamp-2">
                          {course.description}
                        </p>

                        {/* Footer */}
                        <div className="flex items-center justify-between text-[10px] sm:text-xs">
                          <span className="text-blue-600 font-semibold flex items-center gap-1 group-hover:gap-2 transition-all">
                            Learn More 
                            <ArrowRight className="w-3 h-3 sm:w-4 sm:h-4 group-hover:translate-x-1 transition-transform" />
                          </span>
                          <div className="flex items-center gap-1">
                            <div className="w-1.5 h-1.5 bg-green-500 rounded-full animate-pulse"></div>
                            <span className="text-gray-500">Live</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </Link>
                </motion.div>
              ))
            ) : (
              // Empty state
              <div className="col-span-full text-center py-12">
                <AlertCircle className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                <p className="text-gray-600">No courses available at the moment</p>
              </div>
            )}
          </motion.div>
        </div>
      </div>
      {/* Free Trial Popup Modal */}
      <AnimatePresence>
        {showPopup && (
          <Dialog open={showPopup} onOpenChange={setShowPopup}>
            <DialogContent className="max-w-md p-0 overflow-hidden">
              <div className="relative">
                <button
                  onClick={() => setShowPopup(false)}
                  className="absolute top-4 right-4 z-10 rounded-full p-2 hover:bg-gray-100 transition-colors"
                  aria-label="Close dialog"
                >
                  <X className="w-5 h-5 text-gray-500" />
                </button>
                <FreeTrialForm />
              </div>
            </DialogContent>
          </Dialog>
        )}
      </AnimatePresence>
    </section>
  );
};

export default PopularCourses;