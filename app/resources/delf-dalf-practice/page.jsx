"use client";

import React from 'react';
import Header from '@/components/Common/Header';
import Footer from '@/components/Common/Footer';
import { FileText, Download, Award, CheckCircle, ArrowRight, BookOpen } from 'lucide-react';
import Link from 'next/link';

export default function DelfDalfPracticePage() {
  const practiceMaterials = [
    {
      title: "DELF A1 Practice Papers",
      description: "Complete practice tests for DELF A1 with all four sections: Listening, Reading, Writing, and Speaking.",
      level: "A1",
      sections: 4,
      downloads: "3,456",
    },
    {
      title: "DELF A2 Mock Exam",
      description: "Full-length DELF A2 practice exam with answer keys and detailed explanations for each question.",
      level: "A2",
      sections: 4,
      downloads: "4,123",
    },
    {
      title: "DELF B1 Practice Set",
      description: "Comprehensive B1 level practice materials with sample answers and scoring guidelines.",
      level: "B1",
      sections: 4,
      downloads: "5,234",
    },
    {
      title: "DELF B2 Complete Guide",
      description: "Advanced B2 practice tests with complex texts, audio files, and writing task samples.",
      level: "B2",
      sections: 4,
      downloads: "4,876",
    },
    {
      title: "DALF C1 Practice Materials",
      description: "Advanced C1 level practice with authentic texts, academic writing samples, and oral exam preparation.",
      level: "C1",
      sections: 2,
      downloads: "2,543",
    },
    {
      title: "DALF C2 Mastery Guide",
      description: "Expert-level C2 practice materials for near-native proficiency certification preparation.",
      level: "C2",
      sections: 2,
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
            <div className="inline-flex items-center gap-2 bg-purple-50 px-4 py-2 rounded-full mb-4">
              <Award className="w-5 h-5 text-purple-600" />
              <span className="text-purple-600 font-semibold text-sm">Certification Prep</span>
            </div>
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-gray-900 mb-4">
              DELF/DALF Practice
            </h1>
            <p className="text-lg sm:text-xl text-gray-600 max-w-3xl mx-auto">
              Prepare for DELF and DALF certification exams with our comprehensive practice materials. 
              From A1 beginner to C2 expert level.
            </p>
          </div>

          {/* Practice Materials Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
            {practiceMaterials.map((material, index) => (
              <div
                key={index}
                className="bg-white border-2 border-gray-200 rounded-xl p-6 hover:border-purple-400 hover:shadow-lg transition-all"
              >
                <div className="flex items-start justify-between mb-4">
                  <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center">
                    <BookOpen className="w-6 h-6 text-purple-600" />
                  </div>
                  <span className="text-xs font-semibold text-purple-600 bg-purple-50 px-2 py-1 rounded">
                    {material.level}
                  </span>
                </div>
                <h3 className="text-xl font-bold text-gray-900 mb-2">{material.title}</h3>
                <p className="text-gray-600 text-sm mb-4 leading-relaxed">{material.description}</p>
                <div className="flex items-center justify-between text-sm text-gray-500 mb-4">
                  <span>{material.sections} sections</span>
                  <span>{material.downloads} downloads</span>
                </div>
                <button className="w-full bg-purple-600 hover:bg-purple-700 text-white font-semibold py-3 rounded-lg transition-colors flex items-center justify-center gap-2">
                  <Download className="w-5 h-5" />
                  Download Free
                </button>
              </div>
            ))}
          </div>

          {/* Exam Structure Info */}
          <div className="mt-16 bg-gradient-to-br from-purple-50 to-indigo-50 rounded-2xl p-8 sm:p-12">
            <h2 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-6">DELF/DALF Exam Structure</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div>
                <h3 className="text-xl font-bold text-purple-600 mb-4">DELF (A1-B2)</h3>
                <ul className="space-y-2">
                  {[
                    "Compréhension de l'oral (Listening)",
                    "Compréhension des écrits (Reading)",
                    "Production écrite (Writing)",
                    "Production orale (Speaking)",
                  ].map((item, index) => (
                    <li key={index} className="flex items-start gap-2 text-gray-700">
                      <CheckCircle className="w-5 h-5 text-purple-600 flex-shrink-0 mt-0.5" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <div>
                <h3 className="text-xl font-bold text-indigo-600 mb-4">DALF (C1-C2)</h3>
                <ul className="space-y-2">
                  {[
                    "Compréhension et production orales (Oral)",
                    "Compréhension et production écrites (Written)",
                    "Focus on academic and professional French",
                    "Advanced language proficiency assessment",
                  ].map((item, index) => (
                    <li key={index} className="flex items-start gap-2 text-gray-700">
                      <CheckCircle className="w-5 h-5 text-indigo-600 flex-shrink-0 mt-0.5" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>

          {/* CTA Section */}
          <div className="mt-12 bg-gradient-to-r from-purple-600 to-indigo-600 rounded-2xl p-8 sm:p-12 text-center text-white">
            <h2 className="text-3xl sm:text-4xl font-bold mb-4">Ready for DELF/DALF Certification?</h2>
            <p className="text-purple-100 mb-6 text-lg">
              Join our DELF/DALF preparation course with expert instructors and guaranteed success.
            </p>
            <Link href="/courses/french/dafdef">
              <button className="bg-white text-purple-600 font-bold px-8 py-4 rounded-xl hover:bg-purple-50 transition-colors flex items-center gap-2 mx-auto">
                View DELF/DALF Course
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

