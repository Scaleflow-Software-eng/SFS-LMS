"use client";

import React from 'react';
import Header from '@/components/Common/Header';
import Footer from '@/components/Common/Footer';
import { FileText, Download, Clock, Award, ArrowRight, CheckCircle, TrendingUp } from 'lucide-react';
import Link from 'next/link';

export default function IeltsTestsPage() {
  const practiceTests = [
    {
      title: "IELTS Academic - Complete Mock Test 1",
      description: "Full-length IELTS Academic practice test with all four sections: Listening, Reading, Writing, and Speaking.",
      duration: "2h 45min",
      type: "Academic",
      downloads: "12,234",
      badge: "Updated",
    },
    {
      title: "IELTS General Training - Mock Test 1",
      description: "Complete General Training practice test with real exam format questions and answer keys.",
      duration: "2h 45min",
      type: "General",
      downloads: "8,156",
      badge: "Popular",
    },
    {
      title: "IELTS Listening Practice Tests",
      description: "Focused practice for IELTS listening with audio files, transcripts, and detailed explanations.",
      duration: "30min",
      type: "Both",
      downloads: "15,421",
      badge: "High Demand",
    },
    {
      title: "IELTS Reading Comprehension",
      description: "Practice reading passages with questions and detailed answer explanations for all question types.",
      duration: "60min",
      type: "Both",
      downloads: "14,876",
      badge: "Updated",
    },
    {
      title: "IELTS Writing Task Samples",
      description: "Sample writing tasks with model answers, band score explanations, and improvement tips.",
      duration: "60min",
      type: "Both",
      downloads: "13,543",
      badge: "Popular",
    },
    {
      title: "IELTS Speaking Practice",
      description: "Speaking prompts and sample responses with pronunciation tips and band score guidelines.",
      duration: "15min",
      type: "Both",
      downloads: "11,987",
      badge: "High Demand",
    },
  ];

  return (
    <div className="min-h-screen bg-white">
      <Header />
      <main className="pt-20 sm:pt-24">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 xl:px-10 2xl:px-12 py-12 sm:py-16">
          {/* Header Section */}
          <div className="text-center mb-12 sm:mb-16">
            <div className="inline-flex items-center gap-2 bg-blue-50 px-4 py-2 rounded-full mb-4">
              <Award className="w-5 h-5 text-blue-600" />
              <span className="text-blue-600 font-semibold text-sm">Updated</span>
            </div>
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-gray-900 mb-4">
              IELTS Practice Tests
            </h1>
            <p className="text-lg sm:text-xl text-gray-600 max-w-3xl mx-auto">
              Prepare for IELTS Academic and General Training exams with our comprehensive mock tests. 
              Practice with real exam format questions and detailed answer explanations.
            </p>
          </div>

          {/* Practice Tests Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
            {practiceTests.map((test, index) => (
              <div
                key={index}
                className="bg-white border-2 border-gray-200 rounded-xl p-6 hover:border-blue-400 hover:shadow-lg transition-all relative"
              >
                {test.badge && (
                  <span className="absolute top-4 right-4 bg-blue-100 text-blue-700 text-xs font-bold px-2 py-1 rounded">
                    {test.badge}
                  </span>
                )}
                <div className="flex items-start justify-between mb-4">
                  <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                    <FileText className="w-6 h-6 text-blue-600" />
                  </div>
                  <span className="text-xs font-semibold text-blue-600 bg-blue-50 px-2 py-1 rounded">
                    {test.type}
                  </span>
                </div>
                <h3 className="text-xl font-bold text-gray-900 mb-2 pr-16">{test.title}</h3>
                <p className="text-gray-600 text-sm mb-4 leading-relaxed">{test.description}</p>
                <div className="space-y-2 mb-4">
                  <div className="flex items-center gap-2 text-sm text-gray-600">
                    <Clock className="w-4 h-4" />
                    <span>{test.duration}</span>
                  </div>
                  <div className="text-sm text-gray-500">
                    <TrendingUp className="w-4 h-4 inline mr-1" />
                    {test.downloads} downloads
                  </div>
                </div>
                <button className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 rounded-lg transition-colors flex items-center justify-center gap-2">
                  <Download className="w-5 h-5" />
                  Download Free
                </button>
              </div>
            ))}
          </div>

          {/* Tips Section */}
          <div className="mt-16 bg-blue-50 rounded-2xl p-8 sm:p-12">
            <h2 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-6">IELTS Preparation Tips</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {[
                "Practice with timed tests to improve time management",
                "Focus on your weakest section while maintaining all skills",
                "Review answer explanations to understand mistakes",
                "Practice speaking with native speakers or language partners",
                "Build vocabulary specific to IELTS exam topics",
                "Take notes during listening practice to improve retention",
              ].map((tip, index) => (
                <div key={index} className="flex items-start gap-3">
                  <CheckCircle className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
                  <p className="text-gray-700">{tip}</p>
                </div>
              ))}
            </div>
          </div>

          {/* CTA Section */}
          <div className="mt-12 bg-gradient-to-r from-blue-600 to-indigo-600 rounded-2xl p-8 sm:p-12 text-center text-white">
            <h2 className="text-3xl sm:text-4xl font-bold mb-4">Need More IELTS Preparation?</h2>
            <p className="text-blue-100 mb-6 text-lg">
              Join our comprehensive IELTS preparation course with expert instructors and personalized guidance.
            </p>
            <Link href="/courses/english">
              <button className="bg-white text-blue-600 font-bold px-8 py-4 rounded-xl hover:bg-blue-50 transition-colors flex items-center gap-2 mx-auto">
                View IELTS Course
                <ArrowRight className="w-5 h-5" />
              </button>
            </Link>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}

