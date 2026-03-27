"use client";
import React from "react";
import Header from "@/components/Common/Header";
import Footer from '@/components/Common/Footer';
import { 
  CheckCircle, 
  ArrowRight, 
  Clock, 
  Award, 
  Video, 
  Users, 
  Star, 
  Shield, 
  BookOpen, 
  Headphones, 
  MessageCircle, 
  Globe, 
  Zap, 
  Download, 
  TrendingUp, 
  Play, 
  Trophy 
} from "lucide-react";

export default function IletsLandingPage() {
  return (
    <>
      <Header/>
      <div className="bg-white text-gray-900 w-full">
      {/* HERO SECTION */}
      <section className="w-full min-h-screen flex items-center bg-white pt-20 md:pt-24">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 xl:px-10 2xl:px-12 w-full py-12">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            
            {/* LEFT SIDE - Content */}
            <div className="space-y-6">
              {/* Badge */}
              <div className="inline-flex items-center gap-2 bg-blue-50 px-4 py-2 rounded-lg border border-blue-200">
                <Trophy className="w-5 h-5 text-blue-600" />
                <span className="text-gray-900 font-semibold text-sm">
                  #1 IELTS Prep Platform
                </span>
              </div>

              {/* Heading */}
              <h1 className="text-5xl md:text-6xl font-bold text-gray-900 leading-tight">
                Ace IELTS
                <span className="block text-blue-600 mt-2">Band 7+ Guaranteed</span>
              </h1>

              {/* Description */}
              <p className="text-xl text-gray-600 leading-relaxed">
                Join 10,000+ students who cracked IELTS with our expert instructors. 
                Proven strategies, live classes, and unlimited practice for your dream score.
              </p>

              {/* Key Features */}
              <div className="grid grid-cols-2 gap-4 py-6">
                {[
                  { icon: Video, text: "120+ HD Lessons" },
                  { icon: Users, text: "Live Group Classes" },
                  { icon: Award, text: "Band 7+ Strategy" },
                  { icon: Clock, text: "Unlimited Access" },
                ].map((item, i) => (
                  <div key={i} className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center flex-shrink-0">
                      <item.icon className="w-5 h-5 text-blue-600" />
                    </div>
                    <span className="text-gray-700 font-medium">{item.text}</span>
                  </div>
                ))}
              </div>

              {/* CTA Buttons */}
              <div className="flex flex-col sm:flex-row gap-4 pt-4">
                <a
                  href="https://mylanguageguru.com/buy/ilets"
                  className="inline-flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white text-lg font-semibold px-8 py-4 rounded-lg transition-colors"
                >
                  Start IELTS Prep – ₹1,499
                  <ArrowRight className="w-5 h-5" />
                </a>
                
                <a
                  href="#curriculum"
                  className="inline-flex items-center justify-center gap-2 bg-white hover:bg-gray-50 text-gray-900 text-lg font-semibold px-8 py-4 rounded-lg border-2 border-gray-200 transition-colors"
                >
                  <Play className="w-5 h-5" />
                  View Curriculum
                </a>
              </div>

              {/* Trust Indicators */}
              <div className="flex flex-wrap items-center gap-4 pt-4 text-sm text-gray-600">
                <div className="flex items-center gap-2">
                  <CheckCircle className="w-4 h-4 text-green-600" />
                  <span>30-Day Guarantee</span>
                </div>
                <div className="flex items-center gap-2">
                  <Shield className="w-4 h-4 text-blue-600" />
                  <span>Secure Payment</span>
                </div>
                <div className="flex items-center gap-2">
                  <Zap className="w-4 h-4 text-yellow-600" />
                  <span>Instant Access</span>
                </div>
              </div>
            </div>

            {/* RIGHT SIDE - Image/Visual */}
            <div className="relative">
              <div className="bg-gradient-to-br from-blue-50 to-indigo-50 rounded-2xl p-8 border border-gray-200">
                {/* Stats Cards */}
                <div className="grid grid-cols-2 gap-4 mb-6">
                  {[
                    { number: "10,000+", label: "Students Helped", icon: Users },
                    { number: "7.6/9", label: "Avg. Band Score", icon: Star },
                    { number: "120+", label: "Video Lessons", icon: Video },
                    { number: "98%", label: "Success Rate", icon: TrendingUp },
                  ].map((stat, i) => (
                    <div key={i} className="bg-white p-4 rounded-xl border border-gray-200">
                      <stat.icon className="w-6 h-6 text-blue-600 mb-2" />
                      <div className="text-2xl font-bold text-gray-900">{stat.number}</div>
                      <div className="text-sm text-gray-600">{stat.label}</div>
                    </div>
                  ))}
                </div>

                {/* Trust Badges */}
                <div className="space-y-3">
                  {[
                    { icon: Award, text: "Certified IELTS Trainers" },
                    { icon: Globe, text: "Academic & General Modules" },
                    { icon: Headphones, text: "24/7 Speaking Practice" },
                  ].map((badge, i) => (
                    <div key={i} className="flex items-center gap-3 bg-white p-4 rounded-lg border border-gray-200">
                      <badge.icon className="w-5 h-5 text-blue-600" />
                      <span className="text-gray-700 font-medium">{badge.text}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

          </div>
        </div>
      </section>

       {/* STATS SECTION */}
       <section className="bg-blue-600 py-16 px-3 sm:px-6 lg:px-8 xl:px-10 2xl:px-12">
         <div className="max-w-7xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
          {[
            { number: "10,000+", label: "Students Helped" },
            { number: "7.6/9", label: "Avg. Band Score" },
            { number: "120+", label: "Video Lessons" },
            { number: "98%", label: "Success Rate" },
          ].map((stat, i) => (
            <div key={i}>
              <div className="text-4xl md:text-5xl font-bold text-white mb-2">{stat.number}</div>
              <div className="text-blue-100 font-medium">{stat.label}</div>
            </div>
          ))}
        </div>
      </section>

       {/* WHAT YOU'LL GET */}
       <section className="max-w-7xl mx-auto py-20 px-3 sm:px-6 lg:px-8 xl:px-10 2xl:px-12">
        <div className="text-center mb-16">
          <h2 className="text-4xl md:text-5xl font-bold mb-4 text-gray-900">
            What You&apos;ll Get
          </h2>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto">
            All the resources you need to score Band 7+ in IELTS – Academic or General
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {[
            {
              icon: Video,
              title: "120+ HD Video Lessons",
              description: "Clear, section-wise lessons covering every part of the IELTS: Listening, Reading, Writing, and Speaking.",
            },
            {
              icon: Headphones,
              title: "Speaking Practice Partner",
              description: "AI and live trainer sessions. Practice answering actual IELTS speaking questions with instant feedback.",
            },
            {
              icon: BookOpen,
              title: "PDF Materials & eBooks",
              description: "Download tips, sample answers, essays, and more for offline revision.",
            },
            {
              icon: MessageCircle,
              title: "Writing Task Evaluation",
              description: "Submit unlimited writing essays and letters for expert feedback and band prediction.",
            },
            {
              icon: Users,
              title: "Group & 1:1 Live Classes",
              description: "Daily live classes (Academic & General) and small group doubt sessions.",
            },
            {
              icon: Globe,
              title: "Academic & General Prep",
              description: "Covers both IELTS Academic and General Training modules in full depth.",
            },
            {
              icon: Award,
              title: "Band 7+ Guarantee",
              description: "Get your desired band – or personalized support and extended course access free.",
            },
            {
              icon: Zap,
              title: "4000+ Practice Questions",
              description: "Timed mock tests, reading/writing/speaking/listening question banks, and full exams.",
            },
            {
              icon: Download,
              title: "Lifetime Offline Access",
              description: "Keep all practice sets and lessons for review whenever you want.",
            },
          ].map((feature, i) => (
            <div key={i} className="p-6 bg-white rounded-xl border border-gray-200 hover:border-blue-300 hover:shadow-lg transition-all">
              <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center mb-4">
                <feature.icon className="w-6 h-6 text-blue-600" />
              </div>
              <h3 className="text-xl font-bold mb-3 text-gray-900">{feature.title}</h3>
              <p className="text-gray-600 leading-relaxed">{feature.description}</p>
            </div>
          ))}
        </div>
      </section>

       {/* CURRICULUM */}
       <section id="curriculum" className="bg-gray-50 py-20 px-3 sm:px-6 lg:px-8 xl:px-10 2xl:px-12">
         <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-4xl md:text-5xl font-bold mb-4 text-gray-900">
              Complete Curriculum
            </h2>
            <p className="text-xl text-gray-600">
              Step-by-step path to your dream IELTS band
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[
              { 
                level: "Listening", 
                title: "Listening Mastery", 
                topics: [
                  "IELTS Listening Format overview",
                  "Multiple choice & sentence completion",
                  "Notetaking & maps",
                  "Time management & review strategies"
                ] 
              },
              { 
                level: "Reading", 
                title: "Reading Excellence", 
                topics: [
                  "Scans, skims & detailed reading",
                  "True/False/Not Given mastery",
                  "Thesis identification",
                  "Academic/General differences"
                ] 
              },
              { 
                level: "Writing Task 1", 
                title: "Writing – Task 1", 
                topics: [
                  "Data/graph description (Academic)",
                  "Letter writing (General)",
                  "Sample band 9 answers",
                  "Structure & vocabulary"
                ] 
              },
              { 
                level: "Writing Task 2", 
                title: "Writing – Task 2", 
                topics: [
                  "Essay structure",
                  "Argumentative/opinion essays",
                  "Intros/conclusions",
                  "Common topic ideas"
                ] 
              },
              { 
                level: "Speaking", 
                title: "Speaking Masterclass", 
                topics: [
                  "Part 1/Part 2/Part 3 mastery",
                  "Sample interviews",
                  "Fluency & pronunciation drills",
                  "Real feedback & band boosting"
                ] 
              },
              { 
                level: "Mock Test", 
                title: "Full-length Mock Tests", 
                topics: [
                  "Timed exam simulation",
                  "Band prediction reports",
                  "Mistake review sessions",
                  "Last-minute tips"
                ] 
              },
            ].map((module, i) => (
              <div key={i} className="bg-white p-6 rounded-xl border border-gray-200">
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-12 h-12 bg-blue-600 rounded-lg flex items-center justify-center text-white font-bold">
                    {module.level}
                  </div>
                  <h3 className="text-xl font-bold text-gray-900">{module.title}</h3>
                </div>
                <ul className="space-y-2">
                  {module.topics.map((topic, j) => (
                    <li key={j} className="flex items-start gap-2 text-gray-600">
                      <CheckCircle className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" />
                      <span>{topic}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </section>

       {/* TESTIMONIALS */}
       <section className="max-w-7xl mx-auto py-20 px-3 sm:px-6 lg:px-8 xl:px-10 2xl:px-12">
        <div className="text-center mb-16">
          <h2 className="text-4xl md:text-5xl font-bold mb-4 text-gray-900">
            Success Stories
          </h2>
          <p className="text-xl text-gray-600">
            Real results from real IELTS students
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {[
            {
              name: "Riya Mehta",
              location: "Delhi",
              result: "Band 8 (Academic)",
              feedback: "I improved from Band 6 to Band 8 in 2 months! The speaking and writing feedback was a game changer.",
              rating: 5,
            },
            {
              name: "Amit Kumar",
              location: "Chandigarh",
              result: "Band 7.5 (General)",
              feedback: "The mock test analysis was brutally honest and helped me fix weak points quickly.",
              rating: 5,
            },
            {
              name: "Sara Rane",
              location: "Mumbai",
              result: "Band 7.0 (Academic)",
              feedback: "Doubt clear sessions & live classes were excellent. I got much more than I expected.",
              rating: 5,
            },
          ].map((testimonial, i) => (
            <div key={i} className="bg-white p-8 rounded-xl border border-gray-200">
              <div className="flex items-center gap-1 mb-4">
                {[...Array(testimonial.rating)].map((_, j) => (
                  <Star key={j} className="w-5 h-5 fill-yellow-400 text-yellow-400" />
                ))}
              </div>
              <p className="text-gray-700 mb-6 leading-relaxed">&quot;{testimonial.feedback}&quot;</p>
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-full bg-blue-600 flex items-center justify-center text-white font-bold text-xl">
                  {testimonial.name.charAt(0)}
                </div>
                <div>
                  <div className="font-bold text-gray-900">{testimonial.name}</div>
                  <div className="text-sm text-gray-600">{testimonial.location}</div>
                  <div className="text-sm font-semibold text-blue-600 mt-1">{testimonial.result}</div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

       {/* GUARANTEES */}
       <section className="bg-gray-50 py-20 px-3 sm:px-6 lg:px-8 xl:px-10 2xl:px-12">
         <div className="max-w-7xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-4xl md:text-5xl font-bold mb-4 text-gray-900">
              Your Success is Guaranteed
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              {
                icon: Shield,
                title: "30-Day Money-Back",
                description: "Not satisfied with your progress? Get a full refund within 30 days. No questions asked.",
              },
              {
                icon: Award,
                title: "Certified IELTS Coaches",
                description: "Learn from British Council certified IELTS instructors with 10+ years experience.",
              },
              {
                icon: Clock,
                title: "Lifetime Access",
                description: "One-time payment, learn at your pace. All future updates & materials included.",
              },
            ].map((guarantee, i) => (
              <div key={i} className="bg-white p-8 rounded-xl border border-gray-200 text-center">
                <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-6">
                  <guarantee.icon className="w-8 h-8 text-blue-600" />
                </div>
                <h3 className="text-xl font-bold mb-3 text-gray-900">{guarantee.title}</h3>
                <p className="text-gray-600">{guarantee.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

       {/* PRICING CTA */}
       <section className="bg-blue-600 py-20 px-3 sm:px-6 lg:px-8 xl:px-10 2xl:px-12">
         <div className="max-w-7xl mx-auto text-center">
          <h2 className="text-4xl md:text-5xl font-bold text-white mb-6">
            Start Your IELTS Success Today
          </h2>
          <p className="text-xl text-blue-100 mb-8">
            Join 10,000+ achievers, get Band 7+!
          </p>

          <div className="bg-white rounded-2xl p-8 mb-8">
            <div className="text-sm font-semibold text-blue-600 mb-2 uppercase">
              Limited Time Only
            </div>
            <div className="text-6xl font-bold text-gray-900 mb-2">₹1,499</div>
            <div className="text-xl text-gray-500 line-through mb-4">Regular Price: ₹9,999</div>
            <div className="bg-yellow-400 text-gray-900 px-6 py-3 rounded-lg font-bold text-lg mb-6 inline-block">
              Save ₹8,500 (85% OFF)
            </div>

            <div className="space-y-3 text-left max-w-md mx-auto mb-8">
              {[
                "120+ On-Demand Video Lessons",
                "Live IELTS Speaking & Writing Sessions",
                "Unlimited Essay/Letter Evaluation",
                "4000+ Practice Questions",
                "Academic & General Test Coverage",
                "All PDFs & Practice Sets",
                "Mock Tests with Band Prediction",
                "Band 7+ Success Guarantee",
                "30-Day Money-Back Guarantee",
              ].map((item, i) => (
                <div key={i} className="flex items-center gap-3 text-gray-700">
                  <CheckCircle className="w-5 h-5 text-green-600 flex-shrink-0" />
                  <span className="font-medium">{item}</span>
                </div>
              ))}
            </div>

            <a
              href="https://mylanguageguru.com/buy/ilets"
              className="inline-flex items-center gap-3 bg-blue-600 hover:bg-blue-700 text-white text-xl font-bold px-12 py-6 rounded-lg transition-colors"
            >
              Enroll Now & Start Preparing
              <ArrowRight className="w-6 h-6" />
            </a>

            <div className="text-gray-600 text-sm mt-4">
              ⏰ Limited seats! Secure your Band 7+ plan now
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-6 text-white">
            <div className="flex items-center gap-2">
              <Shield className="w-5 h-5" />
              <span>Secure Payment</span>
            </div>
            <div className="flex items-center gap-2">
              <Clock className="w-5 h-5" />
              <span>Instant Access</span>
            </div>
            <div className="flex items-center gap-2">
              <Award className="w-5 h-5" />
              <span>Completion Certificate</span>
            </div>
          </div>
        </div>
      </section>      
      </div>
      <Footer />
    </>
  );
}