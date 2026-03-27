"use client";
import React, { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, ChevronLeft, ChevronRight, Play, Check, BookOpen, Video, Headphones, MessageCircle, Award, Users, Zap, Download, Globe, Target, FileCheck, Brain, Clock } from "lucide-react";

const previewVideos = [
  { id: 1, title: "DELF B2 Speaking Mock Test", thumbnail: "/assets/lesson.png", url: "https://www.youtube.com/embed/ScMzIvxBSi4" },
  { id: 2, title: "DALF C1 Writing Strategy", thumbnail: "/assets/expertlearningimg.jpg", url: "https://www.youtube.com/embed/ScMzIvxBSi4" },
  { id: 3, title: "Listening Comprehension Tips", thumbnail: "/assets/selflearningimg.jpg", url: "https://www.youtube.com/embed/ScMzIvxBSi4" },
];

const testimonials = [
  { id: 1, name: "Emma B.", feedback: "I scored 87/100 on DELF B2 after just 8 weeks! The mock exams were incredibly accurate and the feedback was invaluable.", avatar: "/assets/profilepic.jpeg", result: "DELF B2 - 87/100" },
  { id: 2, name: "Thomas M.", feedback: "Passed DALF C1 on my first attempt! The structured approach and native speaker practice made all the difference.", avatar: "/assets/malefaculty.png", result: "DALF C1 Certified" },
  { id: 3, name: "Marie L.", feedback: "From B1 to C1 in 6 months! The personalized study plan and expert tutors helped me achieve my immigration goals.", avatar: "/assets/femalefaculty.png", result: "DALF C1 - 92/100" },
];

const courseModules = [
  {
    icon: Target,
    title: "Complete Exam Breakdown",
    description: "Detailed analysis of every section: reading, writing, listening, and speaking. Know exactly what examiners expect at each level (A1-C2).",
    value: "$397"
  },
  {
    icon: Video,
    title: "150+ Strategy Video Lessons",
    description: "Expert techniques for each exam task, time management tips, and proven methods to maximize your score in every section.",
    value: "$497"
  },
  {
    icon: FileCheck,
    title: "25+ Full-Length Mock Exams",
    description: "Complete practice tests for DELF A1-B2 and DALF C1-C2 with automatic grading, detailed corrections, and performance analytics.",
    value: "$597"
  },
  {
    icon: MessageCircle,
    title: "Speaking Practice with Natives",
    description: "Weekly 1-on-1 sessions with certified examiners. Get real exam feedback, pronunciation coaching, and confidence building.",
    value: "$897"
  },
  {
    icon: Brain,
    title: "AI Writing Corrector",
    description: "Submit unlimited essays and get instant feedback on grammar, vocabulary, structure, and exam criteria. Track your progress over time.",
    value: "$297"
  },
  {
    icon: Headphones,
    title: "500+ Listening Exercises",
    description: "Authentic audio materials at all levels. Practice with different accents, speeds, and contexts exactly like the real exam.",
    value: "$197"
  },
  {
    icon: BookOpen,
    title: "Comprehensive Study Guides",
    description: "PDF workbooks for each level with grammar reviews, vocabulary lists, exam strategies, and sample answers.",
    value: "$247"
  },
  {
    icon: Users,
    title: "Study Group & Community",
    description: "Connect with exam candidates worldwide. Daily study challenges, language exchange partners, and peer motivation.",
    value: "$147"
  }
];

const bonuses = [
  { title: "300+ Grammar Exercises", description: "Targeted practice for common exam grammar topics", value: "$147" },
  { title: "Vocabulary Master Lists (A1-C2)", description: "Thematic word lists with audio, examples, and flashcards", value: "$97" },
  { title: "Production Écrite Templates", description: "Proven structures for letters, essays, and reports", value: "$127" },
  { title: "48-Hour Exam Bootcamp", description: "Intensive last-minute prep course with expert coaching", value: "$497" },
  { title: "Lifetime Access & Updates", description: "All future content, exam updates, and improvements included", value: "Priceless" }
];

const promises = [
  "Pass DELF/DALF on your first attempt with confidence",
  "Score 15-20 points higher than self-study candidates",
  "Master all 4 exam skills: reading, writing, listening, speaking",
  "Get personalized feedback from certified examiners",
  "Access materials anytime, anywhere on any device",
  "Guaranteed improvement or your money back"
];

const examLevels = [
  { level: "A1", name: "DELF A1", description: "Basic user - Elementary level", duration: "8 weeks", difficulty: "Beginner" },
  { level: "A2", name: "DELF A2", description: "Basic user - Pre-intermediate", duration: "10 weeks", difficulty: "Beginner" },
  { level: "B1", name: "DELF B1", description: "Independent user - Intermediate", duration: "12 weeks", difficulty: "Intermediate" },
  { level: "B2", name: "DELF B2", description: "Independent user - Upper intermediate", duration: "16 weeks", difficulty: "Intermediate" },
  { level: "C1", name: "DALF C1", description: "Proficient user - Advanced", duration: "20 weeks", difficulty: "Advanced" },
  { level: "C2", name: "DALF C2", description: "Proficient user - Mastery", duration: "24 weeks", difficulty: "Advanced" }
];

const faqs = [
  { question: "Which DELF/DALF level should I take?", answer: "We provide a free placement test to determine your current level. Generally: A1-A2 for beginners, B1-B2 for intermediate learners, and C1-C2 for advanced students. Our course covers all levels with personalized study paths." },
  { question: "How is this different from free online resources?", answer: "While free resources exist, our program offers structured preparation, expert feedback on your speaking and writing, realistic mock exams with official grading criteria, and proven strategies that have helped thousands pass. You also get access to certified examiners who know exactly what the jury looks for." },
  { question: "Can I prepare for multiple levels at once?", answer: "Yes! Many students prepare for B1 and B2 simultaneously, or B2 and C1. Our platform allows you to access materials for all levels, and we recommend targeting the level you're most confident about while practicing the next level up." },
  { question: "How long does it take to prepare?", answer: "It depends on your starting level and target. Most students need 8-12 weeks for DELF levels and 16-20 weeks for DALF. We provide personalized study plans based on your availability and exam date." },
  { question: "Do you provide official certificates?", answer: "We prepare you for official DELF/DALF exams administered by Alliance Française and other certified centers. Upon course completion, you receive our certificate of preparation, but you must register separately for the official exam at an authorized center." },
  { question: "What if I fail the exam?", answer: "We're so confident in our program that we offer a pass guarantee. If you complete all modules, practice tests, and attend coaching sessions but don't pass, we'll provide 3 months of additional coaching free of charge until you succeed." },
  { question: "Are the mock exams exactly like the real test?", answer: "Yes! Our mock exams are created by former DELF/DALF examiners and follow the exact format, timing, and difficulty of official tests. Many students report that our practice tests were even harder than the real exam." },
  { question: "Can I get a refund if I change my mind?", answer: "Absolutely! We offer a 30-day money-back guarantee. If you're not satisfied with the course for any reason, contact us within 30 days for a full refund—no questions asked." }
];

const DALFDELF = () => {
  const [activeVideo, setActiveVideo] = useState(null);
  const [faqOpenIndex, setFaqOpenIndex] = useState(null);
  const [carouselIndex, setCarouselIndex] = useState(0);
  const [selectedLevel, setSelectedLevel] = useState("B2");
  const carouselRef = useRef();

  useEffect(() => {
    const interval = setInterval(() => {
      setCarouselIndex(prev => (prev + 1) % testimonials.length);
    }, 5000);
    return () => clearInterval(interval);
  }, []);

  const handlePrev = () => setCarouselIndex(prev => (prev - 1 + testimonials.length) % testimonials.length);
  const handleNext = () => setCarouselIndex(prev => (prev + 1) % testimonials.length);

  return (
    <main className="bg-gray-50 relative">
      {/* Hero */}
      <section className="bg-gradient-to-br from-indigo-900 via-purple-900 to-pink-900 py-24 text-center relative overflow-hidden">
        {/* Animated Background */}
        <div className="absolute inset-0">
          <motion.div
            className="absolute top-20 left-20 w-96 h-96 bg-cyan-500/20 rounded-full blur-[120px]"
            animate={{ x: [0, 50, 0], y: [0, 30, 0] }}
            transition={{ duration: 20, repeat: Infinity, ease: "easeInOut" }}
          />
          <motion.div
            className="absolute bottom-20 right-20 w-96 h-96 bg-purple-500/20 rounded-full blur-[120px]"
            animate={{ x: [0, -50, 0], y: [0, -30, 0] }}
            transition={{ duration: 20, repeat: Infinity, ease: "easeInOut" }}
          />
        </div>

        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="max-w-5xl mx-auto px-6 relative z-10"
        >
          <div className="inline-block px-5 py-2.5 bg-gradient-to-r from-yellow-400 to-orange-500 text-white text-sm font-bold rounded-full mb-6 shadow-xl">
            🏆 Official DELF/DALF Exam Preparation
          </div>
          <h1 className="text-5xl lg:text-7xl font-black text-white mb-6 leading-tight">
            Pass <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-pink-400">DELF & DALF</span><br />With Confidence
          </h1>
          <p className="text-white/90 text-xl max-w-3xl mx-auto mb-8 leading-relaxed">
            The most comprehensive DELF/DALF preparation course online. Get expert coaching, 25+ realistic mock exams, personalized feedback, and guaranteed success—all levels A1 to C2.
          </p>
          
          <div className="flex flex-col sm:flex-row gap-4 justify-center items-center mb-10">
            <motion.button
              className="px-10 py-5 rounded-2xl text-white font-bold shadow-2xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:scale-105 transition text-lg"
              whileTap={{ scale: 0.97 }}
            >
              Start Your Preparation →
            </motion.button>
            <motion.button
              className="px-10 py-5 rounded-2xl text-white font-bold border-2 border-white/30 backdrop-blur-sm hover:bg-white/10 transition text-lg"
              whileTap={{ scale: 0.97 }}
            >
              Take Free Placement Test
            </motion.button>
          </div>

          <div className="flex flex-wrap justify-center gap-6 text-sm text-white/80">
            <div className="flex items-center gap-2">
              <Check className="text-green-400 w-5 h-5" />
              <span>Pass Guarantee</span>
            </div>
            <div className="flex items-center gap-2">
              <Check className="text-green-400 w-5 h-5" />
              <span>30-Day Money Back</span>
            </div>
            <div className="flex items-center gap-2">
              <Check className="text-green-400 w-5 h-5" />
              <span>Expert Examiners</span>
            </div>
            <div className="flex items-center gap-2">
              <Check className="text-green-400 w-5 h-5" />
              <span>All Levels (A1-C2)</span>
            </div>
          </div>
        </motion.div>
      </section>

      {/* Exam Levels Selection */}
      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-12">
            <h2 className="text-4xl font-bold text-gray-900 mb-4">Choose Your Target Level</h2>
            <p className="text-gray-600 text-lg">Not sure? Take our free placement test to find out</p>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
            {examLevels.map((exam, idx) => (
              <motion.div
                key={exam.level}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.1 }}
                whileHover={{ y: -5 }}
                onClick={() => setSelectedLevel(exam.level)}
                className={`cursor-pointer p-6 rounded-2xl border-2 transition-all ${
                  selectedLevel === exam.level
                    ? 'border-indigo-600 bg-gradient-to-br from-indigo-50 to-purple-50 shadow-xl'
                    : 'border-gray-200 bg-white hover:border-indigo-300 hover:shadow-lg'
                }`}
              >
                <div className={`text-3xl font-black mb-2 ${
                  selectedLevel === exam.level ? 'text-indigo-600' : 'text-gray-900'
                }`}>
                  {exam.level}
                </div>
                <div className="text-sm font-bold text-gray-900 mb-1">{exam.name}</div>
                <div className="text-xs text-gray-600 mb-3">{exam.description}</div>
                <div className="flex items-center gap-2 text-xs text-gray-500">
                  <Clock className="w-3 h-3" />
                  <span>{exam.duration}</span>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* What You'll Achieve */}
      <section className="py-16 bg-gradient-to-br from-gray-50 to-blue-50">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-12">
            <h2 className="text-4xl font-bold text-gray-900 mb-4">Your Success is Guaranteed</h2>
            <p className="text-gray-600 text-lg">Join 15,000+ successful DELF/DALF candidates</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {promises.map((promise, idx) => (
              <motion.div 
                key={idx}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.1 }}
                className="bg-white rounded-2xl shadow-lg p-6 flex items-start gap-4 hover:shadow-xl transition border border-gray-100"
              >
                <div className="flex-shrink-0 w-10 h-10 bg-gradient-to-br from-green-400 to-emerald-600 rounded-xl flex items-center justify-center shadow-lg">
                  <Check className="text-white w-6 h-6" />
                </div>
                <p className="text-gray-800 font-semibold leading-relaxed">{promise}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Complete Course Breakdown */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-gray-900 mb-4">Everything You Need to Pass</h2>
            <p className="text-gray-600 text-lg mb-2">Complete DELF/DALF Preparation System</p>
            <p className="text-gray-900 text-lg">Total Value: <span className="text-3xl font-black text-indigo-600">$3,277</span></p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
            {courseModules.map((module, idx) => (
              <motion.div 
                key={idx}
                initial={{ opacity: 0, scale: 0.9 }}
                whileInView={{ opacity: 1, scale: 1 }}
                transition={{ delay: idx * 0.1 }}
                whileHover={{ y: -10 }}
                className="bg-gradient-to-br from-white to-indigo-50 rounded-2xl shadow-xl p-6 border border-indigo-100 hover:shadow-2xl transition"
              >
                <div className="w-16 h-16 bg-gradient-to-br from-indigo-600 to-purple-600 rounded-2xl flex items-center justify-center mb-4 shadow-lg">
                  <module.icon className="text-white w-8 h-8" />
                </div>
                <h3 className="text-xl font-bold text-gray-900 mb-3">{module.title}</h3>
                <p className="text-gray-600 text-sm mb-4 leading-relaxed">{module.description}</p>
                <div className="text-indigo-600 font-black text-lg">Value: {module.value}</div>
              </motion.div>
            ))}
          </div>

          {/* Exclusive Bonuses */}
          <div className="bg-gradient-to-br from-indigo-900 to-purple-900 rounded-3xl shadow-2xl p-10 border-4 border-yellow-400">
            <div className="text-center mb-10">
              <h3 className="text-4xl font-black text-white mb-3">🎁 Limited-Time Bonuses</h3>
              <p className="text-white/90 text-lg">Enroll today and get these premium resources FREE</p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {bonuses.map((bonus, idx) => (
                <motion.div 
                  key={idx}
                  initial={{ opacity: 0, x: -20 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  transition={{ delay: idx * 0.1 }}
                  className="flex items-start gap-4 p-6 bg-white/10 backdrop-blur-sm rounded-2xl border border-white/20"
                >
                  <div className="flex-shrink-0 w-12 h-12 bg-gradient-to-br from-yellow-400 to-orange-500 rounded-xl flex items-center justify-center shadow-lg">
                    <Award className="text-white w-6 h-6" />
                  </div>
                  <div>
                    <h4 className="font-bold text-white text-lg mb-2">{bonus.title}</h4>
                    <p className="text-white/80 text-sm mb-2 leading-relaxed">{bonus.description}</p>
                    <div className="text-yellow-400 font-bold">Worth: {bonus.value}</div>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Video Previews */}
      <section className="py-20 bg-gradient-to-br from-gray-50 to-purple-50">
        <div className="max-w-7xl mx-auto px-6">
          <h2 className="text-4xl font-bold text-center text-gray-900 mb-4">See Inside the Course</h2>
          <p className="text-center text-gray-600 mb-12 text-lg">Preview real lessons and mock exam walkthroughs</p>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
            {previewVideos.map(video => (
              <motion.div 
                key={video.id} 
                className="relative cursor-pointer group rounded-2xl overflow-hidden shadow-2xl"
                whileHover={{ y: -10, scale: 1.03 }}
                onClick={() => setActiveVideo(video.url)}
              >
                <div className="relative h-64 bg-gradient-to-br from-indigo-600 to-purple-600">
                  <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                    <motion.div 
                      className="w-20 h-20 bg-white rounded-full flex items-center justify-center"
                      whileHover={{ scale: 1.2 }}
                    >
                      <Play className="text-indigo-600 w-10 h-10 ml-1" fill="currentColor" />
                    </motion.div>
                  </div>
                </div>
                <div className="p-6 bg-white">
                  <h4 className="text-gray-900 font-bold text-lg mb-4">{video.title}</h4>
                  <motion.button
                    className="w-full px-6 py-3 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 text-white font-bold shadow-lg hover:shadow-xl transition"
                    whileTap={{ scale: 0.97 }}
                  >
                    Watch Free Preview
                  </motion.button>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Success Stories */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-6">
          <h2 className="text-4xl font-bold text-center text-gray-900 mb-4">Real Results from Real Students</h2>
          <p className="text-center text-gray-600 mb-12 text-lg">15,000+ students have passed with our program</p>
          <div className="relative overflow-hidden">
            <div className="flex gap-6 transition-transform duration-700" style={{ transform: `translateX(-${carouselIndex * 100}%)` }} ref={carouselRef}>
              {testimonials.map(t => (
                <motion.div key={t.id} className="min-w-full bg-gradient-to-br from-indigo-50 to-purple-50 p-10 rounded-3xl shadow-2xl border-2 border-indigo-200">
                  <div className="flex flex-col md:flex-row items-center gap-8">
                    <div className="flex-shrink-0 w-32 h-32 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-full p-2 shadow-2xl">
                      <div className="w-full h-full rounded-full bg-white flex items-center justify-center text-4xl">
                        👤
                      </div>
                    </div>
                    <div className="flex-grow text-center md:text-left">
                      <div className="text-yellow-400 text-3xl mb-4">★★★★★</div>
                      <p className="text-gray-800 italic text-xl mb-6 leading-relaxed">"{t.feedback}"</p>
                      <div className="flex flex-col md:flex-row md:items-center md:justify-between">
                        <div>
                          <h4 className="text-gray-900 font-black text-2xl">{t.name}</h4>
                          <p className="text-indigo-600 font-bold text-lg">{t.result}</p>
                        </div>
                      </div>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
            <button className="absolute top-1/2 left-4 transform -translate-y-1/2 bg-white rounded-full p-4 shadow-2xl hover:bg-gray-50 transition" onClick={handlePrev}>
              <ChevronLeft className="w-6 h-6" />
            </button>
            <button className="absolute top-1/2 right-4 transform -translate-y-1/2 bg-white rounded-full p-4 shadow-2xl hover:bg-gray-50 transition" onClick={handleNext}>
              <ChevronRight className="w-6 h-6" />
            </button>
          </div>
          <div className="mt-12 text-center">
            <motion.button
              className="px-14 py-5 rounded-2xl text-white font-bold shadow-2xl bg-gradient-to-r from-green-500 to-emerald-600 hover:scale-105 transition text-xl"
              whileTap={{ scale: 0.97 }}
            >
              Join 15,000+ Successful Candidates →
            </motion.button>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="py-20 bg-gradient-to-br from-gray-50 to-indigo-50 max-w-5xl mx-auto px-6">
        <h2 className="text-4xl font-bold text-center text-gray-900 mb-4">Frequently Asked Questions</h2>
        <p className="text-center text-gray-600 mb-12 text-lg">Everything you need to know about DELF/DALF preparation</p>
        <div className="space-y-4">
          {faqs.map((faq, idx) => (
            <motion.div 
              key={idx} 
              className="bg-white rounded-2xl shadow-lg overflow-hidden cursor-pointer hover:shadow-xl transition border border-gray-200"
              onClick={() => setFaqOpenIndex(faqOpenIndex === idx ? null : idx)}
              whileHover={{ scale: 1.01 }}
            >
              <div className="flex justify-between items-center p-6">
                <h4 className="font-bold text-gray-900 text-lg pr-4">{faq.question}</h4>
                <motion.span 
                  className="text-indigo-600 text-3xl font-bold flex-shrink-0"
                  animate={{ rotate: faqOpenIndex === idx ? 45 : 0 }}
                >
                  +
                </motion.span>
              </div>
              <AnimatePresence>
                {faqOpenIndex === idx && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.3 }}
                  >
                    <p className="text-gray-700 px-6 pb-6 leading-relaxed text-base">{faq.answer}</p>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Final CTA */}
      <section className="py-24 bg-gradient-to-br from-indigo-900 via-purple-900 to-pink-900 text-white relative overflow-hidden">
        <div className="absolute inset-0">
          <motion.div
            className="absolute top-20 left-20 w-96 h-96 bg-cyan-500/20 rounded-full blur-[120px]"
            animate={{ scale: [1, 1.2, 1] }}
            transition={{ duration: 10, repeat: Infinity }}
          />
        </div>
        <div className="max-w-4xl mx-auto px-6 text-center relative z-10">
          <h2 className="text-5xl lg:text-6xl font-black mb-6">Ready to Pass Your DELF/DALF?</h2>
          <p className="text-2xl mb-10 opacity-90">Join today and get instant access + all bonuses worth $3,277</p>
          <div className="bg-white/10 backdrop-blur-lg rounded-3xl p-10 mb-10 border-2 border-white/20">
            <div className="text-yellow-400 text-xl font-bold mb-4">⚡ Limited Time Offer - 70% OFF</div>
            <div className="text-3xl line-through opacity-75 mb-3">$3,277</div>
            <div className="text-7xl font-black mb-4 text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-pink-400">$497</div>
            <div className="text-xl opacity-90">One-time payment • Lifetime access • Pass guarantee</div>
          </div>
          <motion.button
            className="px-16 py-6 rounded-2xl bg-gradient-to-r from-cyan-500 to-blue-600 text-white font-black shadow-2xl hover:scale-105 transition text-2xl"
            whileTap={{ scale: 0.97 }}
          >
            Enroll Now & Guarantee Your Success →
          </motion.button>
          <p className="mt-8 text-lg opacity-90">✓ Instant access ✓ 30-day guarantee ✓ Pass or get 3 months free coaching</p>
        </div>
      </section>

      {/* Video Modal */}
      <AnimatePresence>
        {activeVideo && (
          <motion.div 
            className="fixed inset-0 bg-black/90 backdrop-blur-xl flex items-center justify-center z-50 p-4" 
            initial={{ opacity: 0 }} 
            animate={{ opacity: 1 }} 
            exit={{ opacity: 0 }}
            onClick={() => setActiveVideo(null)}
          >
            <motion.div 
              className="relative w-full max-w-6xl bg-slate-900 rounded-3xl overflow-hidden shadow-2xl border-2 border-white/10"
              initial={{ scale: 0.9, y: 50 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.9, y: 50 }}
              onClick={(e) => e.stopPropagation()}
            >
              <button 
                className="absolute top-6 right-6 z-10 bg-white/10 backdrop-blur-sm rounded-full p-3 shadow-2xl hover:bg-white/20 transition border border-white/20" 
                onClick={() => setActiveVideo(null)}
              >
                <X size={28} className="text-white" />
              </button>
              <div className="aspect-video">
                <iframe 
                  src={activeVideo} 
                  title="Video Preview" 
                  width="100%" 
                  height="100%" 
                  className="rounded-3xl" 
                  allowFullScreen 
                  allow="autoplay"
                />
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Sticky Bottom CTA */}
      <motion.div 
        className="fixed bottom-8 right-8 z-50"
        initial={{ scale: 0, rotate: -180 }}
        animate={{ scale: 1, rotate: 0 }}
        transition={{ delay: 1.5, type: "spring" }}
      >
        <motion.button
          className="px-8 py-4 rounded-full bg-gradient-to-r from-indigo-600 to-purple-600 text-white font-bold shadow-2xl hover:scale-110 transition flex items-center gap-3 border-2 border-white/20"
          whileTap={{ scale: 0.95 }}
          whileHover={{ scale: 1.1, rotate: 5 }}
          animate={{
            boxShadow: [
              "0 20px 60px rgba(99, 102, 241, 0.4)",
              "0 20px 80px rgba(168, 85, 247, 0.6)",
              "0 20px 60px rgba(99, 102, 241, 0.4)"
            ]
          }}
          transition={{
            boxShadow: { duration: 2, repeat: Infinity }
          }}
        >
          <Zap className="w-5 h-5" />
          <span>Enroll Now - $497</span>
        </motion.button>
      </motion.div>

      {/* Trust Badges Section */}
      <section className="py-12 bg-white border-t border-gray-200">
        <div className="max-w-7xl mx-auto px-6">
          <div className="flex flex-wrap justify-center items-center gap-8 opacity-60">
            <div className="text-center">
              <div className="text-3xl font-black text-gray-900">15,000+</div>
              <div className="text-sm text-gray-600">Students Passed</div>
            </div>
            <div className="w-px h-12 bg-gray-300" />
            <div className="text-center">
              <div className="text-3xl font-black text-gray-900">4.9/5</div>
              <div className="text-sm text-gray-600">Average Rating</div>
            </div>
            <div className="w-px h-12 bg-gray-300" />
            <div className="text-center">
              <div className="text-3xl font-black text-gray-900">96%</div>
              <div className="text-sm text-gray-600">Pass Rate</div>
            </div>
            <div className="w-px h-12 bg-gray-300" />
            <div className="text-center">
              <div className="text-3xl font-black text-gray-900">25+</div>
              <div className="text-sm text-gray-600">Mock Exams</div>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
};

export default DALFDELF;