"use client";

import React from 'react';
import Header from '@/components/Common/Header';
import Footer from '@/components/Common/Footer';
import { BookOpen, Download, FileText, CheckCircle, ArrowRight } from 'lucide-react';
import Link from 'next/link';

export default function GermanGrammarPage() {
  const resources = [
    {
      title: "German Grammar Basics - A1",
      description: "Essential German grammar including articles (der, die, das), cases, and basic sentence structure.",
      type: "PDF Guide",
      size: "2.8 MB",
      downloads: "2,234",
    },
    {
      title: "German Cases Master Guide",
      description: "Complete guide to German cases: Nominative, Accusative, Dative, and Genitive with examples.",
      type: "PDF Guide",
      size: "3.5 MB",
      downloads: "3,156",
    },
    {
      title: "German Verb Conjugation",
      description: "Comprehensive guide to German verb conjugation including regular, irregular, and modal verbs.",
      type: "PDF Guide",
      size: "4.2 MB",
      downloads: "4,421",
    },
    {
      title: "Word Order in German",
      description: "Master German sentence structure, word order rules, and position of verbs in different sentence types.",
      type: "PDF Guide",
      size: "2.1 MB",
      downloads: "2,876",
    },
    {
      title: "German Prepositions Guide",
      description: "Learn German prepositions with cases (accusative, dative, genitive) and usage examples.",
      type: "PDF Guide",
      size: "2.9 MB",
      downloads: "2,543",
    },
    {
      title: "Advanced German Grammar - C1",
      description: "Complex grammar structures, passive voice, subjunctive mood, and advanced sentence patterns.",
      type: "PDF Guide",
      size: "3.8 MB",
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
            <div className="inline-flex items-center gap-2 bg-blue-50 px-4 py-2 rounded-full mb-4">
              <BookOpen className="w-5 h-5 text-blue-600" />
              <span className="text-blue-600 font-semibold text-sm">Free Resource</span>
            </div>
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-gray-900 mb-4">
              German Grammar Guides
            </h1>
            <p className="text-lg sm:text-xl text-gray-600 max-w-3xl mx-auto">
              Master German grammar with our comprehensive guides covering cases, verb conjugation, 
              word order, and all essential grammar topics from A1 to C1.
            </p>
          </div>

          {/* Resources Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
            {resources.map((resource, index) => (
              <div
                key={index}
                className="bg-white border-2 border-gray-200 rounded-xl p-6 hover:border-blue-400 hover:shadow-lg transition-all"
              >
                <div className="flex items-start justify-between mb-4">
                  <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                    <FileText className="w-6 h-6 text-blue-600" />
                  </div>
                  <span className="text-xs font-semibold text-blue-600 bg-blue-50 px-2 py-1 rounded">
                    {resource.type}
                  </span>
                </div>
                <h3 className="text-xl font-bold text-gray-900 mb-2">{resource.title}</h3>
                <p className="text-gray-600 text-sm mb-4 leading-relaxed">{resource.description}</p>
                <div className="flex items-center justify-between text-sm text-gray-500 mb-4">
                  <span>{resource.size}</span>
                  <span>{resource.downloads} downloads</span>
                </div>
                <button className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 rounded-lg transition-colors flex items-center justify-center gap-2">
                  <Download className="w-5 h-5" />
                  Download Free
                </button>
              </div>
            ))}
          </div>

          {/* CTA Section */}
          <div className="mt-16 bg-gradient-to-r from-blue-600 to-indigo-600 rounded-2xl p-8 sm:p-12 text-center text-white">
            <h2 className="text-3xl sm:text-4xl font-bold mb-4">Master German Grammar</h2>
            <p className="text-blue-100 mb-6 text-lg">
              Join our comprehensive German course with interactive grammar lessons and expert guidance.
            </p>
            <Link href="/courses/german">
              <button className="bg-white text-blue-600 font-bold px-8 py-4 rounded-xl hover:bg-blue-50 transition-colors flex items-center gap-2 mx-auto">
                View German Courses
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

