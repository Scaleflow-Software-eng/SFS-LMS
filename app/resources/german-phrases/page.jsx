"use client";

import React from 'react';
import Header from '@/components/Common/Header';
import Footer from '@/components/Common/Footer';
import { MessageCircle, Download, FileText, CheckCircle, ArrowRight, Languages } from 'lucide-react';
import Link from 'next/link';

export default function GermanPhrasesPage() {
  const phraseCollections = [
    {
      title: "Essential German Phrases - Daily Use",
      description: "100+ most common phrases for everyday situations: greetings, shopping, dining, and travel.",
      phrases: "100+",
      category: "Daily Life",
      downloads: "5,234",
    },
    {
      title: "German Travel Phrases",
      description: "Essential phrases for travelers: directions, hotels, restaurants, and emergency situations.",
      phrases: "150+",
      category: "Travel",
      downloads: "4,156",
    },
    {
      title: "Business German Phrases",
      description: "Professional phrases for meetings, negotiations, presentations, and workplace communication.",
      phrases: "200+",
      category: "Business",
      downloads: "3,421",
    },
    {
      title: "German Conversation Starters",
      description: "Phrases to start conversations, ask questions, express opinions, and engage in discussions.",
      phrases: "120+",
      category: "Conversation",
      downloads: "3,876",
    },
    {
      title: "German Expressions & Idioms",
      description: "Common German expressions, idioms, and sayings with explanations and usage examples.",
      phrases: "80+",
      category: "Idioms",
      downloads: "2,543",
    },
    {
      title: "German Phrases for Beginners",
      description: "Simple phrases for beginners with pronunciation guides and audio examples.",
      phrases: "200+",
      category: "Beginner",
      downloads: "6,987",
    },
  ];

  return (
    <div className="min-h-screen bg-white">
      <Header />
      <main className="pt-20 sm:pt-24">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 xl:px-10 2xl:px-12 py-12 sm:py-16">
          {/* Header Section */}
          <div className="text-center mb-12 sm:mb-16">
            <div className="inline-flex items-center gap-2 bg-orange-50 px-4 py-2 rounded-full mb-4">
              <Languages className="w-5 h-5 text-orange-600" />
              <span className="text-orange-600 font-semibold text-sm">Free Resource</span>
            </div>
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-gray-900 mb-4">
              Essential German Phrases
            </h1>
            <p className="text-lg sm:text-xl text-gray-600 max-w-3xl mx-auto">
              Learn essential German phrases for everyday situations, travel, business, and conversations. 
              Master practical German expressions with pronunciation guides.
            </p>
          </div>

          {/* Phrase Collections Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
            {phraseCollections.map((collection, index) => (
              <div
                key={index}
                className="bg-white border-2 border-gray-200 rounded-xl p-6 hover:border-orange-400 hover:shadow-lg transition-all"
              >
                <div className="flex items-start justify-between mb-4">
                  <div className="w-12 h-12 bg-orange-100 rounded-lg flex items-center justify-center">
                    <MessageCircle className="w-6 h-6 text-orange-600" />
                  </div>
                  <span className="text-xs font-semibold text-orange-600 bg-orange-50 px-2 py-1 rounded">
                    {collection.category}
                  </span>
                </div>
                <h3 className="text-xl font-bold text-gray-900 mb-2">{collection.title}</h3>
                <p className="text-gray-600 text-sm mb-4 leading-relaxed">{collection.description}</p>
                <div className="flex items-center justify-between text-sm text-gray-500 mb-4">
                  <span>{collection.phrases} phrases</span>
                  <span>{collection.downloads} downloads</span>
                </div>
                <button className="w-full bg-orange-600 hover:bg-orange-700 text-white font-semibold py-3 rounded-lg transition-colors flex items-center justify-center gap-2">
                  <Download className="w-5 h-5" />
                  Download Free
                </button>
              </div>
            ))}
          </div>

          {/* CTA Section */}
          <div className="mt-16 bg-gradient-to-r from-orange-600 to-red-600 rounded-2xl p-8 sm:p-12 text-center text-white">
            <h2 className="text-3xl sm:text-4xl font-bold mb-4">Master German Phrases</h2>
            <p className="text-orange-100 mb-6 text-lg">
              Join our German course to learn phrases in context with interactive exercises and expert guidance.
            </p>
            <Link href="/courses/german">
              <button className="bg-white text-orange-600 font-bold px-8 py-4 rounded-xl hover:bg-orange-50 transition-colors flex items-center gap-2 mx-auto">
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

