"use client";

import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  X,
  User,
  Mail,
  Phone,
  Globe,
  Briefcase,
  GraduationCap,
  Calendar,
  Clock,
  CheckCircle,
  Loader2,
  AlertCircle
} from "lucide-react";
async function sendBookingData(data) {
  try {
    const response = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/leads/`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify(data)
    });

    const json = await response.json();

    if (!response.ok) {
      throw new Error(json?.message ?? "Submission failed. Please try again.");
    }

    return json;
  } catch (error) {
    console.error("Error sending booking data:", error);
    throw error;
  }
}

const INITIAL_FORM = {
  name: "",
  email: "",
  phone: "",
  language: "",
  level: "",
  category: "",
  preferredTime: "",
  query: ""
};

const Book_Free_Consultation_Form = ({ isOpen, onClose }) => {
  const [formData, setFormData] = useState(INITIAL_FORM);
  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [apiError, setApiError] = useState(null);

  const languages = [
    "French", "German", "Spanish", "English (IELTS)",
    "Japanese", "Mandarin Chinese", "Korean", "Italian",
    "Portuguese", "Arabic", "Other"
  ];

  const levels = [
    "Complete Beginner (A1)",
    "Elementary (A2)",
    "Intermediate (B1)",
    "Upper Intermediate (B2)",
    "Advanced (C1)",
    "Proficiency (C2)",
    "Not Sure"
  ];

  const timeSlots = [
    "Morning (9 AM - 12 PM)",
    "Afternoon (12 PM - 4 PM)",
    "Evening (4 PM - 8 PM)",
    "Flexible"
  ];

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    setErrors((prev) => ({ ...prev, [name]: "" }));
    setApiError(null);
  };

  const validateForm = () => {
    const newErrors = {};

    if (!formData.name.trim()) {
      newErrors.name = "Name is required";
    } else if (formData.name.trim().length < 2) {
      newErrors.name = "Name must be at least 2 characters";
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!formData.email.trim()) {
      newErrors.email = "Email is required";
    } else if (!emailRegex.test(formData.email)) {
      newErrors.email = "Please enter a valid email";
    }

    const phoneRegex = /^[\d\s\-\+\(\)]{10,}$/;
    if (!formData.phone.trim()) {
      newErrors.phone = "Phone number is required";
    } else if (!phoneRegex.test(formData.phone)) {
      newErrors.phone = "Please enter a valid phone number";
    }

    if (!formData.language) {
      newErrors.language = "Please select a language";
    }

    if (!formData.category) {
      newErrors.category = "Please select your category";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setApiError(null);

    if (!validateForm()) {
      return;
    }

    setIsSubmitting(true);

    try {
      const payload = {
        name: formData.name,
        email: formData.email,
        phone: formData.phone,
        language: formData.language,
        level: formData.level,
        category: formData.category,
        preferred_time: formData.preferredTime,
        query: formData.query
      };

      await sendBookingData(payload);

      setIsSuccess(true);
      setTimeout(() => {
        setFormData(INITIAL_FORM);
        setIsSuccess(false);
        onClose?.();
      }, 2000);
    } catch (error) {
      setApiError(error.message || "Submission failed. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 bg-black/70 backdrop-blur flex items-center justify-center z-50 p-4"
        onClick={onClose}
      >
        <motion.div
          initial={{ scale: 0.92, y: 40 }}
          animate={{ scale: 1, y: 0 }}
          exit={{ scale: 0.92, y: 40 }}
          transition={{ type: "spring", stiffness: 200, damping: 20 }}
          onClick={(e) => e.stopPropagation()}
          className="bg-white rounded-3xl shadow-2xl w-full max-w-lg sm:max-w-xl max-h-[90vh] flex flex-col relative"
          style={{
            boxShadow:
              "0 10px 24px 0 rgba(54,47,146,0.13), 0 1.5px 4px 0 rgba(54,47,146,0.09)"
          }}
        >
          <div className="bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 px-7 py-6 relative rounded-t-3xl">
            <button
              onClick={onClose}
              aria-label="Close"
              className="absolute top-4 right-4 w-10 h-10 rounded-full bg-white/20 hover:bg-white/30 ring-0 transition flex items-center justify-center focus-visible:outline-none focus:bg-white/40"
            >
              <X className="w-5 h-5 text-white" />
            </button>
            <motion.div
              initial={{ y: 18, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.12 }}
            >
              <h2 className="text-[1.8rem] font-black text-white mb-1">
                Book Your Free Consultation
              </h2>
              <p className="text-blue-100 text-base sm:text-[1.075rem] leading-relaxed">
                Let's find the perfect language learning path for you! 🌍
              </p>
            </motion.div>
          </div>
          <AnimatePresence>
            {isSuccess && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: "auto", opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                className="bg-green-50 border-b-2 border-green-200 text-green-800"
              >
                <div className="px-7 py-6 flex items-center gap-4">
                  <div className="w-12 h-12 bg-green-500/80 rounded-full flex items-center justify-center">
                    <CheckCircle className="w-7 h-7 text-white" />
                  </div>
                  <div>
                    <h3 className="text-lg font-bold">Success! 🎉</h3>
                    <p>
                      Our counselor will contact you within 24 hours.
                    </p>
                  </div>
                </div>
              </motion.div>
            )}
            {apiError && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: "auto", opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                className="bg-red-50 border-b-2 border-red-200 text-red-800"
              >
                <div className="px-7 py-4 flex items-center gap-3">
                  <AlertCircle className="w-6 h-6 text-red-400" />
                  <span className="text-base">{apiError}</span>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
          <form
            onSubmit={handleSubmit}
            className="flex-1 overflow-y-auto px-7 py-6"
            style={{ maxHeight: "calc(90vh - 180px)" }}
            autoComplete="off"
            spellCheck="false"
          >
            <div className="space-y-5">
              <div>
                <label className="flex items-center gap-2 text-gray-700 font-semibold mb-1">
                  <User className="w-4 h-4 text-blue-600" />
                  Full Name <span className="text-red-400">*</span>
                </label>
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  className={`w-full border rounded-xl px-4 py-2.5 bg-white focus:outline-none transition-all ${
                    errors.name
                      ? "border-red-300 focus:border-red-500 ring-1 ring-red-100"
                      : "border-gray-200 focus:border-blue-500 ring-0"
                  }`}
                  placeholder="Your full name"
                  maxLength={64}
                  minLength={2}
                />
                {errors.name && (
                  <motion.p
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="text-red-500 text-xs mt-1 flex items-center gap-1"
                  >
                    <AlertCircle className="w-4 h-4" /> {errors.name}
                  </motion.p>
                )}
              </div>
              <div className="grid sm:grid-cols-2 gap-5">
                <div>
                  <label className="flex items-center gap-2 text-gray-700 font-semibold mb-1">
                    <Mail className="w-4 h-4 text-blue-600" />
                    Email Address <span className="text-red-400">*</span>
                  </label>
                  <input
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    className={`w-full border rounded-xl px-4 py-2.5 bg-white focus:outline-none transition-all ${
                      errors.email
                        ? "border-red-300 focus:border-red-500 ring-1 ring-red-100"
                        : "border-gray-200 focus:border-blue-500 ring-0"
                    }`}
                    placeholder="your@email.com"
                    autoCapitalize="off"
                    autoCorrect="off"
                  />
                  {errors.email && (
                    <motion.p
                      initial={{ opacity: 0, y: -10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="text-red-500 text-xs mt-1 flex items-center gap-1"
                    >
                      <AlertCircle className="w-4 h-4" /> {errors.email}
                    </motion.p>
                  )}
                </div>
                <div>
                  <label className="flex items-center gap-2 text-gray-700 font-semibold mb-1">
                    <Phone className="w-4 h-4 text-blue-600" />
                    Phone Number <span className="text-red-400">*</span>
                  </label>
                  <input
                    type="tel"
                    name="phone"
                    value={formData.phone}
                    onChange={handleChange}
                    className={`w-full border rounded-xl px-4 py-2.5 bg-white focus:outline-none transition-all ${
                      errors.phone
                        ? "border-red-300 focus:border-red-500 ring-1 ring-red-100"
                        : "border-gray-200 focus:border-blue-500 ring-0"
                    }`}
                    placeholder="+1 234 567 8900"
                    maxLength={18}
                  />
                  {errors.phone && (
                    <motion.p
                      initial={{ opacity: 0, y: -10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="text-red-500 text-xs mt-1 flex items-center gap-1"
                    >
                      <AlertCircle className="w-4 h-4" /> {errors.phone}
                    </motion.p>
                  )}
                </div>
              </div>
              <div className="grid sm:grid-cols-2 gap-5">
                <div>
                  <label className="flex items-center gap-2 text-gray-700 font-semibold mb-1">
                    <Globe className="w-4 h-4 text-blue-600" />
                    Language <span className="text-red-400">*</span>
                  </label>
                  <select
                    name="language"
                    value={formData.language}
                    onChange={handleChange}
                    className={`w-full border rounded-xl px-4 py-2.5 focus:outline-none bg-white transition ${
                      errors.language
                        ? "border-red-300 focus:border-red-500"
                        : "border-gray-200 focus:border-blue-500"
                    }`}
                  >
                    <option value="">Select language</option>
                    {languages.map((lang) => (
                      <option key={lang} value={lang}>{lang}</option>
                    ))}
                  </select>
                  {errors.language && (
                    <motion.p
                      initial={{ opacity: 0, y: -10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="text-red-500 text-xs mt-1 flex items-center gap-1"
                    >
                      <AlertCircle className="w-4 h-4" /> {errors.language}
                    </motion.p>
                  )}
                </div>
                <div>
                  <label className="flex items-center gap-2 text-gray-700 font-semibold mb-1">
                    <GraduationCap className="w-4 h-4 text-blue-600" />
                    Current Level
                  </label>
                  <select
                    name="level"
                    value={formData.level}
                    onChange={handleChange}
                    className="w-full border border-gray-200 rounded-xl px-4 py-2.5 focus:outline-none focus:border-blue-500 bg-white"
                  >
                    <option value="">Select level</option>
                    {levels.map((level) => (
                      <option key={level} value={level}>{level}</option>
                    ))}
                  </select>
                </div>
              </div>
              <div>
                <label className="flex items-center gap-2 text-gray-700 font-semibold mb-1.5 block">
                  <Briefcase className="w-4 h-4 text-blue-600" />
                  You Are <span className="text-red-400">*</span>
                </label>
                <div className="flex flex-wrap gap-4">
                  {[
                    { value: "Student", icon: GraduationCap },
                    { value: "Working Professional", icon: Briefcase }
                  ].map(({ value, icon: Icon }) => (
                    <label
                      key={value}
                      className={`flex-1 min-w-[140px] cursor-pointer rounded-xl transition-all peer-checked:shadow-lg relative`}
                    >
                      <input
                        type="radio"
                        name="category"
                        value={value}
                        checked={formData.category === value}
                        onChange={handleChange}
                        className="sr-only peer"
                        required={false}
                      />
                      <div className={`flex items-center gap-3 px-4 py-2 border rounded-xl transition-all ${
                        formData.category === value
                          ? "border-blue-500 bg-blue-50 shadow"
                          : "border-gray-200 bg-white"
                      }`}>
                        <Icon className="w-5 h-5 text-gray-400" />
                        <span className="font-medium text-gray-700">
                          {value}
                        </span>
                      </div>
                      {formData.category === value && (
                        <span className="absolute top-2 right-2 bg-white text-blue-600 rounded-full shadow px-[3px] text-[12px]">
                          <CheckCircle className="w-4 h-4" />
                        </span>
                      )}
                    </label>
                  ))}
                </div>
                {errors.category && (
                  <motion.p
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="text-red-500 text-xs mt-1 flex items-center gap-1"
                  >
                    <AlertCircle className="w-4 h-4" /> {errors.category}
                  </motion.p>
                )}
              </div>
              <div>
                <label className="flex items-center gap-2 text-gray-700 font-semibold mb-1">
                  <Clock className="w-4 h-4 text-blue-600" />
                  Preferred Time
                </label>
                <select
                  name="preferredTime"
                  value={formData.preferredTime}
                  onChange={handleChange}
                  className="w-full border border-gray-200 rounded-xl px-4 py-2.5 focus:outline-none focus:border-blue-500 bg-white"
                >
                  <option value="">Select preferred time</option>
                  {timeSlots.map((slot) => (
                    <option key={slot} value={slot}>{slot}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="flex items-center gap-2 text-gray-700 font-semibold mb-1">
                  <Calendar className="w-4 h-4 text-blue-600" />
                  Query (Optional)
                </label>
                <textarea
                  name="query"
                  value={formData.query}
                  onChange={handleChange}
                  rows={3}
                  className="w-full border border-gray-200 rounded-xl px-4 py-2.5 focus:outline-none focus:border-blue-500 resize-none bg-white"
                  placeholder="Your learning goals or questions…"
                  maxLength={200}
                />
              </div>
              <button
                type="submit"
                disabled={isSubmitting || isSuccess}
                className={`w-full py-3 rounded-xl font-bold text-lg transition-all duration-100 shadow ${
                  isSubmitting || isSuccess
                    ? "bg-gray-300 text-gray-400 cursor-not-allowed"
                    : "bg-gradient-to-r from-blue-600 to-purple-600 hover:shadow-lg text-white"
                }`}
              >
                {isSubmitting ? (
                  <span className="flex items-center justify-center gap-2">
                    <Loader2 className="w-5 h-5 animate-spin" />
                    Submitting...
                  </span>
                ) : isSuccess ? (
                  <span className="flex items-center justify-center gap-2">
                    <CheckCircle className="w-5 h-5" />
                    Success!
                  </span>
                ) : (
                  "Book Free Consultation"
                )}
              </button>
              <p className="text-center text-[0.83rem] text-gray-500 mt-1">
                🔒 Your information is secure and confidential
              </p>
            </div>
          </form>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
};

export default Book_Free_Consultation_Form;