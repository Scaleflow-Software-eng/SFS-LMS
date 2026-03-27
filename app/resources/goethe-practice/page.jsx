"use client";

import React from 'react';
import Header from '@/components/Common/Header';
import Footer from '@/components/Common/Footer';
import { FileText, Download, Award, CheckCircle, ArrowRight, BookOpen } from 'lucide-react';
import Link from 'next/link';

export default function GoethePracticePage() {
  const practiceMaterials = [
    {
      title: "Goethe-Zertifikat A1 Practice",
      description: "Complete A1 level practice tests with all sections: Reading, Listening, Writing, and Speaking.",
      level: "A1",
      sections: 4,
      downloads: "2,456",
    },
    {
      title: "Goethe-Zertifikat A2 Mock Exam",
      description: "Full-length A2 practice exam with answer keys and detailed explanations.",
      level: "A2",
      sections: 4,
      downloads: "3,123",
    },
    {
      title: "Goethe-Zertifikat B1 Practice Set",
      description: "Comprehensive B1 level practice materials with sample answers and scoring guidelines.",
      level: "B1",
      sections: 4,
      downloads: "4,234",
    },
    {
      title: "Goethe-Zertifikat B2 Complete Guide",
      description: "Advanced B2 practice tests with complex texts, audio files, and writing task samples.",
      level: "B2",
      sections: 4,
      downloads: "3,876",
    },
    {
      title: "Goethe-Zertifikat C1 Practice",
      description: "Advanced C1 level practice with authentic texts and academic writing samples.",
      level: "C1",
      sections: 4,
      downloads: "2,543",
    },
    {
      title: "Goethe-Zertifikat C2 Mastery",
      description: "Expert-level C2 practice materials for near-native proficiency certification.",
      level: "C2",
      sections: 4,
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
            <div className="inline-flex items-center gap-2 bg-green-50 px-4 py-2 rounded-full mb-4">
              <Award className="w-5 h-5 text-green-600" />
              <span className="text-green-600 font-semibold text-sm">Certified</span>
            </div>
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-gray-900 mb-4">
              Goethe Practice Papers
            </h1>
            <p className="text-lg sm:text-xl text-gray-600 max-w-3xl mx-auto">
              Prepare for Goethe-Zertifikat certification exams with our comprehensive practice materials. 
              From A1 beginner to C2 expert level.
            </p>
          </div>

          {/* Practice Materials Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
            {practiceMaterials.map((material, index) => (
              <div
                key={index}
                className="bg-white border-2 border-gray-200 rounded-xl p-6 hover:border-green-400 hover:shadow-lg transition-all"
              >
                <div className="flex items-start justify-between mb-4">
                  <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
                    <BookOpen className="w-6 h-6 text-green-600" />
                  </div>
                  <span className="text-xs font-semibold text-green-600 bg-green-50 px-2 py-1 rounded">
                    {material.level}
                  </span>
                </div>
                <h3 className="text-xl font-bold text-gray-900 mb-2">{material.title}</h3>
                <p className="text-gray-600 text-sm mb-4 leading-relaxed">{material.description}</p>
                <div className="flex items-center justify-between text-sm text-gray-500 mb-4">
                  <span>{material.sections} sections</span>
                  <span>{material.downloads} downloads</span>
                </div>
                <button className="w-full bg-green-600 hover:bg-green-700 text-white font-semibold py-3 rounded-lg transition-colors flex items-center justify-center gap-2">
                  <Download className="w-5 h-5" />
                  Download Free
                </button>
              </div>
            ))}
          </div>

          {/* CTA Section */}
          <div className="mt-16 bg-gradient-to-r from-green-600 to-emerald-600 rounded-2xl p-8 sm:p-12 text-center text-white">
            <h2 className="text-3xl sm:text-4xl font-bold mb-4">Ready for Goethe-Zertifikat?</h2>
            <p className="text-green-100 mb-6 text-lg">
              Join our Goethe-Zertifikat preparation course with expert instructors and guaranteed success.
            </p>
            <Link href="/courses/goethe">
              <button className="bg-white text-green-600 font-bold px-8 py-4 rounded-xl hover:bg-green-50 transition-colors flex items-center gap-2 mx-auto">
                View Goethe Course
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

