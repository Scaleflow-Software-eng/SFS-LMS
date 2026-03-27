"use client";

import React, { useState } from "react";
import { createPortal } from "react-dom";
import Tostify from "../ui/tostify";

async function sendSupportData(data) {
  try {
    const response = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/leads/`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(data),
    });

    const json = await response.json();

    if (!response.ok) {
      throw new Error(json?.message ?? "Submission failed. Please try again.");
    }

    return json;
  } catch (error) {
    console.error("Error sending support data:", error);
    throw error;
  }
}

const Contact_Support_PopUp_Form = ({ show, handleClose, onSubmit }) => {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    query: "",
  });

  const [toast, setToast] = useState({
    show: false,
    type: "error",
    message: "",
  });

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [apiError, setApiError] = useState(null);

  const showToast = (message, type = "error") => {
    setToast({ show: true, message, type });
    setTimeout(() => {
      setToast({ show: false, message: "", type });
    }, 3000);
  };

  const handleChange = (e) => {
    setApiError(null);
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setApiError(null);
    setIsSubmitting(true);

    try {
      const payload = {
        ...formData,
        popupFormType: "support",
      };

      await sendSupportData(payload);

      if (onSubmit) onSubmit(formData);

      showToast("✅ Support request submitted! We'll contact you soon.", "success");

      setFormData({ name: "", email: "", phone: "", query: "" });

      setTimeout(() => {
        handleClose();
      }, 1200);

    } catch (error) {
      const msg = error?.message || "Submission failed. Please try again.";
      setApiError(msg);
      showToast(msg, "error");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!show) return null;

  const modal = (
    <div className="fixed inset-0 z-[9999] flex items-center justify-center">
      
      <div className="absolute inset-0 bg-black/40" onClick={handleClose} />

      <div className="relative z-[10000] w-full max-w-lg mx-4 rounded-2xl overflow-hidden shadow-2xl bg-white">

        <div
          className="px-5 py-3 text-white flex items-center justify-between"
          style={{ background: "linear-gradient(135deg,rgb(28, 87, 171),rgb(24, 35, 70))" }}
        >
          <h5 className="font-semibold">Contact Support</h5>
          <button
            type="button"
            aria-label="Close"
            className="p-2 rounded hover:bg-white/20"
            onClick={handleClose}
            disabled={isSubmitting}
          >
            ✕
          </button>
        </div>

        <form onSubmit={handleSubmit} className="px-5 py-4">

          <div className="mb-4">
            <label className="block mb-1 text-sm font-medium">Full Name</label>
            <input
              type="text"
              name="name"
              placeholder="Enter your name"
              value={formData.name}
              onChange={handleChange}
              required
              disabled={isSubmitting}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-orange-300"
            />
          </div>

          <div className="mb-4">
            <label className="block mb-1 text-sm font-medium">Email Address</label>
            <input
              type="email"
              name="email"
              placeholder="Enter your email"
              value={formData.email}
              onChange={handleChange}
              required
              disabled={isSubmitting}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-orange-300"
            />
          </div>

          <div className="mb-4">
            <label className="block mb-1 text-sm font-medium">Phone Number</label>
            <input
              type="tel"
              name="phone"
              placeholder="Enter your phone number"
              value={formData.phone}
              onChange={handleChange}
              disabled={isSubmitting}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-orange-300"
            />
          </div>

          <div className="mb-2">
            <label className="block mb-1 text-sm font-medium">Your Query</label>
            <textarea
              name="query"
              rows={3}
              placeholder="Type your query here..."
              value={formData.query}
              onChange={handleChange}
              required
              disabled={isSubmitting}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-orange-300"
            />
          </div>

          {apiError && (
            <div className="mb-2 text-red-500 text-sm">{apiError}</div>
          )}

          <div className="pt-3 flex items-center justify-between">
            <button
              type="button"
              onClick={handleClose}
              disabled={isSubmitting}
              className="px-4 py-2 rounded-lg border border-gray-300 text-gray-700 hover:bg-gray-100"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={isSubmitting}
              className="px-4 py-2 rounded-lg text-white shadow"
              style={{
                background: "linear-gradient(135deg,rgb(26, 57, 54),rgb(26, 61, 96))",
                opacity: isSubmitting ? 0.7 : 1,
              }}
            >
              {isSubmitting ? "Submitting..." : "Submit"}
            </button>
          </div>

        </form>
      </div>
      <Tostify show={toast.show} type={toast.type} message={toast.message} />
    </div>
  );

  if (typeof window === "undefined") return null;

  return createPortal(modal, document.body);
};

export default Contact_Support_PopUp_Form;
