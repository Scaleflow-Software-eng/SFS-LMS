"use client";
import React, { useState, useEffect, useRef } from "react";
import { X, ChevronLeft, ChevronRight, Play, Check, BookOpen, Video, Headphones, MessageCircle, Award, Users, Zap, Download, Globe, Star, Clock, Target, TrendingUp, FileText, Mic, Calendar } from "lucide-react";

const MandarinVideos = [
  { id: 1, title: "Mandarin A1 Complete Course Preview", thumbnail: "/assets/lesson.png", url: "https://www.youtube.com/embed/ScMzIvxBSi4", duration: "12:45" },
  { id: 2, title: "Mandarin Pronunciation Masterclass", thumbnail: "/assets/expertlearningimg.jpg", url: "https://www.youtube.com/embed/ScMzIvxBSi4", duration: "15:30" },
  { id: 3, title: "Real Mandarin Conversations", thumbnail: "/assets/selflearningimg.jpg", url: "https://www.youtube.com/embed/ScMzIvxBSi4", duration: "10:20" },
];

const freeResources = [
  { icon: BookOpen, title: "Mandarin Grammar Guide", description: "Complete A1-B1 grammar reference PDF", size: "2.5 MB", downloads: "15,234" },
  { icon: Headphones, title: "Pronunciation Audio Pack", description: "50 essential sounds with native speakers", size: "45 MB", downloads: "12,847" },
  { icon: FileText, title: "Vocabulary Flashcards", description: "1000+ most common Mandarin words", size: "1.8 MB", downloads: "18,956" },
  { icon: Video, title: "Free Starter Lessons", description: "5 video lessons to get you started", size: "Video Series", downloads: "9,432" },
];

const testimonials = [
  { id: 1, name: "Priya Sharma", feedback: "I cleared my TEF Canada with CLB 7 in all sections! The speaking practice sessions were incredibly helpful.", avatar: "/assets/profilepic.jpeg", result: "TEF Canada - CLB 7", location: "Mumbai" },
  { id: 2, name: "Rahul Verma", feedback: "From zero knowledge to B2 in 8 months. Now working in Paris! Best investment I ever made.", avatar: "/assets/malefaculty.png", result: "DELF B2 Certified", location: "Bangalore" },
  { id: 3, name: "Anjali Patel", feedback: "The course structure is perfect for working professionals. I studied 1 hour daily and achieved my goals.", avatar: "/assets/femalefaculty.png", result: "TCF 450+", location: "Delhi" },
];

const courseModules = [
  {
    icon: Video,
    title: "200+ HD Video Lessons",
    description: "Comprehensive lessons from A1 to C1 level with native Mandarin instructors covering grammar, vocabulary, and real-world scenarios.",
    value: "₹35,000"
  },
  {
    icon: Headphones,
    title: "Exclusive Mandarin Podcast",
    description: "Weekly podcast series featuring authentic conversations, cultural insights, and pronunciation drills for improving listening skills.",
    value: "₹8,000"
  },
  {
    icon: BookOpen,
    title: "50+ Interactive eBooks",
    description: "Downloadable workbooks, verb conjugation guides, idiom collections, and cultural reference materials.",
    value: "₹15,000"
  },
  {
    icon: MessageCircle,
    title: "AI Speaking Partner",
    description: "Practice conversations 24/7 with intelligent AI that corrects pronunciation, grammar, and provides instant feedback.",
    value: "₹18,000"
  },
  {
    icon: Users,
    title: "Private Learning Community",
    description: "Join 5,000+ active learners for daily practice, language exchange, study groups, and peer support.",
    value: "₹10,000"
  },
  {
    icon: Globe,
    title: "Virtual Immersion Sessions",
    description: "Live virtual classrooms simulating real Mandarin environments - cafés, markets, offices, and social situations.",
    value: "₹12,000"
  },
  {
    icon: Award,
    title: "Complete Exam Prep",
    description: "Specialized modules for DELF, DALF, TCF, and TEF with 20+ full-length mock tests and expert feedback.",
    value: "₹25,000"
  },
  {
    icon: Zap,
    title: "4000+ Practice Exercises",
    description: "Interactive quizzes, speaking prompts, writing tasks, and gamified challenges with instant AI grading.",
    value: "₹12,000"
  }
];

const bonuses = [
  { title: "100 Mandarin Short Stories (A1-C1)", description: "Graded reading materials with audio narration and comprehension quizzes", value: "₹8,000" },
  { title: "Business Mandarin Masterclass", description: "Professional vocabulary, email templates, presentation skills, and interview prep", value: "₹15,000" },
  { title: "Weekly Live Coaching Sessions", description: "Group coaching with expert instructors every week for personalized guidance", value: "₹20,000" },
  { title: "Mandarin for Travel Module", description: "Essential phrases, cultural etiquette, and survival Mandarin for travelers", value: "₹6,000" },
  { title: "Lifetime Access + Updates", description: "All future content, course improvements, and new modules included forever", value: "Priceless" }
];

const courseHighlights = [
  { icon: Target, text: "Structured A1 to C1 curriculum", color: "from-blue-500 to-blue-600" },
  { icon: Clock, text: "Self-paced learning", color: "from-purple-500 to-purple-600" },
  { icon: Award, text: "Certification included", color: "from-green-500 to-green-600" },
  { icon: Users, text: "Live doubt clearing", color: "from-orange-500 to-orange-600" },
  { icon: TrendingUp, text: "90% success rate", color: "from-pink-500 to-pink-600" },
  { icon: Download, text: "Offline access", color: "from-indigo-500 to-indigo-600" },
];

const faqs = [
  { question: "What levels does this Mandarin course cover?", answer: "Our comprehensive program covers all CEFR levels from complete beginner (A1) to advanced (C1). This includes general Mandarin, exam preparation (DELF/DALF/TCF/TEF), business Mandarin, and conversational modules." },
  { question: "Is this suitable for complete beginners?", answer: "Absolutely! 60% of our students start with zero Mandarin knowledge. We begin with the basics - alphabet, pronunciation, simple greetings - and gradually build your skills systematically." },
  { question: "How long will it take to become fluent?", answer: "With consistent practice (1-2 hours daily), most students reach conversational fluency (B1) in 6-9 months. Complete beginners typically achieve B2 level in 12-18 months. The course is self-paced, so you control the speed." },
  { question: "Will I get certification?", answer: "Yes! You receive a course completion certificate for each level. Additionally, our exam prep modules prepare you thoroughly for official certifications like DELF, DALF, TCF, and TEF Canada." },
  { question: "Can I access the course on mobile?", answer: "Yes! The entire course is mobile-optimized. Access lessons, exercises, and resources on any device - smartphone, tablet, laptop, or desktop. Download content for offline learning too." },
  { question: "Are there live classes or just recorded videos?", answer: "Both! You get 200+ recorded video lessons available 24/7, PLUS weekly live group coaching sessions with native Mandarin instructors for doubt clearing and speaking practice." },
  { question: "What makes this different from other Mandarin courses?", answer: "Our unique blend includes: AI-powered speaking practice, exam-specific preparation, active community support, cultural immersion content, and lifetime access. You don't just learn Mandarin - you actually speak it confidently." },
  { question: "Is there a refund policy?", answer: "Yes! We offer a 30-day money-back guarantee. If you're not completely satisfied with the course quality, request a full refund within 30 days - no questions asked." },
  { question: "How do I access the free resources?", answer: "Simply enter your email above and click download. You'll receive instant access to all free materials including grammar guides, vocabulary lists, pronunciation audio packs, and starter video lessons." },
  { question: "Will this help me with Mandarin immigration (Canada/France)?", answer: "Absolutely! Our TCF and TEF preparation modules are specifically designed for immigration requirements. Many students have successfully achieved CLB 7+ for Canadian immigration." }
];

const Mandarin = () => {
  const [activeVideo, setActiveVideo] = useState(null);
  const [faqOpenIndex, setFaqOpenIndex] = useState(null);
  const [carouselIndex, setCarouselIndex] = useState(0);
  const [email, setEmail] = useState("");
  const [downloadSuccess, setDownloadSuccess] = useState(false);
  const carouselRef = useRef();

  useEffect(() => {
    const interval = setInterval(() => {
      setCarouselIndex(prev => (prev + 1) % testimonials.length);
    }, 5000);
    return () => clearInterval(interval);
  }, []);

  const handlePrev = () => setCarouselIndex(prev => (prev - 1 + testimonials.length) % testimonials.length);
  const handleNext = () => setCarouselIndex(prev => (prev + 1) % testimonials.length);

  const handleDownload = (e) => {
    e.preventDefault();
    if (email) {
      setDownloadSuccess(true);
      setTimeout(() => setDownloadSuccess(false), 5000);
      setEmail("");
    }
  };

  return (
    <main className="bg-gray-50 relative">
      {/* Hero Section - Enhanced */}
      <section className="relative bg-gradient-to-br from-blue-600 via-indigo-600 to-purple-700 text-white py-20 overflow-hidden">
        {/* Background Pattern */}
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-20 left-10 w-72 h-72 bg-white rounded-full blur-3xl"></div>
          <div className="absolute bottom-20 right-10 w-96 h-96 bg-pink-300 rounded-full blur-3xl"></div>
        </div>

        <div className="max-w-7xl mx-auto px-6 relative z-10">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            {/* Left Content */}
            <div>
              <div className="inline-flex items-center gap-2 px-4 py-2 bg-white/20 backdrop-blur-sm rounded-full mb-6">
                <Star className="w-4 h-4 text-yellow-300" fill="currentColor" />
                <span className="text-sm font-semibold">Rated 4.9/5 by 5,000+ Students</span>
              </div>

              <h1 className="text-4xl md:text-5xl lg:text-6xl font-extrabold mb-6 leading-tight">
                Master Mandarin from<br />
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-yellow-300 to-pink-300">A1 to C1 Level</span>
              </h1>

              <p className="text-lg md:text-xl text-blue-100 mb-8 leading-relaxed">
                Complete online Mandarin course with live classes, AI practice partner, exam preparation (DELF/TCF/TEF), and lifetime access. Perfect for beginners to advanced learners.
              </p>

              {/* Course Highlights Grid */}
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mb-8">
                {courseHighlights.map((item, idx) => (
                  <div key={idx} className="flex items-center gap-2 text-sm">
                    <div className={`w-8 h-8 rounded-lg bg-gradient-to-br ${item.color} flex items-center justify-center flex-shrink-0`}>
                      <item.icon className="w-4 h-4" />
                    </div>
                    <span className="text-white/90">{item.text}</span>
                  </div>
                ))}
              </div>

              {/* CTA Buttons */}
              <div className="flex flex-col sm:flex-row gap-4 mb-8">
                <button className="px-8 py-4 bg-white text-blue-600 rounded-xl font-bold shadow-xl hover:shadow-2xl hover:scale-105 transition-all text-lg">
                  Enroll Now - ₹24,999 →
                </button>
                <button 
                  onClick={() => document.getElementById('free-resources').scrollIntoView({ behavior: 'smooth' })}
                  className="px-8 py-4 bg-white/10 backdrop-blur-sm border-2 border-white text-white rounded-xl font-semibold hover:bg-white/20 transition-all text-lg"
                >
                  <Download className="w-5 h-5 inline mr-2" />
                  Get Free Resources
                </button>
              </div>

              {/* Trust Indicators */}
              <div className="flex flex-wrap items-center gap-6 text-sm">
                <div className="flex items-center gap-2">
                  <Check className="w-5 h-5 text-green-300" />
                  <span>30-Day Money Back</span>
                </div>
                <div className="flex items-center gap-2">
                  <Check className="w-5 h-5 text-green-300" />
                  <span>Lifetime Access</span>
                </div>
                <div className="flex items-center gap-2">
                  <Check className="w-5 h-5 text-green-300" />
                  <span>Certificate Included</span>
                </div>
              </div>
            </div>

            {/* Right Content - Course Stats */}
            <div className="relative">
              <div className="bg-white/10 backdrop-blur-lg rounded-3xl p-8 border border-white/20 shadow-2xl">
                <h3 className="text-2xl font-bold mb-6">Course at a Glance</h3>
                
                <div className="space-y-4 mb-8">
                  <div className="flex justify-between items-center pb-4 border-b border-white/20">
                    <span className="text-blue-100">Total Video Lessons</span>
                    <span className="text-2xl font-bold">200+</span>
                  </div>
                  <div className="flex justify-between items-center pb-4 border-b border-white/20">
                    <span className="text-blue-100">Practice Exercises</span>
                    <span className="text-2xl font-bold">4,000+</span>
                  </div>
                  <div className="flex justify-between items-center pb-4 border-b border-white/20">
                    <span className="text-blue-100">Course Duration</span>
                    <span className="text-2xl font-bold">12 Months</span>
                  </div>
                  <div className="flex justify-between items-center pb-4 border-b border-white/20">
                    <span className="text-blue-100">Live Sessions/Month</span>
                    <span className="text-2xl font-bold">4</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-blue-100">Students Enrolled</span>
                    <span className="text-2xl font-bold">5,000+</span>
                  </div>
                </div>

                <div className="bg-gradient-to-r from-yellow-400 to-orange-400 rounded-xl p-6 text-gray-900">
                  <div className="text-sm font-semibold mb-1">Limited Time Offer</div>
                  <div className="text-3xl font-extrabold mb-2">₹24,999</div>
                  <div className="text-sm line-through opacity-70 mb-3">Regular Price: ₹1,35,000</div>
                  <div className="text-xs font-medium">Save ₹1,10,001 (81% OFF) - Offer ends soon!</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Free Resources Section */}
      <section id="free-resources" className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-12">
            <div className="inline-block px-4 py-2 bg-green-100 text-green-700 rounded-full font-semibold mb-4">
              100% Free - No Credit Card Required
            </div>
            <h2 className="text-4xl font-bold text-gray-900 mb-4">Download Free Mandarin Learning Resources</h2>
            <p className="text-gray-600 text-lg max-w-2xl mx-auto">
              Get instant access to our complete Mandarin starter pack worth ₹5,000 - absolutely free!
            </p>
          </div>

          {/* Email Form */}
          <form onSubmit={handleDownload} className="max-w-2xl mx-auto mb-12">
            <div className="flex flex-col sm:flex-row gap-4">
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter your email to download free resources"
                className="flex-1 px-6 py-4 rounded-xl border-2 border-gray-300 focus:border-blue-500 focus:outline-none text-gray-900"
                required
              />
              <button
                type="submit"
                className="px-8 py-4 bg-gradient-to-r from-green-500 to-teal-600 text-white font-bold rounded-xl shadow-lg hover:shadow-xl hover:scale-105 transition-all whitespace-nowrap"
              >
                <Download className="w-5 h-5 inline mr-2" />
                Download Now
              </button>
            </div>
            {downloadSuccess && (
              <div className="mt-4 p-4 bg-green-100 border border-green-400 text-green-700 rounded-lg text-center">
                ✓ Resources sent to your email! Check your inbox.
              </div>
            )}
          </form>

          {/* Free Resources Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {freeResources.map((resource, idx) => (
              <div 
                key={idx}
                className="bg-gradient-to-br from-gray-50 to-white rounded-2xl p-6 border-2 border-gray-200 hover:border-blue-400 hover:shadow-xl transition-all"
              >
                <div className="w-14 h-14 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-xl flex items-center justify-center mb-4">
                  <resource.icon className="w-7 h-7 text-white" />
                </div>
                <h3 className="text-lg font-bold text-gray-900 mb-2">{resource.title}</h3>
                <p className="text-gray-600 text-sm mb-3">{resource.description}</p>
                <div className="flex items-center justify-between text-xs text-gray-500">
                  <span>{resource.size}</span>
                  <span>{resource.downloads} downloads</span>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-12 text-center">
            <p className="text-gray-600 mb-4">Want the complete course with live classes and certification?</p>
            <button className="px-8 py-3 bg-blue-600 text-white rounded-xl font-semibold hover:bg-blue-700 transition-all">
              View Full Course Details →
            </button>
          </div>
        </div>
      </section>

      {/* What's Inside - Course Modules */}
      <section className="py-20 bg-gradient-to-br from-blue-50 to-indigo-50">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-gray-900 mb-4">Complete Mandarin Learning System</h2>
            <p className="text-gray-600 text-lg mb-2">Everything you need to master Mandarin in one place</p>
            <p className="text-2xl font-bold text-blue-600">Total Value: ₹1,35,000 | Your Investment: ₹24,999 (Save 81%)</p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
            {courseModules.map((module, idx) => (
              <div 
                key={idx}
                className="bg-white rounded-2xl shadow-lg p-6 hover:shadow-2xl transition-all border-2 border-transparent hover:border-blue-300"
              >
                <div className="w-14 h-14 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-xl flex items-center justify-center mb-4">
                  <module.icon className="text-white w-7 h-7" />
                </div>
                <h3 className="text-lg font-bold text-gray-900 mb-2">{module.title}</h3>
                <p className="text-gray-600 text-sm mb-3 leading-relaxed">{module.description}</p>
                <div className="text-blue-600 font-bold text-sm">Value: {module.value}</div>
              </div>
            ))}
          </div>

          {/* Bonuses */}
          <div className="bg-white rounded-3xl shadow-2xl p-8 border-4 border-yellow-200">
            <div className="text-center mb-8">
              <div className="inline-block px-4 py-2 bg-yellow-400 text-gray-900 font-bold rounded-full mb-4">
                🎁 LIMITED TIME BONUSES
              </div>
              <h3 className="text-3xl font-bold text-gray-900 mb-2">Get These Premium Bonuses FREE</h3>
              <p className="text-gray-600">Additional ₹49,000 worth of resources included when you enroll today!</p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {bonuses.map((bonus, idx) => (
                <div key={idx} className="flex items-start gap-4 p-5 bg-gradient-to-r from-yellow-50 to-orange-50 rounded-xl border-2 border-yellow-200">
                  <div className="flex-shrink-0 w-10 h-10 bg-gradient-to-br from-yellow-400 to-orange-500 rounded-full flex items-center justify-center">
                    <Check className="text-white w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="font-bold text-gray-900 mb-1">{bonus.title}</h4>
                    <p className="text-gray-600 text-sm mb-2">{bonus.description}</p>
                    <div className="text-orange-600 font-bold text-sm">Worth: {bonus.value}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Video Previews */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-6">
          <h2 className="text-4xl font-bold text-center text-gray-900 mb-4">Preview Our Lessons</h2>
          <p className="text-center text-gray-600 mb-12">Watch free sample lessons to see our teaching style</p>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
            {MandarinVideos.map(video => (
              <div 
                key={video.id} 
                className="relative cursor-pointer group rounded-2xl overflow-hidden shadow-xl hover:shadow-2xl transition-all hover:-translate-y-2"
                onClick={() => setActiveVideo(video.url)}
              >
                <div className="relative h-56 bg-gradient-to-br from-blue-200 to-indigo-300">
                  <div className="absolute top-3 right-3 px-2 py-1 bg-black/70 text-white text-xs rounded-md">
                    {video.duration}
                  </div>
                  <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                    <div className="w-16 h-16 bg-white rounded-full flex items-center justify-center">
                      <Play className="text-blue-600 w-8 h-8 ml-1" fill="currentColor" />
                    </div>
                  </div>
                </div>
                <div className="p-5 bg-white">
                  <h4 className="text-gray-900 font-bold mb-3">{video.title}</h4>
                  <button className="w-full px-4 py-2.5 rounded-lg bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-medium shadow-lg hover:shadow-xl transition">
                    Watch Free Preview
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-20 bg-gradient-to-br from-indigo-50 to-purple-50">
        <div className="max-w-7xl mx-auto px-6">
          <h2 className="text-4xl font-bold text-center text-gray-900 mb-4">Success Stories from Indian Students</h2>
          <p className="text-center text-gray-600 mb-12">Join thousands who achieved their Mandarin language goals</p>
          <div className="relative overflow-hidden rounded-2xl">
            <div className="flex transition-transform duration-700 ease-in-out" style={{ transform: `translateX(-${carouselIndex * 100}%)` }} ref={carouselRef}>
              {testimonials.map(t => (
                <div key={t.id} className="min-w-full px-4">
                  <div className="bg-white p-8 md:p-10 rounded-2xl shadow-xl">
                    <div className="flex flex-col md:flex-row items-center gap-6">
                      <div className="flex-shrink-0 w-24 h-24 bg-gradient-to-br from-blue-200 to-purple-200 rounded-full overflow-hidden">
                        <div className="w-full h-full flex items-center justify-center text-3xl font-bold text-blue-600">
                          {t.name.charAt(0)}
                        </div>
                      </div>
                      <div className="flex-grow text-center md:text-left">
                        <div className="flex justify-center md:justify-start text-yellow-400 text-xl mb-3">
                          {[...Array(5)].map((_, i) => (
                            <Star key={i} className="w-5 h-5" fill="currentColor" />
                          ))}
                        </div>
                        <p className="text-gray-700 italic text-lg mb-4 leading-relaxed">"{t.feedback}"</p>
                        <div className="flex flex-col md:flex-row md:items-center md:justify-between">
                          <div>
                            <h4 className="text-gray-900 font-bold text-xl">{t.name}</h4>
                            <p className="text-blue-600 font-semibold">{t.result}</p>
                            <p className="text-gray-500 text-sm">{t.location}</p>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
            <button 
              className="absolute top-1/2 left-4 transform -translate-y-1/2 bg-white rounded-full p-3 shadow-xl hover:bg-gray-50 transition z-10" 
              onClick={handlePrev}
            >
              <ChevronLeft className="w-6 h-6 text-gray-700" />
            </button>
            <button 
              className="absolute top-1/2 right-4 transform -translate-y-1/2 bg-white rounded-full p-3 shadow-xl hover:bg-gray-50 transition z-10" 
              onClick={handleNext}
            >
              <ChevronRight className="w-6 h-6 text-gray-700" />
            </button>
          </div>
          <div className="mt-12 text-center">
            <button className="px-12 py-4 rounded-xl text-white font-bold shadow-2xl bg-gradient-to-r from-green-500 to-teal-600 hover:scale-105 transition-all text-lg">
              Join 5,000+ Successful Students →
            </button>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="py-20 bg-white max-w-5xl mx-auto px-6">
        <h2 className="text-4xl font-bold text-center text-gray-900 mb-4">Frequently Asked Questions</h2>
        <p className="text-center text-gray-600 mb-12">Everything you need to know about the course</p>
        <div className="space-y-4">
          {faqs.map((faq, idx) => (
            <div 
              key={idx} 
              className="bg-gray-50 rounded-xl shadow-md overflow-hidden cursor-pointer hover:shadow-lg transition-all border-2 border-transparent hover:border-blue-300"
              onClick={() => setFaqOpenIndex(faqOpenIndex === idx ? null : idx)}
            >
              <div className="flex justify-between items-center p-6">
                <h4 className="font-bold text-gray-900 text-lg pr-4">{faq.question}</h4>
                <span 
                  className="text-blue-600 text-2xl font-bold flex-shrink-0 transition-transform"
                  style={{ transform: faqOpenIndex === idx ? 'rotate(45deg)' : 'rotate(0deg)' }}
                >
                  +
                </span>
              </div>
              {faqOpenIndex === idx && (
                <div className="px-6 pb-6">
                  <p className="text-gray-700 leading-relaxed">{faq.answer}</p>
                </div>
              )}
            </div>
          ))}
        </div>
      </section>

      {/* Pricing Section */}
      <section className="py-20 bg-gradient-to-br from-gray-900 via-blue-900 to-indigo-900 text-white">
        <div className="max-w-5xl mx-auto px-6">
          <div className="text-center mb-12">
            <h2 className="text-4xl lg:text-5xl font-extrabold mb-4">Ready to Master Mandarin?</h2>
            <p className="text-xl text-blue-200">One-time investment, lifetime of opportunities</p>
          </div>

          <div className="bg-white/10 backdrop-blur-lg rounded-3xl p-8 md:p-12 border-2 border-white/20 shadow-2xl">
            <div className="grid md:grid-cols-2 gap-8 mb-8">
              <div>
                <h3 className="text-2xl font-bold mb-6">What You Get:</h3>
                <div className="space-y-3">
                  <div className="flex items-start gap-3">
                    <Check className="w-6 h-6 text-green-400 flex-shrink-0 mt-1" />
                    <span>200+ HD video lessons (A1 to C1)</span>
                  </div>
                  <div className="flex items-start gap-3">
                    <Check className="w-6 h-6 text-green-400 flex-shrink-0 mt-1" />
                    <span>4,000+ interactive exercises</span>
                  </div>
                  <div className="flex items-start gap-3">
                    <Check className="w-6 h-6 text-green-400 flex-shrink-0 mt-1" />
                    <span>AI-powered speaking partner</span>
                  </div>
                  <div className="flex items-start gap-3">
                    <Check className="w-6 h-6 text-green-400 flex-shrink-0 mt-1" />
                    <span>Weekly live coaching sessions</span>
                  </div>
                  <div className="flex items-start gap-3">
                    <Check className="w-6 h-6 text-green-400 flex-shrink-0 mt-1" />
                    <span>Complete exam prep (DELF/TCF/TEF)</span>
                  </div>
                  <div className="flex items-start gap-3">
                    <Check className="w-6 h-6 text-green-400 flex-shrink-0 mt-1" />
                    <span>Private learning community access</span>
                  </div>
                  <div className="flex items-start gap-3">
                    <Check className="w-6 h-6 text-green-400 flex-shrink-0 mt-1" />
                    <span>All bonuses worth ₹49,000</span>
                  </div>
                  <div className="flex items-start gap-3">
                    <Check className="w-6 h-6 text-green-400 flex-shrink-0 mt-1" />
                    <span>Lifetime access + future updates</span>
                  </div>
                  <div className="flex items-start gap-3">
                    <Check className="w-6 h-6 text-green-400 flex-shrink-0 mt-1" />
                    <span>Course completion certificate</span>
                  </div>
                </div>
              </div>

              <div className="bg-gradient-to-br from-yellow-400 to-orange-500 rounded-2xl p-8 text-gray-900">
                <div className="text-center">
                  <div className="text-sm font-bold mb-2 uppercase tracking-wide">Limited Time Offer</div>
                  <div className="text-5xl md:text-6xl font-extrabold mb-3">₹24,999</div>
                  <div className="text-lg line-through opacity-75 mb-4">Regular Price: ₹1,35,000</div>
                  <div className="bg-white/20 backdrop-blur rounded-lg p-4 mb-6">
                    <div className="text-2xl font-bold mb-1">Save ₹1,10,001</div>
                    <div className="text-sm font-semibold">That's 81% OFF!</div>
                  </div>
                  
                  <div className="space-y-3 text-sm font-medium mb-6">
                    <div className="flex items-center justify-center gap-2">
                      <Check className="w-5 h-5" />
                      <span>One-time payment</span>
                    </div>
                    <div className="flex items-center justify-center gap-2">
                      <Check className="w-5 h-5" />
                      <span>No monthly subscription</span>
                    </div>
                    <div className="flex items-center justify-center gap-2">
                      <Check className="w-5 h-5" />
                      <span>30-day money-back guarantee</span>
                    </div>
                  </div>

                  <div className="bg-red-600 text-white px-4 py-2 rounded-lg mb-4 font-semibold text-sm">
                    ⏰ Offer expires in 48 hours!
                  </div>
                </div>
              </div>
            </div>

            <button className="w-full px-12 py-5 rounded-xl bg-gradient-to-r from-green-500 to-teal-600 text-white font-bold shadow-2xl hover:scale-[1.02] transition-all text-xl">
              Enroll Now & Start Learning Immediately →
            </button>

            <p className="text-center mt-6 text-blue-200 text-sm">
              ✓ Instant access to all materials ✓ Study on any device ✓ Risk-free 30-day guarantee
            </p>
          </div>

          {/* Payment Options */}
          <div className="mt-12 text-center">
            <p className="text-blue-200 mb-4">Flexible payment options available:</p>
            <div className="flex flex-wrap justify-center gap-4 text-sm">
              <div className="bg-white/10 backdrop-blur px-6 py-3 rounded-lg">
                💳 Credit/Debit Cards
              </div>
              <div className="bg-white/10 backdrop-blur px-6 py-3 rounded-lg">
                🏦 Net Banking
              </div>
              <div className="bg-white/10 backdrop-blur px-6 py-3 rounded-lg">
                📱 UPI/Wallets
              </div>
              <div className="bg-white/10 backdrop-blur px-6 py-3 rounded-lg">
                💰 EMI Available
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Final Trust Section */}
      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-6">
          <div className="grid md:grid-cols-3 gap-8 text-center">
            <div className="p-6">
              <div className="w-16 h-16 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-full flex items-center justify-center mx-auto mb-4">
                <Users className="w-8 h-8 text-white" />
              </div>
              <h3 className="text-2xl font-bold text-gray-900 mb-2">5,000+</h3>
              <p className="text-gray-600">Active Students</p>
            </div>
            <div className="p-6">
              <div className="w-16 h-16 bg-gradient-to-br from-green-500 to-teal-600 rounded-full flex items-center justify-center mx-auto mb-4">
                <Award className="w-8 h-8 text-white" />
              </div>
              <h3 className="text-2xl font-bold text-gray-900 mb-2">90%</h3>
              <p className="text-gray-600">Exam Success Rate</p>
            </div>
            <div className="p-6">
              <div className="w-16 h-16 bg-gradient-to-br from-purple-500 to-pink-600 rounded-full flex items-center justify-center mx-auto mb-4">
                <Star className="w-8 h-8 text-white" />
              </div>
              <h3 className="text-2xl font-bold text-gray-900 mb-2">4.9/5</h3>
              <p className="text-gray-600">Average Rating</p>
            </div>
          </div>
        </div>
      </section>

      {/* Video Modal */}
      {activeVideo && (
        <div 
          className="fixed inset-0 bg-black/90 flex items-center justify-center z-50 p-4" 
          onClick={() => setActiveVideo(null)}
        >
          <div 
            className="relative w-full max-w-5xl bg-white rounded-2xl overflow-hidden shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <button 
              className="absolute top-4 right-4 z-10 bg-white rounded-full p-2 shadow-lg hover:bg-gray-100 transition" 
              onClick={() => setActiveVideo(null)}
            >
              <X size={24} className="text-gray-700" />
            </button>
            <div className="aspect-video">
              <iframe 
                src={activeVideo} 
                title="Video Preview" 
                width="100%" 
                height="100%" 
                className="rounded-2xl" 
                allowFullScreen 
              />
            </div>
          </div>
        </div>
      )}

      {/* Sticky Bottom CTA */}
      {/* <div className="fixed bottom-6 right-6 z-40 hidden lg:block">
        <button className="px-8 py-4 rounded-full bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-bold shadow-2xl hover:scale-105 transition-all flex items-center gap-2">
          <Zap className="w-5 h-5" />
          Enroll Now - ₹24,999
        </button>
      </div> */}

      {/* Mobile Sticky CTA */}
      {/* <div className="fixed bottom-0 left-0 right-0 z-40 lg:hidden bg-white border-t-2 border-gray-200 shadow-2xl p-4">
        <button className="w-full px-6 py-4 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-bold shadow-lg flex items-center justify-center gap-2">
          <Zap className="w-5 h-5" />
          Enroll Now - ₹24,999
        </button>
      </div> */}
    </main>
  );
};

export default Mandarin;