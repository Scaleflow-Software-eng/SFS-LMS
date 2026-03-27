"use client";
import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronDown, X, Send } from "lucide-react";

const faqs = [
  { question: "What languages can I learn on your platform?", answer: "We currently offer German, French, Spanish, Japanese, IELTS preparation, and study abroad training. More languages are added regularly based on learner demand." },
  { question: "Are the courses live or pre-recorded?", answer: "We provide a mix of both — structured live sessions with expert teachers and recorded lessons for self-paced learning, so you can balance your schedule." },
  { question: "Do you offer a free trial or demo class?", answer: "Yes! You can attend a free demo session before enrolling to experience our teaching style and methodology." },
  { question: "Can I switch batches if my schedule changes?", answer: "Absolutely. We understand flexibility is important. You can switch batches anytime, subject to seat availability." },
  { question: "Do you provide certifications?", answer: "Yes, upon successful course completion, you will receive a certificate of completion recognized by our platform." },
  { question: "How do I register for a course?", answer: "Simply browse our course catalog, select a course, and click 'Enroll Now'. You will be guided through the payment and onboarding process." },
  { question: "Do you have mobile access?", answer: "Yes, our platform is fully mobile-responsive and we are working on a dedicated mobile app for even better learning on the go." },
  { question: "Are teachers certified?", answer: "Yes, all instructors are carefully vetted, certified, and have years of experience in language teaching." },
  { question: "Can I pause my course if I get busy?", answer: "Yes, we allow you to pause your course and resume later with flexible re-joining options." },
  { question: "Do you provide one-on-one mentorship?", answer: "Yes, premium plans include one-on-one mentorship sessions with expert teachers." },
  { question: "Can I learn multiple languages at once?", answer: "Yes, you can enroll in multiple language courses simultaneously, depending on your schedule." },
  { question: "How long are the classes?", answer: "Our classes are typically 60-90 minutes per session to ensure quality learning without fatigue." },
  { question: "Do you provide downloadable materials?", answer: "Yes, you get downloadable worksheets, PDFs, and practice exercises after each session." },
  { question: "Are there any group discounts?", answer: "Yes, we provide discounts for group enrollments — perfect for friends, families, or teams." },
  { question: "Do you have weekend batches?", answer: "Yes, weekend-only batches are available for working professionals and students with tight schedules." },
  { question: "How is progress tracked?", answer: "You can track your progress through quizzes, assignments, and weekly reports available in your dashboard." },
  { question: "Can I interact with fellow learners?", answer: "Yes! We have discussion forums and community meetups for peer-to-peer learning." },
  { question: "What is the refund policy?", answer: "We offer a full refund if requested within 7 days of enrollment, subject to our refund policy." },
  { question: "Do you prepare students for exams like IELTS or DELF?", answer: "Yes, we have dedicated exam preparation courses with mock tests and tips." },
  { question: "Do you provide certificates that are globally recognized?", answer: "Our certificates validate your learning, and we are working on partnerships with global accreditation bodies." },
  { question: "What payment methods are supported?", answer: "We accept UPI, credit/debit cards, net banking, and PayPal for international students." },
  { question: "Is there lifetime access to the materials?", answer: "Yes, after course completion you retain lifetime access to downloadable resources." },
  { question: "Can I gift a course to someone?", answer: "Yes, we have a 'Gift a Course' option for friends and family." },
  { question: "How often are new courses added?", answer: "We add new courses every month based on learner demand and language trends." },
  { question: "Do you have corporate training programs?", answer: "Yes, we offer corporate packages for businesses that want to upskill employees." }
];

export default function Faqs() {
  const [openIndex, setOpenIndex] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);

  const filteredFaqs = faqs.filter((faq) =>
    faq.question.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <section className="min-h-screen w-full bg-gradient-to-br from-indigo-100 via-purple-50 to-pink-100 px-6 py-16">
      {/* Hero Section */}
      <div className="text-center max-w-3xl mx-auto mb-10">
        <motion.h1
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-5xl font-extrabold text-gray-800"
        >
          Frequently Asked Questions
        </motion.h1>
        <p className="text-lg text-gray-700 mt-4">
          Find quick answers to the most common questions about our platform.
        </p>
      </div>

      {/* Search Bar */}
      <div className="max-w-3xl mx-auto mb-8">
        <input
          type="text"
          placeholder="Search for a question..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="w-full px-4 py-3 rounded-xl bg-white/70 backdrop-blur-md outline-none shadow-md"
        />
      </div>

      {/* FAQ Section */}
      <div className="max-w-3xl mx-auto backdrop-blur-md bg-white/70 rounded-3xl shadow-lg p-6 sm:p-10 space-y-4">
        {filteredFaqs.length > 0 ? (
          filteredFaqs.map((faq, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="border-b border-gray-300 last:border-none pb-4"
            >
              {/* Question */}
              <button
                className="w-full flex justify-between items-center text-left"
                onClick={() => setOpenIndex(openIndex === index ? null : index)}
              >
                <span className="text-lg font-semibold text-gray-800">
                  {faq.question}
                </span>
                <motion.div
                  animate={{ rotate: openIndex === index ? 180 : 0 }}
                  transition={{ duration: 0.3 }}
                >
                  <ChevronDown className="text-gray-600" />
                </motion.div>
              </button>

              {/* Answer */}
              <AnimatePresence>
                {openIndex === index && (
                  <motion.p
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: "auto" }}
                    exit={{ opacity: 0, height: 0 }}
                    transition={{ duration: 0.3 }}
                    className="text-gray-600 mt-3 pl-1"
                  >
                    {faq.answer}
                  </motion.p>
                )}
              </AnimatePresence>
            </motion.div>
          ))
        ) : (
          <p className="text-center text-gray-600">No matching FAQs found.</p>
        )}
      </div>

      {/* Still have questions */}
      <div className="text-center mt-10">
        <button
          onClick={() => setIsModalOpen(true)}
          className="px-6 py-3 rounded-full bg-indigo-600 text-white font-semibold hover:bg-indigo-700 hover:shadow-lg transition"
        >
          Still have questions? Ask Us
        </button>
      </div>

      {/* Modal */}
      <AnimatePresence>
        {isModalOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 flex items-center justify-center bg-black/50 backdrop-blur-sm z-50"
          >
            <motion.div
              initial={{ scale: 0.9 }}
              animate={{ scale: 1 }}
              exit={{ scale: 0.9 }}
              className="bg-white rounded-2xl shadow-xl p-8 w-full max-w-md relative"
            >
              {/* Close button */}
              <button
                className="absolute top-4 right-4 text-gray-600 hover:text-gray-900"
                onClick={() => setIsModalOpen(false)}
              >
                <X />
              </button>

              <h2 className="text-2xl font-bold text-gray-800 mb-6 text-center">
                Ask Your Question
              </h2>

              <form className="space-y-4">
                <input
                  type="text"
                  placeholder="Your Name"
                  className="w-full px-4 py-3 rounded-xl bg-gray-100 outline-none"
                  required
                />
                <input
                  type="email"
                  placeholder="Your Email"
                  className="w-full px-4 py-3 rounded-xl bg-gray-100 outline-none"
                  required
                />
                <textarea
                  rows="4"
                  placeholder="Describe your question"
                  className="w-full px-4 py-3 rounded-xl bg-gray-100 outline-none"
                  required
                ></textarea>

                <button
                  type="submit"
                  className="w-full flex items-center justify-center bg-indigo-600 text-white font-semibold py-3 rounded-xl hover:bg-indigo-700 transition"
                >
                  <Send className="mr-2" size={18} /> Submit
                </button>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
