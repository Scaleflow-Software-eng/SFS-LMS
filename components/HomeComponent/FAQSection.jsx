"use client";

import React, { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Contact_Support_PopUp_Form from "../PopUpForm/Contact_Support_PopUp_Form";

const FAQSection = () => {
  const [openIndex, setOpenIndex] = useState(null);
  const [showSupport, setShowSupport] = useState(false);
  const handleSubmit = () => setShowSupport(false);

  const faqs = [
    {
      question: "What languages can I learn?",
      answer:
        "We offer comprehensive courses in over 15 languages including Spanish, French, German, Italian, Portuguese, Japanese, Korean, Mandarin Chinese, Arabic, Russian, Dutch, Swedish, and more. Each language course includes speaking, listening, reading, and writing components with native speaker audio.",
    },
    {
      question: "How much does it cost?",
      answer:
        "Our pricing is flexible to fit your needs. To know more about our subscription plans and classes, please contact us.",
    },
    {
      question: "Do you offer certification?",
      answer:
        "Yes! We provide internationally recognized certificates upon course completion. Our certificates are aligned with the Common European Framework of Reference (CEFR) standards and are accepted by many universities and employers worldwide.",
    },
    {
      question: "Can I learn on mobile?",
      answer:
        "Absolutely! You can seamlessly sync your progress across all devices - start a lesson on your computer and finish it on your phone. Offline mode is also available for learning on the go.",
    },
    {
      question: "Do you offer refunds?",
      answer:
        "We offer a 15-day money-back guarantee for all subscription plans. If you're not satisfied with your learning experience within the first 30 days, we'll provide a full refund, no questions asked.",
    },
    {
      question: "Do you offer group classes?",
      answer:
        "Yes! We offer live group classes with certified instructors for all skill levels. Group classes has limited students to ensure personalized attention. Classes are scheduled throughout the week to accommodate different time zones and schedules.",
    },
  ];

  const toggleFAQ = (index) => {
    setOpenIndex(openIndex === index ? null : index);
  };

  return (
    <motion.section
      initial={{ opacity: 0 }}
      whileInView={{ opacity: 1 }}
      viewport={{ once: true, margin: "-100px" }}
      transition={{ duration: 0.6 }}
      className="py-12 sm:py-16 lg:py-20 bg-gray-50"
    >
      
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="text-center mb-8 sm:mb-12"
        >
          
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-gray-900 mb-3 sm:mb-4">
            Frequently Asked Questions
          </h2>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto">
            Find answers to common questions about <span className="font-semibold text-gray-800">My Language Guru</span>
          </p>
        </motion.div>

        <div className="space-y-3 sm:space-y-4">
          {faqs.map((faq, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden transition-all duration-200 hover:shadow-md"
            >
              <button
                onClick={() => toggleFAQ(index)}
                className="w-full text-left flex items-center justify-between p-4 sm:p-6 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-inset transition-colors duration-150 hover:bg-gray-50"
                aria-expanded={openIndex === index}
                aria-controls={`faq-answer-${index}`}
              >
                <span className="font-medium text-gray-900 text-base sm:text-lg pr-4">
                  {faq.question}
                </span>
                <motion.span
                  animate={{ rotate: openIndex === index ? 45 : 0 }}
                  transition={{ duration: 0.2 }}
                  className="text-2xl font-light text-gray-400 flex-shrink-0"
                >
                  +
                </motion.span>
              </button>

              <AnimatePresence>
                {openIndex === index && (
                  <motion.div
                    id={`faq-answer-${index}`}
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.3, ease: "easeInOut" }}
                    className="overflow-hidden"
                  >
                    <div className="px-4 sm:px-6 pb-4 sm:pb-6 pt-0">
                      <div className="border-t border-gray-100 pt-4">
                        <motion.p
                          initial={{ y: -10, opacity: 0 }}
                          animate={{ y: 0, opacity: 1 }}
                          transition={{ delay: 0.1 }}
                          className="text-gray-700 text-sm sm:text-base leading-relaxed"
                        >
                          {faq.answer}
                        </motion.p>
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          ))}
        </div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, delay: 0.3 }}
          className="mt-8 sm:mt-12 text-center"
        >
          <p className="text-gray-600 text-sm sm:text-base mb-4">
            Still have questions?
          </p>
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            className="inline-flex items-center px-6 py-3 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700 transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
            onClick={() => setShowSupport(true)}
          >
            Contact Support
          </motion.button>

          <Contact_Support_PopUp_Form
            show={showSupport}
            handleClose={() => setShowSupport(false)}
            onSubmit={handleSubmit}
          />
        </motion.div>
      </div>
    </motion.section>
  );
};

export default FAQSection;
