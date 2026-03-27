"use client";

import React from 'react';
import Header from '@/components/Common/Header';
import Footer from '@/components/Common/Footer';
import { FileText, Download, Clock, Award, ArrowRight, CheckCircle } from 'lucide-react';
import Link from 'next/link';

export default function TefTcfTestsPage() {
  const mockTests = [
    {
      title: "TEF Canada - Complete Mock Test 1",
      description: "Full-length TEF Canada practice test with all sections: Reading, Listening, Writing, and Speaking.",
      duration: "2h 30min",
      level: "A1-B2",
      downloads: "5,234",
    },
    {
      title: "TCF - Practice Test Set 1",
      description: "Comprehensive TCF practice test covering all competencies with answer keys and explanations.",
      duration: "2h 15min",
      level: "A1-C1",
      downloads: "4,156",
    },
    {
      title: "TEF Canada - Listening Section",
      description: "Focused practice for TEF Canada listening comprehension with audio files and transcripts.",
      duration: "45min",
      level: "A2-B2",
      downloads: "3,421",
    },
    {
      title: "TCF - Reading Comprehension",
      description: "Practice reading passages with questions and detailed answer explanations for TCF exam.",
      duration: "60min",
      level: "A2-C1",
      downloads: "2,876",
    },
    {
      title: "TEF Canada - Writing Tasks",
      description: "Sample writing tasks with model answers and scoring rubrics for TEF Canada preparation.",
      duration: "90min",
      level: "B1-B2",
      downloads: "2,543",
    },
    {
      title: "TCF - Speaking Practice",
      description: "Speaking prompts and sample responses with pronunciation tips for TCF oral exam.",
      duration: "30min",
      level: "A1-C1",
      downloads: "1,987",
    },
  ];

  return (
    <div className="min-h-screen bg-white">
      <Header />
      <main className="pt-20 sm:pt-24">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 xl:px-10 2xl:px-12 py-12 sm:py-16">
          {/* Header Section */}
          <div className="text-center mb-12 sm:mb-16">
            <div className="inline-flex items-center gap-2 bg-yellow-50 px-4 py-2 rounded-full mb-4">
              <Award className="w-5 h-5 text-yellow-600" />
              <span className="text-yellow-600 font-semibold text-sm">Popular Resource</span>
            </div>
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-gray-900 mb-4">
              TEF/TCF Mock Tests
            </h1>
            <p className="text-lg sm:text-xl text-gray-600 max-w-3xl mx-auto">
              Prepare for TEF Canada and TCF exams with our comprehensive mock tests. 
              Practice with real exam format questions and detailed answer explanations.
            </p>
          </div>

          {/* Mock Tests Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
            {mockTests.map((test, index) => (
              <div
                key={index}
                className="bg-white border-2 border-gray-200 rounded-xl p-6 hover:border-yellow-400 hover:shadow-lg transition-all"
              >
                <div className="flex items-start justify-between mb-4">
                  <div className="w-12 h-12 bg-yellow-100 rounded-lg flex items-center justify-center">
                    <FileText className="w-6 h-6 text-yellow-600" />
                  </div>
                  <span className="text-xs font-semibold text-yellow-600 bg-yellow-50 px-2 py-1 rounded">
                    Mock Test
                  </span>
                </div>
                <h3 className="text-xl font-bold text-gray-900 mb-2">{test.title}</h3>
                <p className="text-gray-600 text-sm mb-4 leading-relaxed">{test.description}</p>
                <div className="space-y-2 mb-4">
                  <div className="flex items-center gap-2 text-sm text-gray-600">
                    <Clock className="w-4 h-4" />
                    <span>{test.duration}</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm text-gray-600">
                    <Award className="w-4 h-4" />
                    <span>Level: {test.level}</span>
                  </div>
                  <div className="text-sm text-gray-500">
                    {test.downloads} downloads
                  </div>
                </div>
                <button className="w-full bg-yellow-500 hover:bg-yellow-600 text-white font-semibold py-3 rounded-lg transition-colors flex items-center justify-center gap-2">
                  <Download className="w-5 h-5" />
                  Download Free
                </button>
              </div>
            ))}
          </div>

          {/* Tips Section */}
          <div className="mt-16 bg-gray-50 rounded-2xl p-8 sm:p-12">
            <h2 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-6">Exam Preparation Tips</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {[
                "Practice with timed mock tests to improve time management",
                "Focus on your weakest section but maintain all skills",
                "Review answer explanations to understand mistakes",
                "Practice speaking with native speakers or language partners",
                "Build vocabulary specific to TEF/TCF exam topics",
                "Take notes during listening practice to improve retention",
              ].map((tip, index) => (
                <div key={index} className="flex items-start gap-3">
                  <CheckCircle className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" />
                  <p className="text-gray-700">{tip}</p>
                </div>
              ))}
            </div>
          </div>

          {/* CTA Section */}
          <div className="mt-12 bg-gradient-to-r from-yellow-500 to-orange-500 rounded-2xl p-8 sm:p-12 text-center text-white">
            <h2 className="text-3xl sm:text-4xl font-bold mb-4">Need More TEF/TCF Preparation?</h2>
            <p className="text-yellow-100 mb-6 text-lg">
              Join our comprehensive TEF/TCF preparation course with expert instructors and personalized guidance.
            </p>
            <Link href="/courses/tef-tcf">
              <button className="bg-white text-yellow-600 font-bold px-8 py-4 rounded-xl hover:bg-yellow-50 transition-colors flex items-center gap-2 mx-auto">
                View TEF/TCF Course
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

