"use client";
import React, { useEffect, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { Award, BookOpen, Clock, Zap, Users, Star } from "lucide-react";

const API_BASE_URL = process.env.NEXT_PUBLIC_BACKEND_URL;

const filterTag = "selfpaced";

type Course = {
  id: number | string;
  title: string;
  description: string;
  imageSrc?: string;
  icon?: string;
  students?: string;
  rating?: string;
  link?: string; // made optional here for safer checking
  gradient?: string;
};

export default function SelfPacedLandingPage() {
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

  // fallback in case API fails (optional)
  const fallbackCourses: Course[] = [
    {
      id: 1,
      title: "French A1-C1 Self-Paced",
      description: "Master French through interactive recorded lessons, practice exercises and quizzes.",
      icon: "🇫🇷",
      students: "1.5K+",
      rating: "4.9",
      link: "/courses/french",
      gradient: "from-blue-400 to-blue-600",
    },
    {
      id: 2,
      title: "German Complete Self-Paced",
      description: "Achieve proficiency in German language at your own pace.",
      icon: "🇩🇪",
      students: "1K+",
      rating: "4.8",
      link: "/courses/german",
      gradient: "from-green-400 to-green-600",
    },
    {
      id: 3,
      title: "IELTS Self-Paced",
      description: "Crack IELTS with our expertly designed video library and real practice tests.",
      icon: "🎯",
      students: "2K+",
      rating: "4.7",
      link: "/courses/ilets",
      gradient: "from-indigo-400 to-blue-700",
    },
  ];

  const displayCourses = courses.length > 0 ? courses : fallbackCourses;

  return (
    <div className="bg-white text-gray-900 w-full min-h-screen">
      {/* HERO SECTION */}
      <section className="w-full min-h-[60vh] flex items-center bg-gradient-to-br from-blue-50 via-blue-100 to-purple-50 pt-20 md:pt-24 pb-10">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 xl:px-10 2xl:px-12 w-full py-10">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            {/* Content */}
            <div className="space-y-6">
              <div className="inline-flex items-center gap-2 bg-blue-50 px-4 py-2 rounded-lg border border-blue-200">
                <Zap className="w-5 h-5 text-blue-600" />
                <span className="text-gray-900 font-semibold text-sm">
                  Flexible Learning
                </span>
              </div>
              <h1 className="text-4xl md:text-5xl font-bold text-gray-900 leading-tight">
                Self-Paced Language Courses
                <span className="block text-blue-600 mt-2">Learn Anytime, Anywhere</span>
              </h1>
              <p className="text-lg md:text-xl text-gray-600 leading-relaxed">
                Get instant access to expertly crafted courses and study at your own convenience. Learn French, German, IELTS and more — guided by interactive lessons, quizzes and progress tracking.
              </p>
              <div className="grid grid-cols-2 gap-4 py-4 max-w-lg">
                {[
                  { icon: BookOpen, text: "Interactive Modules" },
                  { icon: Clock, text: "Lifetime Access" },
                  { icon: Users, text: "Community & Support" },
                  { icon: Award, text: "Official Certificates" },
                ].map((item, i) => (
                  <div key={i} className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center flex-shrink-0">
                      <item.icon className="w-5 h-5 text-blue-600" />
                    </div>
                    <span className="text-gray-700 font-medium">{item.text}</span>
                  </div>
                ))}
              </div>
              <div className="flex flex-col sm:flex-row gap-4 pt-4">
                <Link
                  href="#courses"
                  className="px-6 py-3 bg-gradient-to-r from-blue-600 to-purple-600 text-white text-sm font-semibold rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 flex items-center justify-center gap-2"
                >
                  Explore Courses
                </Link>
                <Link
                  href="/"
                  className="px-6 py-3 border-2 border-gray-300 text-gray-700 text-sm font-semibold rounded-xl hover:border-blue-500 hover:text-blue-600 hover:bg-blue-50 transition-all duration-300 flex items-center justify-center"
                >
                  Back To Home
                </Link>
              </div>
            </div>
            {/* Right Illustration */}
            <div className="flex items-center justify-center relative aspect-[4/3] sm:aspect-[16/10] lg:aspect-[4/3] bg-gradient-to-br from-blue-100 to-purple-100 border border-blue-200 rounded-3xl overflow-hidden">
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
            </div>
          </div>
        </div>
      </section>

      {/* COURSES SECTION */}
      <section id="courses" className="max-w-7xl mx-auto pt-6 pb-20 px-3 sm:px-6 lg:px-8 xl:px-10 2xl:px-12 w-full">
        <h2 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-8 text-left">Available Self-Paced Courses</h2>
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
                  <div className="h-32 bg-blue-100" />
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
                  className="bg-white rounded-2xl shadow-md border border-blue-100 overflow-hidden flex flex-col hover:shadow-blue-200 transition-all"
                  initial={{ opacity: 0, y: 20, scale: 0.96 }}
                  whileInView={{ opacity: 1, y: 0, scale: 1 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.5, ease: "easeOut" }}
                >
                  <div
                    className={`h-32 flex items-center justify-center text-5xl font-normal ${
                      course.gradient
                        ? `bg-gradient-to-br ${course.gradient} text-white`
                        : "bg-blue-100 text-blue-600"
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
                    {typeof course.link === "string" && course.link.trim() !== "" ? (
                      <Link
                        href={course.link}
                        className="mt-auto inline-block text-center px-4 py-2 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-lg font-semibold text-sm hover:shadow-lg transition-all duration-300"
                      >
                        View Course
                      </Link>
                    ) : (
                      <span className="mt-auto inline-block text-center px-4 py-2 bg-gray-300 text-gray-500 rounded-lg font-semibold text-sm cursor-not-allowed">
                        Course Unavailable
                      </span>
                    )}
                  </div>
                </motion.div>
              ))}
        </div>
      </section>
    </div>
  );
}
