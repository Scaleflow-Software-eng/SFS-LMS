"use client";
import React, { useEffect, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { Users, Award, Brain, Laptop, Star } from "lucide-react";

// API details
const API_BASE_URL = process.env.NEXT_PUBLIC_BACKEND_URL;
const filterTag = "live";

type Course = {
  id: number | string;
  title: string;
  description: string;
  imageSrc?: string;
  icon?: string;
  students?: string;
  rating?: string;
  link?: string;
  gradient?: string;
  // All possible fields for completeness, in case API returns more
  features?: string[];
};

export default function LiveClassesLandingPage() {
  const [courses, setCourses] = useState<Course[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchCourses = async () => {
      setLoading(true);
      setError(null);
      try {
        const res = await fetch(`${API_BASE_URL}/courses?type=${filterTag}`);
        if (!res.ok) throw new Error("Failed to fetch courses.");
        const data = await res.json();
        setCourses(data.courses || []);
      } catch (err: any) {
        setError("Could not load courses.");
      } finally {
        setLoading(false);
      }
    };
    fetchCourses();
  }, []);

  // fallback in case API fails (example live classes)
  const fallbackCourses: Course[] = [
    {
      id: 1,
      title: "French A1-C1 Live Classes",
      description: "Small group interactive classes with French mentors. Includes AI + teacher feedback and tailored learning plan.",
      icon: "🇫🇷",
      students: "500+",
      rating: "4.95",
      link: "/courses/french-live",
      gradient: "from-pink-400 to-pink-700",
    },
    {
      id: 2,
      title: "German Live Mastery Batch",
      description: "Join German live cohorts and get real progress through teacher guidance, practice and certification.",
      icon: "🇩🇪",
      students: "300+",
      rating: "4.92",
      link: "/courses/german-live",
      gradient: "from-red-400 to-gray-500",
    },
    {
      id: 3,
      title: "IELTS Prep (Live & Guided)",
      description: "Live IELTS prep with expert trainers, live mocks, feedback, and group support.",
      icon: "🎯",
      students: "700+",
      rating: "4.98",
      link: "/courses/ielts-live",
      gradient: "from-violet-400 to-pink-400",
    },
  ];
  const displayCourses = courses.length > 0 ? courses : fallbackCourses;

  // Feature list for live classes
  const features = [
    { icon: <Users className="w-5 h-5 sm:w-6 sm:h-6 text-pink-500" />, text: "Live Classes", delay: 0.7 },
    { icon: <Brain className="w-5 h-5 sm:w-6 sm:h-6 text-pink-500" />, text: "AI + Teacher Feedback", delay: 0.8 },
    { icon: <Laptop className="w-5 h-5 sm:w-6 sm:h-6 text-pink-500" />, text: "Tailored Plans", delay: 0.9 },
    { icon: <Award className="w-5 h-5 sm:w-6 sm:h-6 text-pink-500" />, text: "Certification", delay: 1.0 },
  ];

  return (
    <div className="bg-white text-gray-900 w-full min-h-screen">
      {/* HERO SECTION: Live Classes */}
      <section className="w-full min-h-[60vh] flex items-center bg-gradient-to-br from-pink-50 via-pink-100 to-purple-50 pt-20 md:pt-24 pb-10">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 xl:px-10 2xl:px-12 w-full py-10">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            {/* Content */}
            <div className="space-y-6">
              <div className="inline-flex items-center gap-2 bg-pink-50 px-4 py-2 rounded-lg border border-pink-200">
                <Users className="w-5 h-5 text-pink-600" />
                <span className="text-gray-900 font-semibold text-sm">
                  Real Teacher + AI Guidance
                </span>
              </div>
              <h1 className="text-4xl md:text-5xl font-bold text-gray-900 leading-tight">
                Live Language Classes
                <span className="block text-pink-600 mt-2">with Mentors & Group Interaction</span>
              </h1>
              <p className="text-lg md:text-xl text-gray-600 leading-relaxed">
                Join expert-led live classes: interact, practice, and get feedback from teachers and AI.
                Small batches, guided curriculum, tailored plans, and official certification.
              </p>
              {/* Features */}
              <motion.div
                variants={{
                  visible: {
                    transition: { staggerChildren: 0.12 }
                  }
                }}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true }}
                className="grid grid-cols-2 gap-4 sm:gap-5 text-gray-700 max-w-sm mx-auto mb-6 sm:mb-8"
              >
                {features.map((feat, i) => (
                  <motion.div
                    key={i}
                    initial={{ opacity: 0, x: -20 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: feat.delay, duration: 0.5 }}
                    className="flex items-center gap-3 p-3 rounded-xl bg-gradient-to-br from-gray-50 to-white hover:shadow-md transition-all group"
                  >
                    <div className="flex-shrink-0 group-hover:scale-110 transition-transform">{feat.icon}</div>
                    <span className="font-semibold text-xs sm:text-sm md:text-base">{feat.text}</span>
                  </motion.div>
                ))}
              </motion.div>
              <div className="flex flex-col sm:flex-row gap-4 pt-2">
                <Link
                  href="#courses"
                  className="px-6 py-3 bg-gradient-to-r from-pink-600 to-pink-500 text-white text-sm font-semibold rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 flex items-center justify-center gap-2"
                >
                  View Upcoming Batches
                </Link>
                <Link
                  href="/"
                  className="px-6 py-3 border-2 border-gray-300 text-gray-700 text-sm font-semibold rounded-xl hover:border-pink-400 hover:text-pink-600 hover:bg-pink-50 transition-all duration-300 flex items-center justify-center"
                >
                  Back To Home
                </Link>
              </div>
            </div>
            {/* Video/visual */}
            <div className="flex items-center justify-center relative aspect-[4/3] sm:aspect-[16/10] lg:aspect-[4/3] bg-gradient-to-br from-pink-100 to-purple-100 border border-pink-200 rounded-3xl overflow-hidden">
              <video
                src="/assets/liveclasseswomen.mp4"
                autoPlay
                loop
                muted
                playsInline
                preload="metadata"
                className="absolute inset-0 w-full h-full object-cover"
                style={{
                  filter: "brightness(0.85) contrast(1.1) saturate(1.15)"
                }}
              />
              <div className="absolute inset-0 bg-gradient-to-t from-pink-600/40 via-transparent to-transparent"></div>
              <div className="absolute inset-0 bg-gradient-to-br from-pink-500/20 to-transparent"></div>
            </div>
          </div>
        </div>
      </section>

      {/* COURSES SECTION */}
      <section id="courses" className="max-w-7xl mx-auto pt-6 pb-20 px-3 sm:px-6 lg:px-8 xl:px-10 2xl:px-12 w-full">
        <h2 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-8 text-left">
          Upcoming Live Classes & Batches
        </h2>
        {error && (
          <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg flex items-center gap-3">
            <span className="text-red-700 text-sm">{error}</span>
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-7">
          {loading
            ? Array.from({ length: 6 }).map((_, i) => (
                <div
                  key={`skeleton-${i}`}
                  className="bg-white rounded-xl shadow-md border border-gray-100 overflow-hidden animate-pulse"
                >
                  <div className="h-32 bg-pink-100" />
                  <div className="p-4 space-y-2">
                    <div className="h-4 bg-gray-200 rounded w-2/3" />
                    <div className="h-3 bg-gray-100 rounded w-full" />
                    <div className="h-3 bg-gray-100 rounded w-1/2" />
                  </div>
                </div>
              ))
            : displayCourses.map((course, idx) => (
                <motion.div
                  key={course.id ?? idx}
                  className="bg-white rounded-2xl shadow-md border border-pink-100 overflow-hidden flex flex-col hover:shadow-pink-200 transition-all"
                  initial={{ opacity: 0, y: 20, scale: 0.96 }}
                  whileInView={{ opacity: 1, y: 0, scale: 1 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.5, ease: "easeOut" }}
                >
                  <div
                    className={`h-32 flex items-center justify-center text-5xl font-normal ${
                      course.gradient
                        ? `bg-gradient-to-br ${course.gradient} text-white`
                        : "bg-pink-100 text-pink-600"
                    }`}
                  >
                    {course.imageSrc ? (
                      <img
                        src={course.imageSrc}
                        alt={course.title}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <span>{course.icon || <Award className="w-10 h-10" />}</span>
                    )}
                  </div>
                  <div className="p-5 flex flex-col flex-1">
                    <h3 className="font-semibold text-gray-900 text-lg mb-1">{course.title}</h3>
                    <p className="text-gray-600 text-sm mb-3 flex-1">{course.description}</p>
                    <div className="flex items-center justify-between text-xs text-gray-500 mb-2">
                      {course.students && (
                        <span className="flex items-center gap-1">
                          <Users className="w-4 h-4" /> {course.students}
                        </span>
                      )}
                      {course.rating && (
                        <span className="flex items-center gap-1">
                          <Star className="w-4 h-4 text-yellow-500" /> {course.rating}
                        </span>
                      )}
                    </div>
                    {/* Enroll button sends only courseId as query param.
                        CourseEnrollment will fetch all info by id */}
                    <Link
                      href={{
                        pathname: "/course-enroll",
                        query: { courseId: course.id },
                      }}
                      className="mt-auto inline-block text-center px-4 py-2 bg-gradient-to-r from-pink-600 to-pink-500 text-white rounded-lg font-semibold text-sm hover:shadow-lg transition-all duration-300"
                      prefetch={false}
                    >
                      Enroll In Class
                    </Link>
                  </div>
                </motion.div>
              ))}
        </div>
      </section>
    </div>
  );
}
