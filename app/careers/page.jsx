"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Mail, User, Phone, Globe, BookOpen, Clock, Send, CheckCircle } from "lucide-react";
import Image from "next/image";

const languageOptions = [
  "English", "Spanish", "French", "German", "Italian", "Portuguese",
  "Chinese (Mandarin)", "Japanese", "Korean", "Arabic", "Russian",
  "Hindi", "Bengali", "Turkish", "Dutch", "Swedish", "Norwegian",
  "Danish", "Finnish", "Polish", "Czech", "Hungarian", "Thai",
  "Vietnamese", "Indonesian", "Malay", "Hebrew", "Greek"
];

const experienceLevels = [
  "0-1 years",
  "1-3 years",
  "3-5 years",
  "5-10 years",
  "10+ years"
];

export default function CareersPage() {
  const [formData, setFormData] = useState({
    email: "",
    first_name: "",
    last_name: "",
    mobile_no: "",
    languages_mastered: [],
    teaching_experience: "",
    timezone: Intl.DateTimeFormat().resolvedOptions().timeZone || "Asia/Kolkata"
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [error, setError] = useState("");

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleLanguageToggle = (language) => {
    setFormData((prev) => ({
      ...prev,
      languages_mastered: prev.languages_mastered.includes(language)
        ? prev.languages_mastered.filter(lang => lang !== language)
        : [...prev.languages_mastered, language]
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setIsSubmitting(true);

    // Validation
    if (!formData.first_name || !formData.last_name || !formData.email) {
      setError("Please fill in all required fields");
      setIsSubmitting(false);
      return;
    }

    if (formData.languages_mastered.length === 0) {
      setError("Please select at least one language you master");
      setIsSubmitting(false);
      return;
    }

    try {
      const requestBody = {
        ...formData,
        teaching_experience: parseInt(formData.teaching_experience) || 0
      };

      console.log("Sending teacher application:", requestBody);

      const response = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/auth/apply-teacher`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(requestBody),
      });

      const data = await response.json();

      if (response.ok && response.status === 200) {
        console.log("Teacher application submitted successfully:", data);
        setIsSubmitted(true);
      } else {
        const errorMessage = data.detail || "Application submission failed. Please try again.";
        setError(errorMessage);
      }
    } catch (error) {
      console.error("Application submission error:", error);
      setError("Network error. Please check your connection and try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isSubmitted) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-50 via-blue-50 to-pink-50 flex items-center justify-center p-4">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="max-w-md w-full bg-white rounded-2xl shadow-xl p-8 text-center"
        >
          <CheckCircle className="w-16 h-16 text-green-500 mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Application Submitted!</h2>
          <p className="text-gray-600 mb-6">
            Thank you for your interest in joining My Language Guru as a teacher.
            We'll review your application and get back to you soon.
          </p>
          <button
            onClick={() => window.location.href = '/'}
            className="bg-gradient-to-r from-purple-500 to-pink-500 text-white px-6 py-2 rounded-lg hover:from-purple-600 hover:to-pink-600 transition-all"
          >
            Back to Home
          </button>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-blue-50 to-pink-50">
      {/* HERO SECTION */}
      <div className="relative py-20 px-4">
        <div className="max-w-4xl mx-auto text-center">
          <motion.h1
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-4xl md:text-5xl font-bold text-gray-900 mb-6"
          >
            Join Our Teaching Community
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="text-xl text-gray-600 mb-8 max-w-2xl mx-auto"
          >
            Share your language expertise with learners worldwide and be part of a growing
            community of passionate educators.
          </motion.p>
        </div>
      </div>

      {/* FORM SECTION */}
      <div className="pb-20 px-4">
        <div className="max-w-4xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="bg-white rounded-2xl shadow-xl p-8 md:p-12"
          >
            <h2 className="text-2xl font-bold text-gray-900 mb-8 text-center">
              Teacher Application Form
            </h2>

            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Personal Information */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <InputField
                  icon={<User />}
                  label="First Name *"
                  type="text"
                  name="first_name"
                  value={formData.first_name}
                  placeholder="Enter your first name"
                  onChange={handleInputChange}
                  required
                />
                <InputField
                  icon={<User />}
                  label="Last Name *"
                  type="text"
                  name="last_name"
                  value={formData.last_name}
                  placeholder="Enter your last name"
                  onChange={handleInputChange}
                  required
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <InputField
                  icon={<Mail />}
                  label="Email Address *"
                  type="email"
                  name="email"
                  value={formData.email}
                  placeholder="teacher@example.com"
                  onChange={handleInputChange}
                  required
                />
                <InputField
                  icon={<Phone />}
                  label="Mobile Number"
                  type="tel"
                  name="mobile_no"
                  value={formData.mobile_no}
                  placeholder="Enter your mobile number"
                  onChange={handleInputChange}
                />
              </div>

              {/* Teaching Experience */}
              <div>
                <label className="block text-gray-800 font-medium mb-3">
                  <Clock className="inline w-5 h-5 mr-2" />
                  Teaching Experience *
                </label>
                <select
                  name="teaching_experience"
                  value={formData.teaching_experience}
                  onChange={handleInputChange}
                  className="w-full pl-4 pr-4 py-3 bg-white rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-purple-400 transition"
                  required
                >
                  <option value="">Select your experience level</option>
                  {experienceLevels.map((level) => (
                    <option key={level} value={experienceLevels.indexOf(level)}>
                      {level}
                    </option>
                  ))}
                </select>
              </div>

              {/* Languages Mastered */}
              <div>
                <label className="block text-gray-800 font-medium mb-3">
                  <BookOpen className="inline w-5 h-5 mr-2" />
                  Languages You Master *
                </label>
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-2 max-h-48 overflow-y-auto p-4 border border-gray-200 rounded-lg">
                  {languageOptions.map((language) => (
                    <label key={language} className="flex items-center space-x-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={formData.languages_mastered.includes(language)}
                        onChange={() => handleLanguageToggle(language)}
                        className="w-4 h-4 accent-purple-500"
                      />
                      <span className="text-sm text-gray-700">{language}</span>
                    </label>
                  ))}
                </div>
                {formData.languages_mastered.length > 0 && (
                  <p className="text-sm text-gray-600 mt-2">
                    Selected: {formData.languages_mastered.join(", ")}
                  </p>
                )}
              </div>

              {/* Error Message */}
              {error && (
                <motion.p
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="text-red-500 text-sm text-center font-medium"
                >
                  {error}
                </motion.p>
              )}

              {/* Submit Button */}
              <motion.button
                type="submit"
                disabled={isSubmitting}
                whileTap={{ scale: 0.97 }}
                className="w-full flex items-center justify-center gap-2 bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 disabled:from-gray-400 disabled:to-gray-500 text-white font-semibold py-4 rounded-lg shadow-md hover:shadow-lg transition-all text-lg"
              >
                {isSubmitting ? (
                  <>
                    <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                    Submitting Application...
                  </>
                ) : (
                  <>
                    <Send size={20} />
                    Submit Application
                  </>
                )}
              </motion.button>
            </form>
          </motion.div>

          {/* WHY JOIN US SECTION */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="mt-16 grid grid-cols-1 md:grid-cols-3 gap-8"
          >
            <div className="text-center">
              <div className="w-16 h-16 bg-purple-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <BookOpen className="w-8 h-8 text-purple-600" />
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">Expert Community</h3>
              <p className="text-gray-600">
                Join a network of passionate language educators from around the world.
              </p>
            </div>
            <div className="text-center">
              <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Globe className="w-8 h-8 text-blue-600" />
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">Global Reach</h3>
              <p className="text-gray-600">
                Teach students from different cultures and expand your global perspective.
              </p>
            </div>
            <div className="text-center">
              <div className="w-16 h-16 bg-pink-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Clock className="w-8 h-8 text-pink-600" />
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">Flexible Schedule</h3>
              <p className="text-gray-600">
                Set your own hours and teach when it suits your lifestyle.
              </p>
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
}

function InputField({ icon, label, ...props }) {
  return (
    <div>
      <label className="block text-gray-800 font-medium mb-2">{label}</label>
      <div className="relative">
        <span className="absolute left-3 top-3 text-gray-400">{icon}</span>
        <input
          {...props}
          className="w-full pl-10 pr-4 py-3 bg-white rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-purple-400 transition"
        />
      </div>
    </div>
  );
}
