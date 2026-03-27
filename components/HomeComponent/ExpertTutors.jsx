"use client";
import React, { useState } from "react";
import Image from "next/image";
import { motion } from "framer-motion";
import AnimatedSection from "../AnimatedSection";
import FreeTrialForm from "../PopUpForm/Free_Trial_Form";
import { Dialog, DialogContent } from "@/components/ui/dialog";

const ExpertTutorsSection = () => {
  const [showPopup, setShowPopup] = useState(false);
  const tutors = [
    {
      name: "Jasleen",
      subjects: "Teaches: Japenese, English",
      specialization: "Specialization: IELTS Expert",
      image: "/assets/teacher/jasleen.jpeg",
      color: "from-orange-200 to-orange-300",
    },
    {
      name: "Yukta",
      subjects: "Teaches: French, Spanish",
      specialization: "Specialization: DELF/DALF Expert",
      image: "/assets/teacher/yukta.jpeg",
      color: "from-green-200 to-green-300",
    },
    {
      name: "Sabitree",
      subjects: "Teaches: German, Mandarian",
      specialization: "Specialization: Exam Preparation",
      image: "/assets/teacher/sabitree.jpeg",
      color: "from-pink-200 to-pink-300",
    },
    {
      name: "Meera Nair",
      subjects: "Teaches: French, IELTS",
      specialization: "Specialization: TEF/TEF Expert",
      image: "/assets/teacher1.jpg",
      color: "from-rose-200 to-rose-300",
    },
  ];

  const containerVariants = {
    hidden: {},
    visible: {
      transition: {
        staggerChildren: 0.2,
      },
    },
  };

  const tutorVariants = {
    hidden: { opacity: 0, y: 50, scale: 0.9 },
    visible: {
      opacity: 1,
      y: 0,
      scale: 1,
      transition: { duration: 0.6, ease: "easeOut" },
    },
  };

  return (
    <motion.div
      className="bg-gray-50 py-12 sm:py-16 px-4 sm:px-6 lg:px-8 overflow-hidden"
      initial={{ opacity: 0 }}
      whileInView={{ opacity: 1 }}
      viewport={{ once: true }}
      transition={{ duration: 1 }}
    >
      <div className="max-w-7xl mx-auto">
        {/* Header Section */}
        <AnimatedSection direction="up" className="text-center mb-12">
          <div className="flex flex-col sm:flex-row justify-center items-center gap-4 sm:gap-0 mb-6">
            <motion.h2
              className="text-2xl sm:text-3xl md:text-4xl font-bold text-gray-900 text-center sm:text-left"
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.8 }}
            >
              Learn from the Best: My Language Guru&apos;s Expert Tutors
            </motion.h2>
            <motion.div
              className="ml-4"
              initial={{ opacity: 0, scale: 0 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, delay: 0.3 }}
              whileHover={{
                scale: 1.1,
                rotate: 360,
                transition: { duration: 0.5 },
              }}
            >
              <div className="w-16 h-16 bg-gradient-to-br from-blue-400 to-blue-600 rounded-full flex items-center justify-center shadow-lg">
                <span className="text-xs font-bold text-white">
                  ASK
                  <br />
                  EXPERTS
                </span>
              </div>
            </motion.div>
          </div>
          <motion.p
            className="text-gray-600 text-lg max-w-4xl mx-auto leading-relaxed"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8, delay: 0.2 }}
          >
            Elevate your language skills with our expert tutors. Benefit from
            personalized instruction, tailored feedback, and interactive
            learning experiences designed to accelerate your progress and
            achieve your language goals.
          </motion.p>
        </AnimatedSection>

        {/* Tutors Grid */}
        <motion.div
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 sm:gap-8 mb-10 sm:mb-12"
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.2 }}
        >
          {tutors.map((tutor, index) => (
            <motion.div
              key={index}
              className="text-center group"
              variants={tutorVariants}
              whileHover={{
                y: -10,
                scale: 1.05,
                transition: { duration: 0.3 },
              }}
            >
              {/* Tutor Image */}
              <motion.div
                className="w-32 h-32 sm:w-40 sm:h-40 mx-auto mb-3 sm:mb-4 rounded-full overflow-hidden bg-gray-200 relative ring-4 ring-white shadow-lg flex items-center justify-center"
                whileHover={{
                  boxShadow: "0 20px 40px rgba(0,0,0,0.15)",
                  scale: 1.05,
                }}
                transition={{ duration: 0.3 }}
              >
                <Image
                  src={tutor.image}
                  alt={tutor.name}
                  fill
                  className="object-cover"
                />
              </motion.div>

              {/* Tutor Details */}
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 + index * 0.1 }}
              >
                <h3 className="text-lg sm:text-xl font-semibold text-gray-900 mb-2 group-hover:text-blue-600 transition-colors duration-300">
                  {tutor.name}
                </h3>
              </motion.div>
            </motion.div>
          ))}
        </motion.div>

        {/* Book Sessions Button */}
        <AnimatedSection direction="up" className="text-center">
          {/* Make sure setShowPopup(true) is fired directly on button click so Dialog opens FreeTrialForm */}
          <motion.button
            className="bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 px-8 rounded-lg transition-all duration-300 relative overflow-hidden group"
            whileHover={{
              scale: 1.05,
              boxShadow: "0 15px 35px rgba(37, 99, 235, 0.3)",
            }}
            whileTap={{ scale: 0.98 }}
            onClick={() => setShowPopup(true)}
          >
            <div className="absolute inset-0 bg-white opacity-0 group-hover:opacity-20 transition-all duration-300" />
            <span className="relative z-10">Book Your Free Sessions</span>
          </motion.button>
        </AnimatedSection>
      </div>

      {/* Free Trial Form Dialog */}
      <Dialog open={showPopup} onOpenChange={setShowPopup}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <FreeTrialForm onClose={() => setShowPopup(false)} />
        </DialogContent>
      </Dialog>
    </motion.div>
  );
};

export default ExpertTutorsSection;
