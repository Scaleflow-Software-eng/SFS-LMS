import React, { useState } from "react";
import { motion } from "framer-motion";
import {
  User,
  Mail,
  Phone,
  Globe,
  CheckCircle,
  Loader2,
  Sparkles,
} from "lucide-react";

// --- Type Definitions ---
type FormData = {
  name: string;
  email: string;
  phone: string;
  language: string;
};

type Errors = Partial<FormData>;

// --- Constants ---
const languages = [
  "French",
  "Spanish",
  "German",
  "Japanese",
  "Mandarin",
  "Italian",
  "Other",
];

// --- Component ---
export default function FreeTrialForm({
  onClose,
  popupFormType = "free_trial",
}: {
  onClose?: () => void;
  /** Tag sent to leads API (e.g. "success_story", "free_trial") */
  popupFormType?: string;
}) {
  const [formData, setFormData] = useState<FormData>({
    name: "",
    email: "",
    phone: "",
    language: "",
  });

  const [errors, setErrors] = useState<Errors>({});
  const [submitted, setSubmitted] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [apiError, setApiError] = useState<string>("");

  // --- Validators ---
  const validate = (): boolean => {
    const newErrors: Errors = {};
    if (!formData.name.trim()) {
      newErrors.name = "Full name is required";
    } else if (!/^[A-Za-z\s.'-]{2,}$/.test(formData.name.trim())) {
      newErrors.name = "Enter a valid name";
    }
    if (!formData.email.trim()) {
      newErrors.email = "Email is required";
    } else if (
      !/^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/.test(formData.email.trim())
    ) {
      newErrors.email = "Enter a valid email address";
    }
    if (!formData.phone.trim()) {
      newErrors.phone = "Phone number is required";
    } else if (
      !/^[6-9]\d{9,11}$/.test(formData.phone.trim())
    ) {
      newErrors.phone = "Enter a valid 10-12 digit phone number";
    }
    if (!formData.language.trim()) {
      newErrors.language = "Please select a language";
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // --- Event Handlers ---
  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]:
        name === "phone"
          ? value.replace(/\D/g, "").slice(0, 12)
          : value,
    }));
    if (errors[name as keyof FormData]) {
      setErrors((prevError) => ({ ...prevError, [name]: "" }));
    }
    if (apiError) setApiError("");
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setApiError("");
    if (!validate()) return;
    setIsSubmitting(true);
    try {
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_BACKEND_URL}/leads/`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            ...formData,
            popupFormType,
          }),
        }
      );
      const data = await response.json();
      if (!response.ok) {
        throw new Error(
          data?.message ||
            data?.detail ||
            "Submission failed. Please try again."
        );
      }
      setSubmitted(true);
      setFormData({
        name: "",
        email: "",
        phone: "",
        language: "",
      });
    } catch (error: any) {
      setApiError(error?.message || "Failed to submit. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  // --- Success View ---
  if (submitted) {
    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.3 }}
        className="p-6 text-center"
      >
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ delay: 0.2, type: "spring", stiffness: 200 }}
          className="mx-auto mb-4 w-16 h-16 flex items-center justify-center rounded-full bg-gradient-to-br from-green-100 to-emerald-100"
        >
          <CheckCircle className="text-green-600" size={32} />
        </motion.div>
        <motion.h2
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="text-xl font-bold text-gray-900 mb-1"
        >
          Thank you!
        </motion.h2>
        <motion.p
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="text-gray-600 leading-relaxed text-base"
        >
          Your free trial request has been submitted successfully. Our team
          will contact you soon to get you started!
        </motion.p>
        {onClose && (
          <motion.button
            className="mt-6 px-5 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium transition text-sm"
            onClick={onClose}
            whileTap={{ scale: 0.97 }}
            whileHover={{ scale: 1.02 }}
            type="button"
          >
            Close
          </motion.button>
        )}
      </motion.div>
    );
  }

  // --- Form View ---
  return (
    <div className="max-w-xs w-full mx-auto px-2 sm:px-3">
      <div className="text-center mb-6">
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ type: "spring", stiffness: 200 }}
          className="inline-flex items-center justify-center w-10 h-10 bg-gradient-to-br from-blue-600 to-indigo-600 rounded-xl mb-2 shadow"
        >
          <Sparkles className="text-white" size={18} />
        </motion.div>
        <h1 className="text-xl font-bold text-gray-900 mb-1">
          Get a Free Trial
        </h1>
        <p className="text-gray-600 text-sm leading-snug">
          Start your language learning journey today
        </p>
      </div>

      {/* Error Message */}
      {apiError && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-4 p-2 bg-red-50 border border-red-200 rounded-lg flex items-center gap-2 text-xs"
          role="alert"
        >
          <div className="w-4 h-4 rounded-full bg-red-100 flex items-center justify-center flex-shrink-0">
            <span className="text-red-600 text-xs" aria-hidden>
              !
            </span>
          </div>
          <p className="text-red-800 font-medium">{apiError}</p>
        </motion.div>
      )}

      {/* The Form */}
      <form
        onSubmit={handleSubmit}
        className="flex flex-col gap-3"
        noValidate
        autoComplete="off"
      >
        {/* Name Field */}
        <div className="flex flex-col gap-1">
          <label
            htmlFor="name"
            className="block font-medium text-gray-800 text-sm"
          >
            Full Name <span className="text-red-500">*</span>
          </label>
          <div className="relative">
            <User
              className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none"
              size={16}
            />
            <input
              type="text"
              name="name"
              id="name"
              value={formData.name}
              onChange={handleChange}
              placeholder="Your Name"
              autoComplete="name"
              className={`w-full pl-9 pr-3 py-2 rounded-lg border text-sm ${
                errors.name
                  ? "border-red-300 focus:border-red-500 focus:ring-red-500/20"
                  : "border-gray-300 focus:border-blue-500 focus:ring-blue-500/20"
              } focus:ring-2 outline-none text-gray-900 placeholder-gray-400 bg-white transition-all`}
              required
              aria-invalid={!!errors.name}
              aria-describedby={errors.name ? "name-error" : undefined}
            />
          </div>
          {errors.name && (
            <p
              id="name-error"
              className="mt-0.5 text-xs text-red-600 flex items-center gap-1"
            >
              <span>•</span> {errors.name}
            </p>
          )}
        </div>

        {/* Email Field */}
        <div className="flex flex-col gap-1">
          <label
            htmlFor="email"
            className="block font-medium text-gray-800 text-sm"
          >
            Email <span className="text-red-500">*</span>
          </label>
          <div className="relative">
            <Mail
              className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none"
              size={16}
            />
            <input
              type="email"
              name="email"
              id="email"
              value={formData.email}
              onChange={handleChange}
              placeholder="you@email.com"
              autoComplete="email"
              className={`w-full pl-9 pr-3 py-2 rounded-lg border text-sm ${
                errors.email
                  ? "border-red-300 focus:border-red-500 focus:ring-red-500/20"
                  : "border-gray-300 focus:border-blue-500 focus:ring-blue-500/20"
              } focus:ring-2 outline-none text-gray-900 placeholder-gray-400 bg-white transition-all`}
              required
              aria-invalid={!!errors.email}
              aria-describedby={errors.email ? "email-error" : undefined}
            />
          </div>
          {errors.email && (
            <p
              id="email-error"
              className="mt-0.5 text-xs text-red-600 flex items-center gap-1"
            >
              <span>•</span> {errors.email}
            </p>
          )}
        </div>

        {/* Phone Field */}
        <div className="flex flex-col gap-1">
          <label
            htmlFor="phone"
            className="block font-medium text-gray-800 text-sm"
          >
            Phone <span className="text-red-500">*</span>
          </label>
          <div className="relative">
            <Phone
              className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none"
              size={16}
            />
            <input
              type="tel"
              name="phone"
              id="phone"
              value={formData.phone}
              onChange={handleChange}
              placeholder="9876543210"
              maxLength={12}
              pattern="[6-9][0-9]{9,11}"
              autoComplete="tel"
              className={`w-full pl-9 pr-3 py-2 rounded-lg border text-sm ${
                errors.phone
                  ? "border-red-300 focus:border-red-500 focus:ring-red-500/20"
                  : "border-gray-300 focus:border-blue-500 focus:ring-blue-500/20"
              } focus:ring-2 outline-none text-gray-900 placeholder-gray-400 bg-white transition-all`}
              required
              aria-invalid={!!errors.phone}
              aria-describedby={errors.phone ? "phone-error" : undefined}
              inputMode="tel"
            />
          </div>
          {errors.phone && (
            <p
              id="phone-error"
              className="mt-0.5 text-xs text-red-600 flex items-center gap-1"
            >
              <span>•</span> {errors.phone}
            </p>
          )}
        </div>

        {/* Language Field */}
        <div className="flex flex-col gap-1">
          <label
            htmlFor="language"
            className="block font-medium text-gray-800 text-sm"
          >
            Language <span className="text-red-500">*</span>
          </label>
          <div className="relative">
            <Globe
              className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none z-10"
              size={16}
            />
            <select
              name="language"
              id="language"
              value={formData.language}
              onChange={handleChange}
              className={`w-full pl-9 pr-8 py-2 rounded-lg border text-sm ${
                errors.language
                  ? "border-red-300 focus:border-red-500 focus:ring-red-500/20"
                  : "border-gray-300 focus:border-blue-500 focus:ring-blue-500/20"
              } focus:ring-2 outline-none text-gray-900 bg-white transition-all appearance-none cursor-pointer`}
              required
              aria-invalid={!!errors.language}
              aria-describedby={errors.language ? "language-error" : undefined}
            >
              <option value="">Select language</option>
              {languages.map((lang) => (
                <option
                  key={lang}
                  value={lang}
                  className="bg-white text-gray-900"
                >
                  {lang}
                </option>
              ))}
            </select>
            <div className="absolute right-2 top-1/2 -translate-y-1/2 pointer-events-none z-10">
              <svg
                className="w-4 h-4 text-gray-400"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M19 9l-7 7-7-7"
                />
              </svg>
            </div>
          </div>
          {errors.language && (
            <p
              id="language-error"
              className="mt-0.5 text-xs text-red-600 flex items-center gap-1"
            >
              <span>•</span> {errors.language}
            </p>
          )}
        </div>

        {/* Submit Button */}
        <div className="flex flex-col gap-2 mt-1">
          <motion.button
            type="submit"
            disabled={isSubmitting}
            whileHover={{ scale: isSubmitting ? 1 : 1.02 }}
            whileTap={{ scale: isSubmitting ? 1 : 0.98 }}
            className="w-full flex items-center justify-center gap-2 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-semibold py-2.5 px-3 rounded-lg shadow transition-all disabled:opacity-70 disabled:cursor-not-allowed text-sm"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="animate-spin" size={16} />
                <span>Submitting...</span>
              </>
            ) : (
              <>
                <Sparkles size={16} />
                <span>Request Free Trial</span>
              </>
            )}
          </motion.button>
          {onClose && (
            <button
              type="button"
              className="block mx-auto mt-1 text-blue-600 hover:underline text-xs"
              onClick={onClose}
              tabIndex={isSubmitting ? -1 : 0}
              disabled={isSubmitting}
            >
              Cancel
            </button>
          )}
        </div>
      </form>
    </div>
  );
}
