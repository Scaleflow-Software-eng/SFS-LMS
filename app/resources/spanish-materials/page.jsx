"use client";

import React from 'react';
import Header from '@/components/Common/Header';
import Footer from '@/components/Common/Footer';
import { BookOpen, Download, FileText, CheckCircle, ArrowRight, Globe } from 'lucide-react';
import Link from 'next/link';

export default function SpanishMaterialsPage() {
  const materials = [
    {
      title: "Spanish Grammar Guide - A1 to C1",
      description: "Complete Spanish grammar guide covering all levels from beginner to advanced with exercises.",
      type: "PDF Guide",
      size: "4.2 MB",
      downloads: "3,234",
    },
    {
      title: "Spanish Vocabulary Lists",
      description: "Comprehensive vocabulary lists organized by level and theme with pronunciation guides.",
      type: "PDF Guide",
      size: "3.8 MB",
      downloads: "4,156",
    },
    {
      title: "Spanish Verb Conjugation Guide",
      description: "Master Spanish verb conjugation including regular, irregular, and reflexive verbs with examples.",
      type: "PDF Guide",
      size: "3.5 MB",
      downloads: "3,421",
    },
    {
      title: "Spanish Practice Exercises",
      description: "500+ practice exercises covering grammar, vocabulary, and comprehension with answer keys.",
      type: "PDF Workbook",
      size: "5.1 MB",
      downloads: "2,876",
    },
    {
      title: "Spanish Pronunciation Guide",
      description: "Learn Spanish pronunciation with audio guides, phonetic exercises, and native speaker examples.",
      type: "Audio + PDF",
      size: "6.2 MB",
      downloads: "2,543",
    },
    {
      title: "Spanish Cultural Guide",
      description: "Learn about Spanish culture, traditions, and customs to enhance your language learning.",
      type: "PDF Guide",
      size: "2.9 MB",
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
            <div className="inline-flex items-center gap-2 bg-red-50 px-4 py-2 rounded-full mb-4">
              <Globe className="w-5 h-5 text-red-600" />
              <span className="text-red-600 font-semibold text-sm">Free Resource</span>
            </div>
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-gray-900 mb-4">
              Spanish Learning Materials
            </h1>
            <p className="text-lg sm:text-xl text-gray-600 max-w-3xl mx-auto">
              Master Spanish with our comprehensive learning materials. Grammar guides, vocabulary lists, 
              practice exercises, and pronunciation guides for all levels.
            </p>
          </div>

          {/* Materials Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
            {materials.map((material, index) => (
              <div
                key={index}
                className="bg-white border-2 border-gray-200 rounded-xl p-6 hover:border-red-400 hover:shadow-lg transition-all"
              >
                <div className="flex items-start justify-between mb-4">
                  <div className="w-12 h-12 bg-red-100 rounded-lg flex items-center justify-center">
                    <FileText className="w-6 h-6 text-red-600" />
                  </div>
                  <span className="text-xs font-semibold text-red-600 bg-red-50 px-2 py-1 rounded">
                    {material.type}
                  </span>
                </div>
                <h3 className="text-xl font-bold text-gray-900 mb-2">{material.title}</h3>
                <p className="text-gray-600 text-sm mb-4 leading-relaxed">{material.description}</p>
                <div className="flex items-center justify-between text-sm text-gray-500 mb-4">
                  <span>{material.size}</span>
                  <span>{material.downloads} downloads</span>
                </div>
                <button className="w-full bg-red-600 hover:bg-red-700 text-white font-semibold py-3 rounded-lg transition-colors flex items-center justify-center gap-2">
                  <Download className="w-5 h-5" />
                  Download Free
                </button>
              </div>
            ))}
          </div>

          {/* CTA Section */}
          <div className="mt-16 bg-gradient-to-r from-red-600 to-orange-600 rounded-2xl p-8 sm:p-12 text-center text-white">
            <h2 className="text-3xl sm:text-4xl font-bold mb-4">Master Spanish</h2>
            <p className="text-red-100 mb-6 text-lg">
              Join our comprehensive Spanish course with interactive lessons and expert guidance.
            </p>
            <Link href="/courses/spanish">
              <button className="bg-white text-red-600 font-bold px-8 py-4 rounded-xl hover:bg-red-50 transition-colors flex items-center gap-2 mx-auto">
                View Spanish Courses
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
