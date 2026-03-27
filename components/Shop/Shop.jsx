"use client";

import React, { useState, useEffect, useCallback, useMemo } from "react";
import Image from "next/image";
import { motion } from "framer-motion";
import { useRouter } from "next/navigation";
import {
  ShoppingCart,
  ArrowUpDown,
  Search,
  Loader2,
  AlertCircle,
  Clock,
  Video,
  Layers,
  BookOpen,
  Users,
} from "lucide-react";

const API_BASE_URL = process.env.NEXT_PUBLIC_BACKEND_URL;

// Cache for geolocation to avoid repeated lookups
let cachedCountry = null;

// Helper function to get course type
const getCourseType = (course) => {
  if (!course) return "self-paced";

  const extractString = (value) => {
    if (!value) return null;
    if (Array.isArray(value)) {
      if (value.length === 0) return null;
      const first = value[0];
      return typeof first === "string" ? first : String(first);
    }
    if (typeof value === "string") return value;
    return String(value);
  };

  const courseType = extractString(course.course_type);
  if (courseType) {
    return courseType.toLowerCase() === "live" ? "live" : "self-paced";
  }

  const mode = extractString(course.mode);
  if (mode) {
    return mode.toLowerCase() === "live" ? "live" : "self-paced";
  }

  const type = extractString(course.type);
  if (type) {
    return type.toLowerCase() === "live" ? "live" : "self-paced";
  }

  return "self-paced";
};

// Map API course data
const mapCourseBasicData = (apiCourse) => {
  const category = apiCourse.language || apiCourse.category || "General";
  const level = apiCourse.level || apiCourse.difficulty_level || "All";
  const image =
    apiCourse.thumbnail_url ||
    apiCourse.image_url ||
    apiCourse.image ||
    "/assets/ourCourses.png";
  const description =
    apiCourse.description ||
    apiCourse.short_description ||
    "Learn with expert guidance and comprehensive materials.";

  const courseType = getCourseType(apiCourse);

  const durationValue = apiCourse.duration_value || 0;
  const durationInterval = apiCourse.duration_interval || "months";
  const duration =
    durationValue && durationInterval
      ? `${durationValue} ${durationInterval}`
      : null;
  const modulesCount = apiCourse.modules?.length || apiCourse.modules_count || 0;
  const lessonsCount =
    apiCourse.modules?.reduce((total, module) => {
      return total + (module.lessons?.length || 0);
    }, 0) || apiCourse.lessons_count || 0;

  return {
    id: apiCourse.id || apiCourse.course_id,
    title: apiCourse.title || apiCourse.name || "Untitled Course",
    category,
    level,
    price: null, // Will be loaded progressively
    priceLoading: true,
    image,
    description,
    courseType,
    duration,
    modulesCount,
    lessonsCount,
    originalData: apiCourse,
  };
};

// Optimized geolocation with caching
const getUserCountry = async () => {
  if (cachedCountry) return cachedCountry;

  // Try IP geolocation first (faster than browser geolocation)
  try {
    const resp = await fetch("https://ipapi.co/json", { 
      signal: AbortSignal.timeout(2000) // 2 second timeout
    });
    if (resp.ok) {
      const data = await resp.json();
      const country = data.country_name || data.country_code;
      if (country) {
        cachedCountry = country;
        return country;
      }
    }
  } catch (e) {
    console.warn("IP geolocation failed:", e);
  }

  // Fallback to browser geolocation
  if (typeof window !== "undefined" && navigator.geolocation) {
    try {
      const position = await new Promise((resolve, reject) => {
        navigator.geolocation.getCurrentPosition(resolve, reject, {
          timeout: 3000,
          maximumAge: 300000, // Cache for 5 minutes
        });
      });

      const lat = position.coords.latitude;
      const lon = position.coords.longitude;
      
      const resp = await fetch(
        `https://nominatim.openstreetmap.org/reverse?lat=${lat}&lon=${lon}&format=json`,
        { signal: AbortSignal.timeout(2000) }
      );
      const data = await resp.json();
      
      if (data?.address?.country) {
        cachedCountry = data.address.country;
        return cachedCountry;
      }
      if (data?.address?.country_code) {
        cachedCountry = data.address.country_code;
        return cachedCountry;
      }
    } catch (e) {
      console.warn("Browser geolocation failed:", e);
    }
  }

  return null;
};

// Fetch price with retry logic
const fetchCoursePrice = async (courseId, country, retries = 2) => {
  for (let attempt = 0; attempt <= retries; attempt++) {
    try {
      const url = `${API_BASE_URL}/courses/${courseId}/price?country=${encodeURIComponent(country)}`;
      const resp = await fetch(url, {
        method: "GET",
        headers: { "Content-Type": "application/json" },
        signal: AbortSignal.timeout(5000), // 5 second timeout
      });

      if (!resp.ok) {
        if (attempt === retries) throw new Error(`HTTP ${resp.status}`);
        continue;
      }

      const json = await resp.json();
      
      // Parse different response formats
      if (typeof json === "number") return json;
      if (typeof json.price === "number") return json.price;
      if (typeof json.amount === "number") return json.amount;
      if (typeof json.price_inr === "number") return json.price_inr;
      if (typeof json.data === "number") return json.data;
      if (json.data && typeof json.data.price === "number") return json.data.price;
      
      return 50000; // Default fallback
    } catch (e) {
      if (attempt === retries) {
        console.error(`Failed to fetch price for course ${courseId}:`, e);
        return 50000;
      }
      // Wait before retry
      await new Promise(resolve => setTimeout(resolve, 300 * (attempt + 1)));
    }
  }
  return 50000;
};

export default function ShopPage() {
  const router = useRouter();
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [sortKey, setSortKey] = useState("name");
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [selectedCourseType, setSelectedCourseType] = useState("All");
  const [userCountry, setUserCountry] = useState(null);
  const [missingCountryError, setMissingCountryError] = useState(false);

  // Load country once
  useEffect(() => {
    getUserCountry().then(country => {
      setUserCountry(country);
      if (!country) {
        setMissingCountryError(true);
      }
    });
  }, []);

  // Fetch courses
  useEffect(() => {
    const fetchCourses = async () => {
      setLoading(true);
      setError(null);

      try {
        const response = await fetch(`${API_BASE_URL}/courses`, {
          method: "GET",
          headers: { "Content-Type": "application/json" },
        });

        if (!response.ok) {
          if (response.status === 404) {
            setCourses([]);
            return;
          }
          throw new Error(`Failed to fetch courses: ${response.status}`);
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

        // Map courses without prices first (show immediately)
        const mappedCourses = coursesArray.map(mapCourseBasicData);
        setCourses(mappedCourses);
        
      } catch (err) {
        console.error("Error fetching courses:", err);
        setError(err.message || "Failed to load courses. Please try again later.");
        setCourses([]);
      } finally {
        setLoading(false);
      }
    };

    fetchCourses();
  }, []);

  // Load prices progressively after courses are displayed
  useEffect(() => {
    if (!userCountry || courses.length === 0 || missingCountryError) return;

    // Batch price fetching to avoid overwhelming the API
    const BATCH_SIZE = 5;
    let currentBatch = 0;

    const loadPricesInBatches = async () => {
      const coursesNeedingPrices = courses.filter(c => c.priceLoading);
      
      while (currentBatch * BATCH_SIZE < coursesNeedingPrices.length) {
        const batchStart = currentBatch * BATCH_SIZE;
        const batchEnd = Math.min(batchStart + BATCH_SIZE, coursesNeedingPrices.length);
        const batch = coursesNeedingPrices.slice(batchStart, batchEnd);

        // Fetch prices for this batch in parallel
        const pricePromises = batch.map(async (course) => {
          const price = await fetchCoursePrice(course.id, userCountry);
          return { id: course.id, price };
        });

        const results = await Promise.all(pricePromises);

        // Update courses with fetched prices
        setCourses(prevCourses => 
          prevCourses.map(course => {
            const result = results.find(r => r.id === course.id);
            if (result) {
              return { ...course, price: result.price, priceLoading: false };
            }
            return course;
          })
        );

        currentBatch++;
        
        // Small delay between batches to avoid rate limiting
        if (currentBatch * BATCH_SIZE < coursesNeedingPrices.length) {
          await new Promise(resolve => setTimeout(resolve, 300));
        }
      }
    };

    loadPricesInBatches();
  }, [courses.length, userCountry, missingCountryError]);

  // Memoize filtered and sorted courses
  const { filteredCourses, sortedCourses, categories } = useMemo(() => {
    const filtered = courses.filter(
      (course) =>
        (selectedCategory === "All" || course.category === selectedCategory) &&
        (selectedCourseType === "All" || course.courseType === selectedCourseType) &&
        course.title.toLowerCase().includes(search.toLowerCase())
    );

    const sorted = [...filtered].sort((a, b) => {
      if (sortKey === "price") {
        const priceA = a.price || 0;
        const priceB = b.price || 0;
        return priceA - priceB;
      }
      if (sortKey === "duration") {
        const aDuration = a.duration ? parseInt(a.duration) : 0;
        const bDuration = b.duration ? parseInt(b.duration) : 0;
        return bDuration - aDuration;
      }
      if (sortKey === "modules") return b.modulesCount - a.modulesCount;
      return a.title.localeCompare(b.title);
    });

    const cats = ["All", ...new Set(courses.map((c) => c.category))];

    return { filteredCourses: filtered, sortedCourses: sorted, categories: cats };
  }, [courses, selectedCategory, selectedCourseType, search, sortKey]);

  const handleBuyNow = useCallback((courseId) => {
    router.push(`/student/enrollnow?courseId=${courseId}`);
  }, [router]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-pink-50 relative overflow-hidden">
      {/* Hero Section */}
      <div className="relative h-72 sm:h-96 w-full">
        <div className="absolute inset-0 bg-gradient-to-r from-blue-100 to-pink-100 flex flex-col justify-center items-center text-center px-4">
          <motion.h1
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="text-4xl sm:text-5xl font-extrabold text-blue-700 drop-shadow-lg"
          >
            Explore Our Courses
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="mt-3 text-gray-700 max-w-2xl text-sm sm:text-lg"
          >
            Learn German, French, Japanese, IELTS & more with expert-led programs.
          </motion.p>
        </div>
      </div>

      {/* Loading State */}
      {loading && (
        <div className="max-w-6xl mx-auto px-4 py-16">
          <div className="flex flex-col items-center justify-center gap-4">
            <Loader2 className="w-12 h-12 text-blue-600 animate-spin" />
            <p className="text-gray-600">Loading courses...</p>
          </div>
        </div>
      )}

      {/* Error: Missing country */}
      {missingCountryError && !loading && (
        <div className="max-w-6xl mx-auto px-4 py-8">
          <div className="bg-yellow-50 border border-yellow-200 rounded-xl p-6 flex items-start gap-4">
            <AlertCircle className="w-6 h-6 text-yellow-600 flex-shrink-0 mt-0.5" />
            <div>
              <h3 className="text-yellow-800 font-semibold mb-1">Location Required for Pricing</h3>
              <p className="text-yellow-700 text-sm">
                We couldn't determine your location. Please enable location permissions or refresh the page. 
                Courses are displayed but prices may not be accurate.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Other Error State */}
      {error && !loading && (
        <div className="max-w-6xl mx-auto px-4 py-16">
          <div className="bg-red-50 border border-red-200 rounded-xl p-6 flex items-start gap-4">
            <AlertCircle className="w-6 h-6 text-red-600 flex-shrink-0 mt-0.5" />
            <div>
              <h3 className="text-red-800 font-semibold mb-1">Error Loading Courses</h3>
              <p className="text-red-600 text-sm">{error}</p>
            </div>
          </div>
        </div>
      )}

      {/* Search & Filters */}
      {!loading && !error && (
        <div className="max-w-6xl mx-auto px-4 flex flex-wrap justify-between items-center py-8 gap-4 relative z-10">
          <div className="flex items-center gap-2 border rounded-full px-4 py-2 bg-white/70 backdrop-blur-sm shadow-md w-full sm:w-1/2">
            <Search className="w-5 h-5 text-gray-500" />
            <input
              type="text"
              placeholder="Search courses..."
              className="flex-1 outline-none text-sm bg-transparent placeholder-gray-500"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <div className="flex flex-wrap gap-2">
            <select
              value={selectedCourseType}
              onChange={(e) => setSelectedCourseType(e.target.value)}
              className="px-4 py-2 rounded-full text-sm font-medium transition-shadow shadow-sm bg-white/70 backdrop-blur-sm border focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="All">All Types</option>
              <option value="live">Live</option>
              <option value="self-paced">Self-Paced</option>
            </select>

            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="px-5 py-2 rounded-full text-sm font-medium transition-shadow shadow-sm bg-white/70 backdrop-blur-sm border focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              {categories.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-center gap-2 mt-2 sm:mt-0">
            <ArrowUpDown className="w-5 h-5 text-gray-600" />
            <select
              className="border rounded-xl px-3 py-1 text-sm bg-white/70 backdrop-blur-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              value={sortKey}
              onChange={(e) => setSortKey(e.target.value)}
            >
              <option value="name">Sort by Name</option>
              <option value="price">Sort by Price</option>
              <option value="duration">Sort by Duration</option>
              <option value="modules">Sort by Modules</option>
            </select>
          </div>
        </div>
      )}

      {/* Course Grid */}
      {!loading && !error && (
        <>
          {sortedCourses.length === 0 ? (
            <div className="max-w-6xl mx-auto px-4 py-16">
              <div className="text-center">
                <div className="w-24 h-24 mx-auto bg-gray-100 rounded-full flex items-center justify-center mb-4">
                  <Search className="w-12 h-12 text-gray-400" />
                </div>
                <h3 className="text-xl font-semibold text-gray-800 mb-2">
                  No courses found
                </h3>
                <p className="text-gray-600">
                  {search || selectedCategory !== "All"
                    ? "Try adjusting your search or filters"
                    : "No courses available at the moment. Please check back later."}
                </p>
              </div>
            </div>
          ) : (
            <div className="max-w-6xl mx-auto px-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8 pb-16 relative z-10">
              {sortedCourses.map((course, index) => (
                <motion.div
                  key={course.id}
                  initial={{ opacity: 0, y: 30 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: Math.min(index * 0.03, 0.5) }}
                  className="relative bg-white/80 backdrop-blur-md rounded-3xl shadow-md hover:shadow-2xl transition transform hover:-translate-y-2 p-4 flex flex-col group overflow-hidden"
                >
                  {/* Course Type Badge */}
                  <div className="absolute top-4 right-4 z-10">
                    {course.courseType === "live" ? (
                      <div className="bg-blue-600 text-white text-xs px-3 py-1 rounded-full font-semibold flex items-center gap-1">
                        <Video className="w-3 h-3" /> Live
                      </div>
                    ) : (
                      <div className="bg-purple-600 text-white text-xs px-3 py-1 rounded-full font-semibold flex items-center gap-1">
                        <Layers className="w-3 h-3" /> Self-Paced
                      </div>
                    )}
                  </div>

                  {/* Level Badge */}
                  {course.level && course.level !== "All" && (
                    <div className="absolute top-4 left-4 bg-blue-600 text-white text-xs px-3 py-1 rounded-full font-semibold z-10">
                      {course.level}
                    </div>
                  )}

                  <div className="overflow-hidden rounded-xl bg-gray-200">
                    <Image
                      src={course.image}
                      alt={course.title}
                      width={400}
                      height={250}
                      className="object-cover w-full h-48 group-hover:scale-105 transition-transform duration-300"
                      onError={(e) => {
                        e.target.src = "/assets/ourCourses.png";
                      }}
                    />
                  </div>

                  <h2 className="text-lg font-bold mt-3 text-gray-800 group-hover:text-blue-600 transition-colors">
                    {course.title}
                  </h2>
                  <p className="text-gray-600 text-sm mt-1 flex-grow line-clamp-3 mb-3">
                    {course.description}
                  </p>

                  {/* Course Details */}
                  <div className="flex flex-wrap gap-3 mb-3 text-xs text-gray-600">
                    {course.duration && (
                      <div className="flex items-center gap-1">
                        <Clock className="w-4 h-4" />
                        <span>{course.duration}</span>
                      </div>
                    )}
                    {course.modulesCount > 0 && (
                      <div className="flex items-center gap-1">
                        <BookOpen className="w-4 h-4" />
                        <span>
                          {course.modulesCount} {course.modulesCount === 1 ? "Module" : "Modules"}
                        </span>
                      </div>
                    )}
                    {course.lessonsCount > 0 && (
                      <div className="flex items-center gap-1">
                        <Users className="w-4 h-4" />
                        <span>
                          {course.lessonsCount} {course.lessonsCount === 1 ? "Lesson" : "Lessons"}
                        </span>
                      </div>
                    )}
                  </div>

                  <div className="flex items-center justify-between mt-auto pt-3 border-t border-gray-200">
                    {/* <div className="flex flex-col">
                      <span className="text-xs text-gray-500">Price</span>
                      {course.priceLoading ? (
                        <div className="flex items-center gap-2">
                          <Loader2 className="w-4 h-4 text-blue-600 animate-spin" />
                          <span className="text-sm text-gray-500">Loading...</span>
                        </div>
                      ) : (
                        <span className="text-xl font-bold text-blue-600">
                          {course.price > 0 ? `₹${course.price.toLocaleString()}` : "Free"}
                        </span>
                      )}
                    </div> */}
                    <button
                      onClick={() => handleBuyNow(course.id)}
                      className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-xl hover:bg-blue-700 transition shadow-md hover:shadow-lg"
                    >
                      <ShoppingCart size={18} /> Buy Now
                    </button>
                  </div>
                </motion.div>
              ))}
            </div>
          )}
        </>
      )}
      
      {/* Decorative elements */}
      <div className="absolute top-10 left-10 w-32 h-32 bg-blue-200 rounded-full opacity-20 animate-pulse"></div>
      <div className="absolute bottom-20 right-10 w-24 h-24 bg-pink-200 rounded-full opacity-20 animate-pulse"></div>
    </div>
  );
}