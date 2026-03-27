"use client";

import React from 'react';
import Header from '@/components/Common/Header';
import Footer from '@/components/Common/Footer';
import { BookOpen, Download, FileText, CheckCircle, ArrowRight, TrendingUp } from 'lucide-react';
import Link from 'next/link';

export default function GermanVocabularyPage() {
  const vocabularyLists = [
    {
      title: "Essential German Vocabulary - A1",
      description: "500+ most common German words with English translations, pronunciation guides, and examples.",
      words: "500+",
      level: "A1",
      downloads: "3,234",
    },
    {
      title: "German Vocabulary by Theme - A2",
      description: "Organized vocabulary lists by topics: family, food, travel, work, hobbies, and daily activities.",
      words: "1,000+",
      level: "A2",
      downloads: "4,156",
    },
    {
      title: "Business German Vocabulary",
      description: "Professional vocabulary for meetings, emails, presentations, and workplace communication.",
      words: "800+",
      level: "B1-B2",
      downloads: "3,421",
    },
    {
      title: "German Idioms and Expressions",
      description: "Common German idioms, expressions, and colloquialisms with meanings and usage examples.",
      words: "300+",
      level: "B2-C1",
      downloads: "2,876",
    },
    {
      title: "Academic German Vocabulary",
      description: "Advanced vocabulary for academic writing, research, and formal presentations.",
      words: "600+",
      level: "C1-C2",
      downloads: "2,543",
    },
    {
      title: "German Vocabulary Builder - Complete",
      description: "Comprehensive vocabulary collection from A1 to C2 with flashcards and practice exercises.",
      words: "5,000+",
      level: "All Levels",
      downloads: "8,987",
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
              German Vocabulary A1-C1
            </h1>
            <p className="text-lg sm:text-xl text-gray-600 max-w-3xl mx-auto">
              Expand your German vocabulary with our comprehensive word lists organized by level and theme. 
              Perfect for building your language skills systematically.
            </p>
          </div>

          {/* Vocabulary Lists Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
            {vocabularyLists.map((list, index) => (
              <div
                key={index}
                className="bg-white border-2 border-gray-200 rounded-xl p-6 hover:border-blue-400 hover:shadow-lg transition-all"
              >
                <div className="flex items-start justify-between mb-4">
                  <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                    <FileText className="w-6 h-6 text-blue-600" />
                  </div>
                  <span className="text-xs font-semibold text-blue-600 bg-blue-50 px-2 py-1 rounded">
                    {list.level}
                  </span>
                </div>
                <h3 className="text-xl font-bold text-gray-900 mb-2">{list.title}</h3>
                <p className="text-gray-600 text-sm mb-4 leading-relaxed">{list.description}</p>
                <div className="flex items-center justify-between text-sm text-gray-500 mb-4">
                  <span className="flex items-center gap-1">
                    <TrendingUp className="w-4 h-4" />
                    {list.words} words
                  </span>
                  <span>{list.downloads} downloads</span>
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
            <h2 className="text-3xl sm:text-4xl font-bold mb-4">Master German Vocabulary</h2>
            <p className="text-blue-100 mb-6 text-lg">
              Join our German course to learn vocabulary in context with interactive exercises and expert guidance.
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

