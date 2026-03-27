"use client";
import React, { useEffect } from "react";
import { motion } from "framer-motion";
import HeroSection from "./HomeComponent/HeroSection";
import PopularCourses from "./HomeComponent/PopularCourses";
import AnimatedStatsSection from "./HomeComponent/AnimatedStatsSection";
import CourseSegment from "./HomeComponent/CourseSegment";
import TakeOwnLessons from "./HomeComponent/TakeOwnLessons";
import ExpertTutors from "./HomeComponent/ExpertTutors";
import FounderSection from "./HomeComponent/FounderSection";
import WhyChooseUs from "./HomeComponent/WhyChooseUs";
import FAQSection from "./HomeComponent/FAQSection";
import Footer from "./Common/Footer";
import SuccessStories from "./HomeComponent/SuccessStories";
import Header from "./Common/Header";
import CertificatePath from "./HomeComponent/CertificationPath";
import SpokesThink from "./HomeComponent/SpokesThink";
import MeetFounder from "./HomeComponent/MeetFounder";
import JoinUs_Popup_Form from "../components/PopUpForm/JoinUs_PopUp_Form";

// Section wrapper: fade-in when in view (Contact Support is opened from FAQSection)
const AnimatedSection = ({ children }) => {
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        duration: 0.6,
        staggerChildren: 0.2,
        delayChildren: 0.1,
      },
    },
  };

  return (
    <motion.div
      className="section-wrapper"
      variants={containerVariants}
      initial="hidden"
      whileInView="visible"
      viewport={{
        once: true, // Only trigger once for better performance
        amount: 0.2,
        margin: "-50px 0px",
      }}
    >
      {children}
    </motion.div>
  );
};

const LanguageHomepage = () => {
  useEffect(() => {
    // Simple smooth scrolling
    document.documentElement.style.scrollBehavior = "smooth";

    return () => {
      document.documentElement.style.scrollBehavior = "auto";
      document.body.style.overflowX = "auto";
    };
  }, []);

  const globalVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        duration: 0.6,
        staggerChildren: 0.1,
      },
    },
  };

  return (
    <>
      {/* Simple Fixed Header */}
    <Header />

      <motion.div
        className="min-h-screen bg-white"
        variants={globalVariants}
        initial="hidden"
        animate="visible"
        style={{ paddingTop: "0px" }}
      >

        <AnimatedSection>
          <HeroSection />
        </AnimatedSection>

        <AnimatedSection>
          <PopularCourses />
        </AnimatedSection>

        <AnimatedSection>
          <AnimatedStatsSection />
        </AnimatedSection>

        <AnimatedSection>
          <CourseSegment />
        </AnimatedSection>

        <AnimatedSection>
          <TakeOwnLessons />
        </AnimatedSection>

        <AnimatedSection>
          <ExpertTutors />
        </AnimatedSection>

        <AnimatedSection>
          <SuccessStories />
        </AnimatedSection>

        <AnimatedSection>
          <FounderSection />
        </AnimatedSection>

        <AnimatedSection>
          <WhyChooseUs />
        </AnimatedSection>

        <AnimatedSection>
          <MeetFounder />
        </AnimatedSection>

        <AnimatedSection>
          <CertificatePath />
        </AnimatedSection>

        <AnimatedSection>
          <SpokesThink />
        </AnimatedSection>

        <AnimatedSection>
          <FAQSection />
        </AnimatedSection>

        <JoinUs_Popup_Form />

        <AnimatedSection>
          <Footer />
        </AnimatedSection>
      </motion.div>
    </>
  );
};

export default LanguageHomepage;
