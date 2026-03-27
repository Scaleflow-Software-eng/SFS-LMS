"use client";

import React, { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Image from "next/image";
import { X, User, Mail, Phone, Send, CheckCircle, Award, BookOpen, Users, Globe, Target } from "lucide-react";
import Tostify from "../ui/tostify";
import { LifeBuoy } from "lucide-react";

async function sendJoinUsData(data) {
  try {
    const response = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/leads/`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });

    const json = await response.json();
    if (!response.ok) throw new Error(json?.message ?? "Submission failed.");
    return json;
  } catch (error) {
    console.error("Error sending join us data:", error);
    throw error;
  }
}

export default function JoinUs_PopUp_Form({ onSubmit }) {
  // ✅ STATE
  const [isOpen, setIsOpen] = useState(false);
  const [formData, setFormData] = useState({ name: "", email: "", phone: "" });
  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [carouselIndex, setCarouselIndex] = useState(0);
  const [apiError, setApiError] = useState(null);

  // ✅ Toast State
  const [toast, setToast] = useState({
    show: false,
    type: "error",
    message: "",
  });

  // ✅ Show Toast Function
  const showToast = (message, type = "error") => {
    setToast({ show: true, message, type });
    setTimeout(() => setToast({ show: false, message: "", type }), 2500);
  };

  // ✅ Carousel Content with Images
  const carouselItems = [
    {
        title: "Expert French & Exam Tutors",
        text: "Learn French from certified native speakers, including DELF/DALF and TEF/TCF examiners. Personalized coaching for every proficiency level.",
        icon: Award,
        image: "https://images.unsplash.com/photo-1524178232363-1fb2b075b655?w=800&q=80",
    },
    {
        title: "Self-Paced & Live French Classes",
        text: "Choose flexible self-paced French courses or interactive live group sessions. Ideal for TEF, TCF, DELF, and DALF aspirants.",
        icon: BookOpen,
        image: "https://images.unsplash.com/photo-1522202176988-66273c2fd55f?w=800&q=80",
    },
    {
        title: "Full Exam Preparation: TEF, TCF, DELF, DALF",
        text: "Achieve success in French proficiency tests: TEF, TCF, DELF, and DALF. Our 96% pass rate speaks for itself with expert feedback and real mock exams.",
        icon: Globe,
        image: "https://images.unsplash.com/photo-1434030216411-0b793f4b4173?w=800&q=80",
    },
    {
        title: "French Interactive Learning Tools",
        text: "Improve your French skills with immersive exercises, vocabulary games, and pronunciation drills tailored for TEF, TCF, DELF & DALF.",
        icon: Target,
        image: "https://images.unsplash.com/photo-1501504905252-473c47e087f8?w=800&q=80",
    },
    {
        title: "French Culture & Real Conversations",
        text: "Experience French culture: traditions, literature, films, and authentic dialogues. Practical skills beyond grammar for exams and daily life.",
        icon: Users,
        image: "https://images.unsplash.com/photo-1523240795612-9a054b0db644?w=800&q=80",
    },
    {
        title: "Lifetime Access & Student Support",
        text: "Get unlimited access to all French resources & updates. Receive prompt assistance and guidance for DELF, DALF, TEF, and TCF from our expert teachers.",
        icon: LifeBuoy,
        image: "https://images.unsplash.com/photo-1552664730-d307ca884978?w=800&q=80",
    },
];

  // ✅ Open Popup after 20 seconds
  useEffect(() => {
    const timer = setTimeout(() => setIsOpen(true), 20000);
    return () => clearTimeout(timer);
  }, []);

  // ✅ Carousel Auto Slide
  useEffect(() => {
    const interval = setInterval(() => {
      setCarouselIndex((prev) => (prev + 1) % carouselItems.length);
    }, 4000);
    return () => clearInterval(interval);
  }, []);

  // ✅ VALIDATION
  const validateForm = () => {
    const newErrors = {};

    if (!formData.name.trim()) newErrors.name = "Name is required";

    if (!formData.email.trim())
      newErrors.email = "Email is required";
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email))
      newErrors.email = "Enter a valid email";

    if (!formData.phone.trim())
      newErrors.phone = "Phone number is required";
    else if (!/^[0-9]{10}$/.test(formData.phone))
      newErrors.phone = "Enter a valid 10-digit number";

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: name === "phone" ? value.replace(/\D/g, "").slice(0, 10) : value,
    }));

    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: "" }));
  };

  // ✅ Submit Handler
  const handleSubmit = async (e) => {
    e.preventDefault();
    setApiError(null);

    if (!validateForm()) return;

    setIsSubmitting(true);

    try {
      const payload = { ...formData, popupFormType: "joinus" };
      await sendJoinUsData(payload);

      onSubmit?.(formData);

      showToast("✅ Thank you! Our team will contact you shortly.", "success");
      setIsSubmitted(true);

      setTimeout(() => {
        setIsSubmitted(false);
        setFormData({ name: "", email: "", phone: "" });
        setIsOpen(false);
      }, 1800);

    } catch (error) {
      showToast(error.message || "❌ Submission failed.", "error");
      setApiError(error.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleClose = () => setIsOpen(false);

  const CurrentIcon = carouselItems[carouselIndex].icon;

  // ✅ RENDER
  return (
    <>
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-2 sm:p-4 overflow-y-auto"
            onClick={handleClose}
          >
            <motion.div
              initial={{ y: 50, opacity: 0, scale: 0.9 }}
              animate={{ y: 0, opacity: 1, scale: 1 }}
              exit={{ y: 50, opacity: 0, scale: 0.9 }}
              transition={{ type: "spring", stiffness: 300, damping: 30 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-5xl bg-white rounded-2xl sm:rounded-3xl shadow-2xl overflow-hidden grid grid-cols-1 md:grid-cols-2 relative my-4 sm:my-8 max-h-[95vh] md:max-h-[90vh] overflow-y-auto"
            >
              {/* ✅ LEFT: Image Carousel Section */}
              <div className="relative bg-gradient-to-br from-blue-600 via-purple-600 to-indigo-700 overflow-hidden min-h-[280px] sm:min-h-[350px] md:min-h-0 md:h-full">
                {/* Close Button - Visible on small screens only */}
                <button
                  onClick={handleClose}
                  className="absolute top-2 right-2 sm:top-4 sm:right-4 md:hidden z-50 w-9 h-9 sm:w-10 sm:h-10 flex items-center justify-center rounded-full bg-white/20 hover:bg-white/30 active:bg-white/40 backdrop-blur-sm text-white hover:text-white transition-all touch-manipulation shadow-lg"
                  aria-label="Close popup"
                >
                  <X size={18} className="sm:w-5 sm:h-5" />
                </button>

                {/* Background Pattern */}
                <div className="absolute inset-0 opacity-10">
                  <div className="absolute inset-0" style={{
                    backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23ffffff' fill-opacity='1'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`,
                  }}></div>
                </div>

                {/* Content Container */}
                <div className="relative h-full flex flex-col p-4 sm:p-6 md:p-8 lg:p-10">
                  {/* Logo/Brand */}
                  <div className="mb-4 sm:mb-6">
                    <div className="flex items-center gap-2 text-white">
                      <div className="w-8 h-8 sm:w-10 sm:h-10 bg-white/20 rounded-lg sm:rounded-xl flex items-center justify-center backdrop-blur-sm">
                        <BookOpen className="w-4 h-4 sm:w-6 sm:h-6 text-white" />
                      </div>
                      <span className="text-base sm:text-lg md:text-xl font-bold">My Language Guru</span>
                    </div>
                  </div>

                  {/* Carousel Content */}
                  <div className="flex-1 flex flex-col justify-center">
                    <AnimatePresence mode="wait">
                      <motion.div
                        key={carouselIndex}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -20 }}
                        transition={{ duration: 0.5 }}
                        className="space-y-4 sm:space-y-6"
                      >
                        {/* Image */}
                        <div className="relative w-full h-40 sm:h-48 md:h-56 lg:h-64 rounded-xl sm:rounded-2xl overflow-hidden shadow-2xl ring-2 sm:ring-4 ring-white/20">
                          <Image
                            src={carouselItems[carouselIndex].image}
                            alt={carouselItems[carouselIndex].title}
                            fill
                            className="object-cover"
                            priority
                            sizes="(max-width: 768px) 100vw, 50vw"
                          />
                          <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent"></div>
                        </div>

                        {/* Text Content */}
                        <div className="space-y-3 sm:space-y-4">
                          <div className="flex items-center gap-2 sm:gap-3">
                            <h3 className="text-xl sm:text-2xl md:text-3xl font-bold text-white leading-tight">
                              {carouselItems[carouselIndex].title}
                            </h3>
                          </div>
                          <p className="text-white/90 text-sm sm:text-base md:text-lg leading-relaxed">
                            {carouselItems[carouselIndex].text}
                          </p>
                        </div>
                      </motion.div>
                    </AnimatePresence>
                  </div>

                  {/* Carousel Indicators */}
                  <div className="flex gap-2 sm:gap-3 justify-center mt-4 sm:mt-6">
                    {carouselItems.map((_, i) => (
                      <button
                        key={i}
                        onClick={() => setCarouselIndex(i)}
                        className={`transition-all min-w-[12px] min-h-[12px] ${
                          i === carouselIndex 
                            ? "w-8 sm:w-10 h-3 bg-white rounded-full" 
                            : "w-3 h-3 bg-white/40 rounded-full hover:bg-white/60 active:bg-white/80"
                        }`}
                        aria-label={`Go to slide ${i + 1}`}
                      />
                    ))}
                  </div>

                  {/* Stats Bar */}
                  <div className="mt-6 sm:mt-8 grid grid-cols-3 gap-2 sm:gap-4 pt-4 sm:pt-6 border-t border-white/20">
                    <div className="text-center">
                      <div className="text-xl sm:text-2xl md:text-3xl font-bold text-white">5000+</div>
                      <div className="text-[10px] sm:text-xs text-white/80 mt-1">Students</div>
                    </div>
                    <div className="text-center">
                      <div className="text-xl sm:text-2xl md:text-3xl font-bold text-white">80+</div>
                      <div className="text-[10px] sm:text-xs text-white/80 mt-1">C2 Certified Tutors</div>
                    </div>
                    <div className="text-center">
                      <div className="text-xl sm:text-2xl md:text-3xl font-bold text-white">98%</div>
                      <div className="text-[10px] sm:text-xs text-white/80 mt-1">Pass Rate</div>
                    </div>
                  </div>
                </div>
              </div>

              {/* ✅ RIGHT: Form Section */}
              <div className="p-4 sm:p-6 md:p-8 lg:p-10 relative bg-gray-50">
                {/* Close Button - Visible on medium screens and above */}
                <button
                  onClick={handleClose}
                  className="hidden md:flex absolute top-2 right-2 sm:top-4 sm:right-4 w-9 h-9 sm:w-10 sm:h-10 items-center justify-center rounded-full bg-gray-100 hover:bg-gray-200 active:bg-gray-300 text-gray-500 hover:text-gray-700 transition-all touch-manipulation"
                  aria-label="Close popup"
                >
                  <X size={18} className="sm:w-5 sm:h-5" />
                </button>

                {/* Heading */}
                <div className="mb-6 sm:mb-8 pr-8 sm:pr-0">
                  <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold mb-2 sm:mb-3 text-gray-900 leading-tight">
                    Start Your Journey
                  </h2>
                  <p className="text-gray-600 text-xs sm:text-sm md:text-base leading-relaxed">
                    Join thousands of students learning languages with expert guidance. Get started with a free consultation today!
                  </p>
                </div>

                {isSubmitted ? (
                  // ✅ Success Message
                  <motion.div
                    initial={{ scale: 0.8, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    className="text-center py-8 sm:py-12"
                  >
                    <div className="w-16 h-16 sm:w-20 sm:h-20 mx-auto bg-gradient-to-br from-green-400 to-emerald-500 rounded-full flex items-center justify-center mb-4 sm:mb-6 shadow-lg">
                      <CheckCircle size={32} className="sm:w-10 sm:h-10 text-white" />
                    </div>
                    <h3 className="text-xl sm:text-2xl md:text-3xl font-bold text-gray-900 mb-2 sm:mb-3">
                      Welcome Aboard! 🎉
                    </h3>
                    <p className="text-gray-600 text-sm sm:text-base">
                      Our team will reach out to you within 24 hours.
                    </p>
                  </motion.div>
                ) : (
                  // ✅ FORM
                  <form onSubmit={handleSubmit} className="space-y-4 sm:space-y-5">
                    {/* Name */}
                    <div>
                      <label className="block text-sm sm:text-base font-medium text-gray-700 mb-1.5 sm:mb-2">
                        Full Name <span className="text-red-500">*</span>
                      </label>
                      <div className="relative">
                        <User size={18} className="absolute left-3 sm:left-4 top-1/2 -translate-y-1/2 text-gray-400" />
                        <input
                          type="text"
                          name="name"
                          value={formData.name}
                          onChange={handleInputChange}
                          placeholder="Your Name"
                          className={`w-full pl-10 sm:pl-12 pr-3 sm:pr-4 py-2.5 sm:py-3 text-sm sm:text-base border rounded-lg sm:rounded-xl focus:ring-2 focus:outline-none transition-all touch-manipulation ${
                            errors.name
                              ? "border-red-300 bg-red-50 focus:ring-red-500"
                              : "border-gray-300 bg-white focus:ring-blue-500 focus:border-blue-500"
                          }`}
                        />
                      </div>
                      {errors.name && (
                        <p className="text-xs text-red-500 mt-1 sm:mt-1.5 ml-1">{errors.name}</p>
                      )}
                    </div>

                    {/* Email */}
                    <div>
                      <label className="block text-sm sm:text-base font-medium text-gray-700 mb-1.5 sm:mb-2">
                        Email Address <span className="text-red-500">*</span>
                      </label>
                      <div className="relative">
                        <Mail size={18} className="absolute left-3 sm:left-4 top-1/2 -translate-y-1/2 text-gray-400" />
                        <input
                          type="email"
                          name="email"
                          value={formData.email}
                          onChange={handleInputChange}
                          placeholder="mail@example.com"
                          className={`w-full pl-10 sm:pl-12 pr-3 sm:pr-4 py-2.5 sm:py-3 text-sm sm:text-base border rounded-lg sm:rounded-xl focus:ring-2 focus:outline-none transition-all touch-manipulation ${
                            errors.email
                              ? "border-red-300 bg-red-50 focus:ring-red-500"
                              : "border-gray-300 bg-white focus:ring-blue-500 focus:border-blue-500"
                          }`}
                        />
                      </div>
                      {errors.email && (
                        <p className="text-xs text-red-500 mt-1 sm:mt-1.5 ml-1">{errors.email}</p>
                      )}
                    </div>

                    {/* Phone */}
                    <div>
                      <label className="block text-sm sm:text-base font-medium text-gray-700 mb-1.5 sm:mb-2">
                        Phone Number <span className="text-red-500">*</span>
                      </label>
                      <div className="relative">
                        <Phone size={18} className="absolute left-3 sm:left-4 top-1/2 -translate-y-1/2 text-gray-400" />
                        <input
                          type="tel"
                          name="phone"
                          value={formData.phone}
                          onChange={handleInputChange}
                          placeholder="9876543210"
                          inputMode="numeric"
                          className={`w-full pl-10 sm:pl-12 pr-3 sm:pr-4 py-2.5 sm:py-3 text-sm sm:text-base border rounded-lg sm:rounded-xl focus:ring-2 focus:outline-none transition-all touch-manipulation ${
                            errors.phone
                              ? "border-red-300 bg-red-50 focus:ring-red-500"
                              : "border-gray-300 bg-white focus:ring-blue-500 focus:border-blue-500"
                          }`}
                        />
                      </div>
                      {errors.phone && (
                        <p className="text-xs text-red-500 mt-1 sm:mt-1.5 ml-1">{errors.phone}</p>
                      )}
                    </div>

                    {/* Submit Button */}
                    <motion.button
                      type="submit"
                      disabled={isSubmitting}
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      className="w-full py-3 sm:py-4 bg-gradient-to-r from-blue-600 via-purple-600 to-indigo-600 text-white font-semibold text-sm sm:text-base rounded-lg sm:rounded-xl shadow-lg hover:shadow-xl active:shadow-md flex justify-center items-center gap-2 transition-all disabled:opacity-70 disabled:cursor-not-allowed mt-4 sm:mt-6 touch-manipulation min-h-[44px] sm:min-h-[48px]"
                    >
                      {isSubmitting ? (
                        <>
                          <div className="w-4 h-4 sm:w-5 sm:h-5 border-2 border-white/40 border-t-white rounded-full animate-spin" />
                          <span>Submitting...</span>
                        </>
                      ) : (
                        <>
                          <Send size={16} className="sm:w-5 sm:h-5" />
                          <span>Start Learning Now</span>
                        </>
                      )}
                    </motion.button>

                    {/* Privacy Note */}
                    <div className="flex items-start gap-2 sm:gap-3 mt-3 sm:mt-4 p-2.5 sm:p-3 bg-blue-50 rounded-lg border border-blue-100">
                      <div className="w-4 h-4 sm:w-5 sm:h-5 rounded-full bg-blue-100 flex items-center justify-center flex-shrink-0 mt-0.5">
                        <CheckCircle size={12} className="sm:w-3.5 sm:h-3.5 text-blue-600" />
                      </div>
                      <p className="text-[10px] sm:text-xs text-gray-600 leading-relaxed">
                        Your information is secure and will only be used to contact you about our language programs. We respect your privacy.
                      </p>
                    </div>
                  </form>
                )}
              </div>
            </motion.div>

            {/* ✅ Toast */}
            <Tostify show={toast.show} type={toast.type} message={toast.message} />
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}