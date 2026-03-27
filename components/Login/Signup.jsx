"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { Mail, Lock, User, Phone, Globe, MapPin, UserPlus, Chrome, Loader2, CheckCircle, Star, Zap, Award, Users, BookOpen, Trophy, Brain, Languages } from "lucide-react";

const carouselItems = [
  {
    icon: Languages,
    title: "Learn 12+ Languages",
    description: "Master French, German, Spanish, Japanese, English, and more with native instructors and comprehensive courses from A1 to C2 levels.",
    gradient: "from-blue-500 to-indigo-600",
    features: ["Native Teachers", "CEFR Aligned", "200+ Video Lessons"]
  },
  {
    icon: Award,
    title: "Exam Preparation Excellence",
    description: "Achieve success in DELF/DALF, TEF/TCF, TestDaF, Goethe, IELTS, and more. 98% pass rate with expert coaching and mock tests.",
    gradient: "from-purple-500 to-pink-600",
    features: ["98% Pass Rate", "Expert Coaching", "Mock Tests"]
  },
  {
    icon: Users,
    title: "Live Interactive Classes",
    description: "Join small group classes with 4-6 students for personalized attention. Real-time practice with peers and expert feedback.",
    gradient: "from-emerald-500 to-teal-600",
    features: ["Small Groups", "Real-time Practice", "Expert Feedback"]
  },
  {
    icon: Brain,
    title: "AI-Powered Learning",
    description: "Personalized curriculum, AI assessments, and 24/7 chat support. Track your progress with detailed insights and analytics.",
    gradient: "from-orange-500 to-red-600",
    features: ["AI Assessments", "Progress Tracking", "24/7 Support"]
  },
];

export default function SignupPage() {
  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
    phone: "",
    city: "",
    password: "",
    confirmPassword: "",
    country: "India",
    languagesInterested: [],
    learningGoals: [],
  });
  const [error, setError] = useState("");
  const [currentSlide, setCurrentSlide] = useState(0);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [registrationSuccess, setRegistrationSuccess] = useState(false);
  const router = useRouter();

  // Available options for multi-select
  const availableLanguages = [
    "English", "Spanish", "French", "German", "Italian", "Portuguese",
    "Chinese", "Japanese", "Korean", "Hindi", "Arabic", "Russian"
  ];

  const availableLearningGoals = [
    "Improve speaking", "Prepare for exams", "Business communication",
    "Travel purposes", "Cultural understanding", "Career advancement",
    "Academic studies", "Personal enrichment"
  ];

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % carouselItems.length);
    }, 4500);
    return () => clearInterval(interval);
  }, []);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSignup = async (e) => {
    e.preventDefault();
    setError("");
    setIsSubmitting(true);
    setRegistrationSuccess(false);

    // Validate required fields
    if (!formData.fullName || !formData.fullName.trim()) {
      setError("Full name is required");
      setIsSubmitting(false);
      return;
    }

    if (!formData.email || !formData.email.trim()) {
      setError("Email address is required");
      setIsSubmitting(false);
      return;
    }

    if (!formData.phone || !formData.phone.trim()) {
      setError("Phone number is required");
      setIsSubmitting(false);
      return;
    }

    if (!formData.password || formData.password.length < 6) {
      setError("Password must be at least 6 characters");
      setIsSubmitting(false);
      return;
    }

    if (formData.password !== formData.confirmPassword) {
      setError("Passwords do not match");
      setIsSubmitting(false);
      return;
    }

    try {
      // Parse full name into first and last name
      const trimmedFullName = formData.fullName.trim();
      const nameParts = trimmedFullName.split(" ").filter(part => part.length > 0);
      const firstName = nameParts[0] || trimmedFullName; // Use full name if only one part
      const lastName = nameParts.slice(1).join(" ") || firstName; // Use firstName as fallback if no last name

      // Trim and validate all fields
      const trimmedEmail = formData.email.trim();
      const trimmedPhone = formData.phone.trim();
      const trimmedCity = (formData.city || "").trim();
      const trimmedCountry = formData.country.trim();

      // Ensure all required string fields have at least 1 character
      if (!firstName || firstName.length === 0) {
        setError("First name is required");
        setIsSubmitting(false);
        return;
      }

      if (!trimmedEmail || trimmedEmail.length === 0) {
        setError("Email address is required");
        setIsSubmitting(false);
        return;
      }

      if (!trimmedPhone || trimmedPhone.length === 0) {
        setError("Phone number is required");
        setIsSubmitting(false);
        return;
      }

      // Prepare API request body with trimmed values
      const requestBody = {
        email: trimmedEmail,
        password: formData.password,
        first_name: firstName,
        last_name: lastName,
        mobile_no: trimmedPhone,
        city: trimmedCity,
        country: trimmedCountry || "India",
        languages_interested: Array.isArray(formData.languagesInterested) ? formData.languagesInterested : [],
        learning_goals: Array.isArray(formData.learningGoals) ? formData.learningGoals : [],
        timezone: Intl.DateTimeFormat().resolvedOptions().timeZone || "Asia/Kolkata"
      };

      // Make API call to register student
      const response = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/auth/register/student`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(requestBody),
      });

      const data = await response.json();

      if (response.ok && response.status === 200) {
        // Check if API returns tokens (auto-login after signup)
        if (data.access_token) {
          localStorage.setItem("access_token", data.access_token);
        }
        if (data.refresh_token) {
          localStorage.setItem("refresh_token", data.refresh_token);
        }
        if (data.user) {
          localStorage.setItem("user_data", JSON.stringify(data.user));
        }

        // Show success animation
        setRegistrationSuccess(true);
        
        // Wait a moment to show success animation, then redirect
        setTimeout(() => {
          // If tokens are available, redirect to dashboard
          if (data.access_token) {
            router.push("/student/learning-style");
          } else {
            // If no tokens, redirect to login (though user requested dashboard)
            // In this case, we'll still try to redirect to dashboard
            // The dashboard will handle authentication check
            router.push("/student/learning-style");
          }
        }, 1500);
      } else {
        setIsSubmitting(false);
        // Handle different error response formats
        let errorMessage = "Registration failed. Please try again.";
        
        if (data.detail) {
          if (Array.isArray(data.detail)) {
            // Handle array of validation errors: [{type, loc, msg, input, ctx}]
            errorMessage = data.detail
              .map((err) => err.msg || `${err.loc?.join(".")}: ${err.msg || "validation error"}`)
              .join(", ");
          } else if (typeof data.detail === "string") {
            errorMessage = data.detail;
          } else if (data.detail.message) {
            errorMessage = data.detail.message;
          }
        } else if (data.message) {
          errorMessage = data.message;
        }
        
        setError(errorMessage);
      }
    } catch (error) {
      setIsSubmitting(false);
      setError("Network error. Please check your connection and try again.");
    }
  };
  return (
    <div className="flex flex-col lg:flex-row min-h-screen h-screen max-h-[100dvh] overflow-hidden bg-gradient-to-br from-gray-50 via-blue-50 to-indigo-50 relative">
      {/* Subtle Animated Background Elements */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <motion.div
          animate={{
            scale: [1, 1.1, 1],
            opacity: [0.1, 0.15, 0.1],
          }}
          transition={{
            duration: 20,
            repeat: Infinity,
            ease: "linear",
          }}
          className="absolute top-20 left-20 w-96 h-96 bg-blue-200 rounded-full blur-3xl"
        />
        <motion.div
          animate={{
            scale: [1.1, 1, 1.1],
            opacity: [0.1, 0.15, 0.1],
          }}
          transition={{
            duration: 15,
            repeat: Infinity,
            ease: "linear",
          }}
          className="absolute bottom-20 right-20 w-96 h-96 bg-indigo-200 rounded-full blur-3xl"
        />
        <motion.div
          animate={{
            scale: [1, 1.2, 1],
            x: [0, 50, 0],
            y: [0, -30, 0],
            opacity: [0.08, 0.12, 0.08],
          }}
          transition={{
            duration: 25,
            repeat: Infinity,
            ease: "linear",
          }}
          className="absolute top-1/2 left-1/2 w-80 h-80 bg-purple-200 rounded-full blur-3xl"
        />
      </div>

      {/* Loading Overlay */}
      <AnimatePresence>
        {isSubmitting && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-md"
          >
            <motion.div
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.8, opacity: 0 }}
              transition={{ type: "spring", stiffness: 300, damping: 30 }}
              className="bg-white/95 backdrop-blur-xl rounded-2xl sm:rounded-3xl shadow-2xl p-6 sm:p-8 md:p-10 max-w-[90vw] sm:max-w-md w-full mx-3 sm:mx-4 flex flex-col items-center border border-white/20"
            >
              {!registrationSuccess ? (
                <>
                  <motion.div
                    animate={{ rotate: 360 }}
                    transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                    className="w-20 h-20 border-4 border-purple-200 border-t-purple-600 rounded-full mb-6"
                  />
                  <motion.h3
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="text-2xl font-bold text-gray-800 mb-2"
                  >
                    Registering...
                  </motion.h3>
                  <motion.p
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.2 }}
                    className="text-gray-600 text-center"
                  >
                    Please wait while we create your account
                  </motion.p>
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: "100%" }}
                    transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
                    className="mt-6 h-1 bg-purple-200 rounded-full overflow-hidden"
                  >
                    <div className="h-full bg-gradient-to-r from-purple-500 to-pink-500 rounded-full" />
                  </motion.div>
                </>
              ) : (
                <>
                  <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ type: "spring", stiffness: 200, damping: 15 }}
                    className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mb-6"
                  >
                    <CheckCircle className="w-12 h-12 text-green-600" />
                  </motion.div>
                  <motion.h3
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="text-2xl font-bold text-gray-800 mb-2"
                  >
                    Success!
                  </motion.h3>
                  <motion.p
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.2 }}
                    className="text-gray-600 text-center mb-4"
                  >
                    Your account has been created successfully
                  </motion.p>
                  <motion.p
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.4 }}
                    className="text-sm text-gray-500 text-center"
                  >
                    Redirecting to dashboard...
                  </motion.p>
                </>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* LEFT CAROUSEL SECTION - Hidden on small screens, 2/5 on lg+ */}
      <div className="hidden lg:flex lg:w-[38%] xl:w-2/5 relative justify-center items-center overflow-hidden min-h-0 flex-1 bg-gradient-to-br from-indigo-50 via-blue-50 to-purple-50 border-r border-gray-200/50 shrink-0">
        <AnimatePresence mode="wait">
          {carouselItems.map(
            (item, index) =>
              index === currentSlide && (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, x: 50, scale: 0.9 }}
                  animate={{ opacity: 1, x: 0, scale: 1 }}
                  exit={{ opacity: 0, x: -50, scale: 0.9 }}
                  transition={{ duration: 0.8, ease: "easeInOut" }}
                  className="absolute inset-0 flex flex-col justify-center items-center text-center p-4 sm:p-6 lg:p-6 xl:p-8 2xl:p-12 z-10"
                >
                  {/* Icon with Gradient Background */}
                  <motion.div
                    initial={{ scale: 0.8, opacity: 0, rotate: -10 }}
                    animate={{ scale: 1, opacity: 1, rotate: 0 }}
                    transition={{ delay: 0.2, type: "spring", stiffness: 200 }}
                    className={`relative w-32 h-32 xl:w-40 xl:h-40 rounded-3xl bg-gradient-to-br ${item.gradient} shadow-2xl mb-8 flex items-center justify-center`}
                  >
                    <div className="absolute inset-0 bg-white/10 rounded-3xl backdrop-blur-sm" />
                    <item.icon className="w-16 h-16 xl:w-20 xl:h-20 text-white relative z-10" />
                    <motion.div
                      animate={{ rotate: 360 }}
                      transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
                      className="absolute inset-0 border-4 border-white/20 rounded-3xl"
                    />
                  </motion.div>

                  {/* Title */}
                  <motion.h2
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.3 }}
                    className="text-2xl sm:text-3xl lg:text-3xl xl:text-4xl 2xl:text-5xl font-bold text-gray-900 mb-2 sm:mb-4 leading-tight"
                  >
                    {item.title}
                  </motion.h2>

                  {/* Description */}
                  <motion.p
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.4 }}
                    className="text-gray-700 text-sm sm:text-base lg:text-base xl:text-lg 2xl:text-xl max-w-lg leading-relaxed mb-4 sm:mb-6"
                  >
                    {item.description}
                  </motion.p>

                  {/* Features */}
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.5 }}
                    className="flex flex-wrap justify-center gap-3 mb-8"
                  >
                    {item.features.map((feature, idx) => (
                      <motion.span
                        key={idx}
                        initial={{ opacity: 0, scale: 0.8 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ delay: 0.6 + idx * 0.1 }}
                        className="px-4 py-2 bg-white/80 backdrop-blur-sm rounded-full text-sm font-semibold text-gray-700 shadow-sm border border-gray-200"
                      >
                        {feature}
                      </motion.span>
                    ))}
                  </motion.div>

                  {/* Slide Indicators */}
                  <div className="flex gap-2 mt-4">
                    {carouselItems.map((_, idx) => (
                      <motion.button
                        key={idx}
                        onClick={() => setCurrentSlide(idx)}
                        className={`h-2 rounded-full transition-all ${
                          idx === currentSlide ? "w-8 bg-indigo-600" : "w-2 bg-gray-300 hover:bg-gray-400"
                        }`}
                        animate={{
                          width: idx === currentSlide ? 32 : 8,
                          opacity: idx === currentSlide ? 1 : 0.5,
                        }}
                        whileHover={{ scale: 1.2 }}
                        whileTap={{ scale: 0.9 }}
                      />
                    ))}
                  </div>

                  {/* Stats Badge */}
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.7 }}
                    className="mt-8 flex items-center gap-4 text-sm text-gray-600"
                  >
                    <div className="flex items-center gap-2">
                      <Users className="w-5 h-5 text-indigo-600" />
                      <span className="font-semibold">5000+</span>
                      <span>Students</span>
                    </div>
                    <div className="w-1 h-1 bg-gray-400 rounded-full" />
                    <div className="flex items-center gap-2">
                      <Trophy className="w-5 h-5 text-yellow-500" />
                      <span className="font-semibold">98%</span>
                      <span>Pass Rate</span>
                    </div>
                  </motion.div>
                </motion.div>
              )
          )}
        </AnimatePresence>
      </div>

      {/* RIGHT FORM SECTION - Compact to fit without scroll (e.g. MacBook) */}
      <div className="flex-1 min-w-0 flex items-center justify-center p-2 sm:p-3 md:p-4 lg:p-4 xl:p-5 relative z-10 overflow-y-auto overflow-x-hidden">
        <div className="w-full max-w-md sm:max-w-lg md:max-w-xl lg:max-w-2xl my-1 py-1">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, type: "spring" }}
            className="bg-white rounded-xl sm:rounded-2xl shadow-2xl border border-gray-200 p-3 sm:p-4 md:p-5 lg:p-5 relative overflow-hidden"
          >
            <div className="relative z-10">
              {/* Compact Header */}
              <motion.div
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
                className="text-center mb-3 sm:mb-4"
              >
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ delay: 0.3, type: "spring", stiffness: 200 }}
                  className="inline-flex items-center justify-center w-10 h-10 sm:w-11 sm:h-11 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-lg sm:rounded-xl shadow-lg mb-2"
                >
                  <BookOpen className="w-5 h-5 sm:w-6 sm:h-6 text-white" />
                </motion.div>
                <h1 className="text-xl sm:text-2xl md:text-3xl font-bold text-gray-900 mb-0.5 leading-tight">
                  Start Your Language Journey
                </h1>
                <p className="text-gray-600 text-xs sm:text-sm max-w-md mx-auto">
                  Join 5000+ learners with expert guidance
                </p>
                <div className="flex flex-wrap items-center justify-center gap-2 mt-2 text-xs text-gray-500">
                  <span className="flex items-center gap-1"><CheckCircle className="w-3.5 h-3.5 text-green-500" /> Free Trial</span>
                  <span className="flex items-center gap-1"><CheckCircle className="w-3.5 h-3.5 text-green-500" /> 24/7 Support</span>
                  <span className="flex items-center gap-1"><CheckCircle className="w-3.5 h-3.5 text-green-500" /> Certified</span>
                </div>
              </motion.div>

              <form onSubmit={handleSignup} className="space-y-2.5 sm:space-y-3">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 sm:gap-3">
                  <InputField
                    icon={<User />}
                    label="Full Name"
                    type="text"
                    name="fullName"
                    value={formData.fullName}
                    placeholder="Enter your full name"
                    onChange={handleInputChange}
                    required
                  />
                  <InputField
                    icon={<Mail />}
                    label="Email Address"
                    type="email"
                    name="email"
                    value={formData.email}
                    placeholder="you@example.com"
                    onChange={handleInputChange}
                    required
                  />
                  <InputField
                    icon={<Phone />}
                    label="Phone Number"
                    type="tel"
                    name="phone"
                    value={formData.phone}
                    placeholder="Enter your phone number"
                    onChange={handleInputChange}
                    required
                  />
                  <SelectField
                    icon={<Globe />}
                    label="Country"
                    name="country"
                    value={formData.country}
                    onChange={handleInputChange}
                    options={["India", "USA", "Canada", "UK", "Australia", "Germany", "France", "Spain", "Japan"]}
                  />
                  <InputField
                    icon={<MapPin />}
                    label="City"
                    type="text"
                    name="city"
                    value={formData.city}
                    placeholder="Enter your city"
                    onChange={handleInputChange}
                  />
                  <InputField
                    icon={<Lock />}
                    label="Password"
                    type="password"
                    name="password"
                    value={formData.password}
                    placeholder="Create a password"
                    onChange={handleInputChange}
                    required
                  />
                  <InputField
                    icon={<Lock />}
                    label="Confirm Password"
                    type="password"
                    name="confirmPassword"
                    value={formData.confirmPassword}
                    placeholder="Confirm your password"
                    onChange={handleInputChange}
                    required
                  />
                </div>

                {/* Languages Interested & Learning Goals - compact */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-2 sm:gap-3">
                  <div className="min-w-0">
                    <label className="block text-gray-800 font-semibold mb-1.5 text-xs sm:text-sm flex items-center gap-1.5">
                      <Star className="w-3 h-3 text-blue-600 shrink-0" />
                      Languages (Optional)
                    </label>
                    <div className="grid grid-cols-2 gap-1.5 p-2 sm:p-2.5 bg-gray-50 rounded-lg border border-gray-200 max-h-28 sm:max-h-32 overflow-y-auto custom-scrollbar">
                      {availableLanguages.map((language) => (
                        <motion.label
                          key={language}
                          whileHover={{ scale: 1.03 }}
                          whileTap={{ scale: 0.98 }}
                          className="flex items-center space-x-1.5 text-xs cursor-pointer group"
                        >
                          <input
                            type="checkbox"
                            checked={formData.languagesInterested.includes(language)}
                            onChange={(e) => {
                              const updated = e.target.checked
                                ? [...formData.languagesInterested, language]
                                : formData.languagesInterested.filter(l => l !== language);
                              setFormData(prev => ({ ...prev, languagesInterested: updated }));
                            }}
                            className="w-3 h-3 accent-blue-600 rounded border-gray-300"
                          />
                          <span className="text-gray-700 group-hover:text-gray-900 transition-colors">{language}</span>
                        </motion.label>
                      ))}
                    </div>
                  </div>
                  <div className="min-w-0">
                    <label className="block text-gray-800 font-semibold mb-1.5 text-xs sm:text-sm flex items-center gap-1.5">
                      <Zap className="w-3 h-3 text-blue-600 shrink-0" />
                      Goals (Optional)
                    </label>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 p-2 sm:p-2.5 bg-gray-50 rounded-lg border border-gray-200 max-h-28 sm:max-h-32 overflow-y-auto custom-scrollbar">
                      {availableLearningGoals.map((goal) => (
                        <motion.label
                          key={goal}
                          whileHover={{ scale: 1.03 }}
                          whileTap={{ scale: 0.98 }}
                          className="flex items-center space-x-1.5 text-xs cursor-pointer group"
                        >
                          <input
                            type="checkbox"
                            checked={formData.learningGoals.includes(goal)}
                            onChange={(e) => {
                              const updated = e.target.checked
                                ? [...formData.learningGoals, goal]
                                : formData.learningGoals.filter(g => g !== goal);
                              setFormData(prev => ({ ...prev, learningGoals: updated }));
                            }}
                            className="w-3 h-3 accent-blue-600 rounded border-gray-300"
                          />
                          <span className="text-gray-700 group-hover:text-gray-900 transition-colors">{goal}</span>
                        </motion.label>
                      ))}
                    </div>
                  </div>
                </div>

                <div>
                  {error && (
                    <motion.div
                      initial={{ opacity: 0, y: -10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="mb-2 p-2 bg-red-50 border border-red-200 rounded-lg"
                    >
                      <p className="text-red-600 text-xs text-center font-medium">{error}</p>
                    </motion.div>
                  )}

                  <div className="flex items-start gap-2 mb-2 sm:mb-3 p-2 sm:p-2.5 bg-gray-50 rounded-lg border border-gray-200">
                    <input
                      type="checkbox"
                      className="w-3.5 h-3.5 sm:w-4 sm:h-4 accent-blue-600 rounded border-gray-300 mt-0.5 flex-shrink-0"
                      required
                    />
                    <span className="text-gray-700 text-xs leading-snug">
                      I agree to the{" "}
                      <Link href="/terms-condition" className="text-blue-600 hover:text-blue-700 underline font-medium">Terms</Link>
                      {" "}&{" "}
                      <Link href="/privacy-policies" className="text-blue-600 hover:text-blue-700 underline font-medium">Privacy</Link>
                    </span>
                  </div>

                  <motion.button
                    type="submit"
                    disabled={isSubmitting}
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    className="w-full relative flex items-center justify-center gap-2 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-bold py-2.5 sm:py-3 rounded-lg shadow-lg transition-all text-sm disabled:opacity-70 disabled:cursor-not-allowed overflow-hidden group"
                  >
                    <div className="absolute inset-0 bg-gradient-to-r from-white/0 via-white/20 to-white/0 translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-1000" />
                    {isSubmitting ? (
                      <>
                        <Loader2 size={20} className="animate-spin z-10" />
                        <span className="z-10">Registering...</span>
                      </>
                    ) : (
                      <>
                        <UserPlus size={20} className="z-10" />
                        <span className="z-10">Create Account</span>
                      </>
                    )}
                  </motion.button>

                  <div className="relative flex items-center justify-center my-3">
                    <div className="w-full border-t border-gray-300"></div>
                    <span className="absolute bg-white px-3 text-gray-500 text-xs font-medium">OR</span>
                  </div>

                  <motion.button
                    type="button"
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    className="w-full flex items-center justify-center gap-2 bg-white border-2 border-gray-300 hover:border-gray-400 hover:bg-gray-50 text-gray-700 font-semibold py-2.5 sm:py-3 rounded-lg shadow-sm transition-all text-sm"
                  >
                    <Chrome size={16} className="sm:w-4 sm:h-4" />
                    Continue with Google
                  </motion.button>

                  <p className="text-center mt-2 sm:mt-3 text-xs text-gray-600">
                    Already have an account?{" "}
                    <Link href="/login" className="text-blue-600 font-semibold hover:text-blue-700 underline">
                      Login
                    </Link>
                  </p>
                </div>
              </form>
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
}

function InputField({ icon, label, ...props }) {
  const [isFocused, setIsFocused] = useState(false);
  
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
    >
      <label className="block text-gray-800 font-semibold mb-1 text-xs sm:text-sm">{label}</label>
      <div className="relative group">
        <motion.span
          animate={{ scale: isFocused ? 1.1 : 1 }}
          className="absolute left-2.5 sm:left-3 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-blue-600 transition-colors z-10 [&>svg]:w-3.5 [&>svg]:h-3.5 sm:[&>svg]:w-4 sm:[&>svg]:h-4"
        >
          {icon}
        </motion.span>
        <input
          {...props}
          onFocus={() => setIsFocused(true)}
          onBlur={() => setIsFocused(false)}
          className="w-full pl-8 sm:pl-9 pr-2.5 sm:pr-3 py-2 sm:py-2.5 bg-white rounded-lg border border-gray-300 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 focus:bg-white text-gray-900 placeholder-gray-400 transition-all text-sm outline-none shadow-sm min-w-0"
        />
      </div>
    </motion.div>
  );
}

function SelectField({ icon, label, options, ...props }) {
  const [isFocused, setIsFocused] = useState(false);
  
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
    >
      <label className="block text-gray-800 font-semibold mb-1 text-xs sm:text-sm">{label}</label>
      <div className="relative group">
        <motion.span
          animate={{ scale: isFocused ? 1.1 : 1 }}
          className="absolute left-2.5 sm:left-3 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-blue-600 transition-colors z-10 pointer-events-none [&>svg]:w-3.5 [&>svg]:h-3.5 sm:[&>svg]:w-4 sm:[&>svg]:h-4"
        >
          {icon}
        </motion.span>
        <select
          {...props}
          onFocus={() => setIsFocused(true)}
          onBlur={() => setIsFocused(false)}
          className="w-full pl-8 sm:pl-9 pr-7 sm:pr-8 py-2 sm:py-2.5 bg-white rounded-lg border border-gray-300 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 focus:bg-white text-gray-900 transition-all text-sm outline-none appearance-none cursor-pointer shadow-sm min-w-0"
        >
          {options.map((opt) => (
            <option key={opt} value={opt} className="bg-white text-gray-900">
              {opt}
            </option>
          ))}
        </select>
        <div className="absolute right-2.5 sm:right-3 top-1/2 -translate-y-1/2 pointer-events-none">
          <svg className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-gray-400 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
          </svg>
        </div>
      </div>
    </motion.div>
  );
}
