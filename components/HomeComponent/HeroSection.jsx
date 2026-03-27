"use client";
import React, { useState, useEffect } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import { Sparkles, Users, Globe, Award, Play, ArrowRight, Check } from "lucide-react";
import { useRouter } from "next/navigation";
import FreeResources from "@/components/Resources/FreeResources";
import Free_Trial_Form from "@/components/PopUpForm/Free_Trial_Form";

const HeroSection = () => {
  const [showFreeTrialPopup, setShowFreeTrialPopup] = useState(false);
  const [currentLanguage, setCurrentLanguage] = useState(0);
  const { scrollY } = useScroll();
  const router = useRouter();

  const opacity = useTransform(scrollY, [0, 800], [1, 0]);
  const scale = useTransform(scrollY, [0, 800], [1, 0.95]);
  const y = useTransform(scrollY, [0, 800], [0, -50]);

  const languages = [
    { name: "Spanish", flag: "🇪🇸", learners: "100+" },
    { name: "French", flag: "🇫🇷", learners: "200+" },
    { name: "Japanese", flag: "🇯🇵", learners: "100+" },
    { name: "German", flag: "🇩🇪", learners: "100+" },
    { name: "Mandarin", flag: "🇨🇳", learners: "100+" }
  ];

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentLanguage((prev) => (prev + 1) % languages.length);
    }, 3000);
    return () => clearInterval(interval);
  }, []);

  const stats = [
    { icon: Users, value: "5K+", label: "Active Learners" },
    { icon: Globe, value: "12+", label: "Languages" },
    { icon: Award, value: "98%", label: "Success Rate" }
  ];

  const features = [
    "AI-Powered Learning",
    "C2 Certified Native Tutors",
    "Certificate Programs"
  ];

  return (
    <>
      <section className="relative min-h-screen overflow-hidden bg-gradient-to-br from-slate-50 via-blue-50 to-purple-50">
        {/* Simplified Background */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          {/* Static Gradient Orbs */}
          <div className="absolute -top-40 -right-40 w-[500px] h-[500px] bg-gradient-to-br from-blue-400/20 to-purple-400/20 rounded-full blur-3xl" />
          <div className="absolute -bottom-40 -left-40 w-[500px] h-[500px] bg-gradient-to-tr from-indigo-400/20 to-pink-400/20 rounded-full blur-3xl" />
          <div className="absolute top-1/2 left-1/2 w-[300px] h-[300px] bg-gradient-to-r from-purple-400/15 to-blue-400/15 rounded-full blur-3xl" />

          {/* Subtle Grid Pattern */}
          <div className="absolute inset-0 opacity-[0.03]">
            <div
              className="absolute inset-0"
              style={{
                backgroundImage: `radial-gradient(circle at 2px 2px, rgba(99, 102, 241, 0.4) 1px, transparent 0)`,
                backgroundSize: "40px 40px"
              }}
            />
          </div>
        </div>

        {/* Main Content */}
        <motion.div
          style={{ opacity, scale, y }}
          className="relative z-10 max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 xl:px-10 2xl:px-12 pt-20 sm:pt-24 md:pt-28 lg:pt-32 pb-8 sm:pb-12 lg:pb-16"
        >
          <div className="grid lg:grid-cols-2 gap-6 sm:gap-8 lg:gap-12 xl:gap-16 items-center">
            {/* Left Content */}
            <div className="space-y-4 sm:space-y-6 lg:space-y-8 order-2 lg:order-1">
              {/* Badge */}
              {/* <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/80 backdrop-blur-sm border border-blue-200/50 shadow-sm">
                <Sparkles className="w-4 h-4 text-blue-600" />
                <span className="text-sm font-semibold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                  #1 Language Learning Platform
                </span>
              </div> */}

              {/* Main Headline */}
              <div className="space-y-3 sm:space-y-4">
                <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl xl:text-7xl 2xl:text-8xl font-black leading-[1.1] text-gray-900">
                  <span className="block">Master Languages</span>
                  <span className="relative inline-block mt-1 sm:mt-2">
                    <span className="bg-gradient-to-r from-blue-600 via-purple-600 to-indigo-600 bg-clip-text text-transparent">
                      Effortlessly
                    </span>
                    <div className="absolute -bottom-0.5 sm:-bottom-1 md:-bottom-2 left-0 right-0 h-1.5 sm:h-2 md:h-3 bg-gradient-to-r from-blue-400/30 via-purple-400/30 to-indigo-400/30 rounded-full blur-sm" />
                  </span>
                </h1>
                <p className="text-base sm:text-lg md:text-xl text-gray-700 font-semibold">
                  {/* Learn French, German, Spanish & more with <span className="text-gray-900">My Language Guru</span> (MLG) */}
                </p>

                {/* Language Display */}
                <div className="h-8 sm:h-10 md:h-12 flex items-center">
                  <div className="flex items-center gap-2 sm:gap-3 text-sm sm:text-base md:text-lg">
                    <span className="text-2xl sm:text-3xl md:text-4xl">
                      {languages[currentLanguage].flag}
                    </span>
                    <div className="flex flex-col sm:flex-row sm:items-center sm:gap-2">
                      <span className="font-bold text-gray-800 text-sm sm:text-base md:text-lg">
                        Learn {languages[currentLanguage].name}
                      </span>
                      {/* <span className="text-gray-500 text-xs sm:text-sm md:text-base">
                        • {languages[currentLanguage]} learners
                      </span> */}
                    </div>
                  </div>
                </div>
              </div>

              {/* Description */}
              <p className="text-sm sm:text-base md:text-lg lg:text-xl text-gray-600 leading-relaxed max-w-2xl">
                Transform your language learning journey with <span className="font-semibold text-gray-800">My Language Guru</span> — personalized courses, 
                expert guidance, and cutting-edge AI technology. Start speaking confidently 
                in weeks, not years.
              </p>

              {/* CTA Buttons */}
              <div className="flex flex-col sm:flex-row gap-2.5 sm:gap-3 md:gap-4">
                <button 
                  onClick={() => router.push("/resources")}
                  className="relative w-full sm:w-auto px-5 sm:px-6 md:px-8 py-2.5 sm:py-3 md:py-4 bg-gradient-to-r from-blue-600 to-purple-600 text-white font-bold rounded-lg sm:rounded-xl md:rounded-2xl shadow-xl shadow-blue-500/30 hover:shadow-2xl hover:shadow-blue-500/40 transition-all duration-300 flex items-center justify-center gap-2 sm:gap-3 text-sm sm:text-base"
                >
                  <span>Start Learning Free</span>
                  <ArrowRight className="w-4 h-4 sm:w-5 sm:h-5" />
                </button>

                <button
                  onClick={() => setShowFreeTrialPopup(true)}
                  className="w-full sm:w-auto px-5 sm:px-6 md:px-8 py-2.5 sm:py-3 md:py-4 bg-white/90 backdrop-blur-sm border-2 border-gray-200 text-gray-700 font-bold rounded-lg sm:rounded-xl md:rounded-2xl hover:border-blue-500 hover:text-blue-600 hover:bg-blue-50/80 transition-all duration-300 flex items-center justify-center gap-2 sm:gap-3 shadow-lg hover:shadow-xl text-sm sm:text-base"
                >
                  <Play className="w-4 h-4 sm:w-5 sm:h-5" />
                  <span>Free Trial</span>
                </button>
              </div>

              {/* Feature Pills */}
              {/* <div className="flex flex-wrap gap-2 sm:gap-2.5 md:gap-3">
                {features.map((feature, i) => (
                  <div
                    key={i}
                    className="flex items-center gap-1.5 sm:gap-2 px-2.5 sm:px-3 md:px-4 py-1 sm:py-1.5 md:py-2 bg-white/90 backdrop-blur-sm border border-gray-200/80 rounded-full shadow-sm hover:shadow-md transition-all duration-300"
                  >
                    <Check className="w-3 h-3 sm:w-3.5 md:w-4 text-green-500 flex-shrink-0" />
                    <span className="text-[10px] sm:text-xs md:text-sm font-medium text-gray-700 whitespace-nowrap">{feature}</span>
                  </div>
                ))}
              </div> */}

              {/* Stats */}
              <div className="grid grid-cols-3 gap-2 sm:gap-3 md:gap-4 pt-3 sm:pt-4">
                {stats.map((stat, i) => (
                  <div
                    key={i}
                    className="text-center p-2.5 sm:p-3 md:p-4 bg-white/70 backdrop-blur-sm rounded-lg sm:rounded-xl border border-gray-200/60 shadow-sm hover:shadow-lg transition-all duration-300"
                  >
                    <stat.icon className="w-4 h-4 sm:w-5 sm:h-5 md:w-6 md:h-6 text-blue-600 mx-auto mb-1 sm:mb-1.5 md:mb-2" />
                    <div className="text-lg sm:text-xl md:text-2xl font-bold text-gray-900 leading-tight">
                      {stat.value}
                    </div>
                    <div className="text-[9px] sm:text-[10px] md:text-xs text-gray-600 font-medium mt-0.5 sm:mt-1 leading-tight">{stat.label}</div>
                  </div>
                ))}
              </div>
            </div>

            {/* Right Content - Video */}
            <div className="relative order-1 lg:order-2 mb-4 sm:mb-6 lg:mb-0">
              <div className="inline-flex items-center gap-2 sm:gap-3 px-3 sm:px-4 md:px-5 py-1.5 sm:py-2 md:py-2.5 rounded-full bg-white/90 backdrop-blur-sm border border-blue-200/60 shadow-lg mb-3 sm:mb-4">
                <div className="relative w-2 h-2 sm:w-2.5 sm:h-2.5 bg-green-500 rounded-full flex-shrink-0">
                  <div className="absolute inset-0 bg-green-500 rounded-full animate-ping opacity-75" />
                </div>
                <span className="text-blue-700 text-[10px] sm:text-xs md:text-sm font-semibold">
                  Join 5K+ learners on My Language Guru
                </span>
              </div>

              <div className="relative rounded-xl sm:rounded-2xl md:rounded-3xl overflow-hidden shadow-2xl hover:shadow-3xl transition-shadow duration-300">
                {/* Video Container */}
                <div className="relative aspect-[4/3] sm:aspect-[16/10] lg:aspect-[4/3] bg-gradient-to-br from-blue-100 to-purple-100">
                  <video
                    src="/assets/herosectionvid.mp4"
                    autoPlay
                    loop
                    muted
                    playsInline
                    preload="metadata"
                    className="absolute inset-0 w-full h-full object-cover"
                  />

                  {/* Gradient Overlay */}
                  <div className="absolute inset-0 bg-gradient-to-br from-blue-500/10 via-transparent to-purple-500/10" />

                  {/* Decorative Frame */}
                  <div className="absolute inset-0 rounded-xl sm:rounded-2xl md:rounded-3xl border-2 sm:border-3 md:border-4 border-white/20" />
                </div>

                {/* Floating Decorations */}
                <div className="hidden sm:block absolute -top-2 md:-top-4 -right-2 md:-right-4 w-5 h-5 sm:w-6 sm:h-6 md:w-8 md:h-8 bg-yellow-400 rounded-full z-10 shadow-lg" />
                <div className="hidden sm:block absolute -bottom-2 md:-bottom-4 -left-2 md:-left-4 w-4 h-4 sm:w-5 sm:h-5 md:w-6 md:h-6 bg-blue-400 rounded-full z-10 shadow-lg" />

                {/* Glow Effect */}
                <div className="absolute -inset-0.5 bg-gradient-to-r from-blue-500 to-purple-500 rounded-xl sm:rounded-2xl md:rounded-3xl blur-lg sm:blur-xl md:blur-2xl opacity-20 -z-10" />
              </div>
            </div>
          </div>
        </motion.div>

        {/* Bottom Wave Separator */}
        <div className="absolute bottom-0 left-0 right-0 pointer-events-none">
          <svg viewBox="0 0 1440 120" className="w-full h-auto" preserveAspectRatio="none">
            <path
              fill="white"
              d="M0,64L48,69.3C96,75,192,85,288,80C384,75,480,53,576,48C672,43,768,53,864,58.7C960,64,1056,64,1152,58.7C1248,53,1344,43,1392,37.3L1440,32L1440,120L1392,120C1344,120,1248,120,1152,120C1056,120,960,120,864,120C768,120,672,120,576,120C480,120,384,120,288,120C192,120,96,120,48,120L0,120Z"
            />
          </svg>
        </div>
      </section>

      {/* Free Trial Popup */}
      {showFreeTrialPopup && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4"
          onClick={() => setShowFreeTrialPopup(false)}
        >
          <div
            onClick={e => e.stopPropagation()}
            className="bg-white rounded-2xl p-4 sm:p-8 max-w-md w-full shadow-2xl flex items-center justify-center"
          >
            <Free_Trial_Form onSubmit={() => setShowFreeTrialPopup(false)} />
          </div>
        </div>
      )}
    </>
  );
};

export default HeroSection;