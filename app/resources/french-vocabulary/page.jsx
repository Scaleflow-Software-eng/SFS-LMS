"use client";

import React from 'react';
import Header from '@/components/Common/Header';
import Footer from '@/components/Common/Footer';
import { BookOpen, Download, FileText, CheckCircle, ArrowRight, TrendingUp } from 'lucide-react';
import Link from 'next/link';

export default function FrenchVocabularyPage() {
  const vocabularyLists = [
    {
      title: "Essential French Vocabulary - A1",
      description: "500+ most common French words with English translations, pronunciation guides, and example sentences.",
      words: "500+",
      level: "A1",
      downloads: "8,234",
    },
    {
      title: "French Vocabulary by Theme - A2",
      description: "Organized vocabulary lists by topics: family, food, travel, work, hobbies, and daily activities.",
      words: "1,000+",
      level: "A2",
      downloads: "6,156",
    },
    {
      title: "Business French Vocabulary",
      description: "Professional vocabulary for meetings, emails, presentations, and workplace communication.",
      words: "800+",
      level: "B1-B2",
      downloads: "4,421",
    },
    {
      title: "French Idioms and Expressions",
      description: "Common French idioms, expressions, and colloquialisms with meanings and usage examples.",
      words: "300+",
      level: "B2-C1",
      downloads: "3,876",
    },
    {
      title: "Academic French Vocabulary",
      description: "Advanced vocabulary for academic writing, research, and formal presentations.",
      words: "600+",
      level: "C1-C2",
      downloads: "2,543",
    },
    {
      title: "French Vocabulary Builder - Complete",
      description: "Comprehensive vocabulary collection from A1 to C2 with flashcards and practice exercises.",
      words: "5,000+",
      level: "All Levels",
      downloads: "12,987",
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
              <BookOpen className="w-5 h-5 text-green-600" />
              <span className="text-green-600 font-semibold text-sm">Free Resource</span>
            </div>
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-gray-900 mb-4">
              French Vocabulary Lists
            </h1>
            <p className="text-lg sm:text-xl text-gray-600 max-w-3xl mx-auto">
              Expand your French vocabulary with our comprehensive word lists organized by level and theme. 
              Perfect for building your language skills systematically.
            </p>
          </div>

          {/* Vocabulary Lists Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
            {vocabularyLists.map((list, index) => (
              <div
                key={index}
                className="bg-white border-2 border-gray-200 rounded-xl p-6 hover:border-green-400 hover:shadow-lg transition-all"
              >
                <div className="flex items-start justify-between mb-4">
                  <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
                    <FileText className="w-6 h-6 text-green-600" />
                  </div>
                  <span className="text-xs font-semibold text-green-600 bg-green-50 px-2 py-1 rounded">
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
                <button className="w-full bg-green-600 hover:bg-green-700 text-white font-semibold py-3 rounded-lg transition-colors flex items-center justify-center gap-2">
                  <Download className="w-5 h-5" />
                  Download Free
                </button>
              </div>
            ))}
          </div>

          {/* Learning Tips */}
          <div className="mt-16 bg-green-50 rounded-2xl p-8 sm:p-12">
            <h2 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-6">Vocabulary Learning Tips</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {[
                "Use flashcards for spaced repetition learning",
                "Practice vocabulary in context with sentences",
                "Group words by themes for better retention",
                "Review regularly to prevent forgetting",
                "Use new words in speaking and writing",
                "Create associations and mnemonics for difficult words",
              ].map((tip, index) => (
                <div key={index} className="flex items-start gap-3">
                  <CheckCircle className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" />
                  <p className="text-gray-700">{tip}</p>
                </div>
              ))}
            </div>
          </div>

          {/* CTA Section */}
          <div className="mt-12 bg-gradient-to-r from-green-600 to-emerald-600 rounded-2xl p-8 sm:p-12 text-center text-white">
            <h2 className="text-3xl sm:text-4xl font-bold mb-4">Master French Vocabulary</h2>
            <p className="text-green-100 mb-6 text-lg">
              Join our French course to learn vocabulary in context with interactive exercises and expert guidance.
            </p>
            <Link href="/courses/french">
              <button className="bg-white text-green-600 font-bold px-8 py-4 rounded-xl hover:bg-green-50 transition-colors flex items-center gap-2 mx-auto">
                View French Courses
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

