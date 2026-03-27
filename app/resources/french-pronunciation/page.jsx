"use client";

import React from 'react';
import Header from '@/components/Common/Header';
import Footer from '@/components/Common/Footer';
import { Headphones, Download, Play, CheckCircle, ArrowRight, Volume2 } from 'lucide-react';
import Link from 'next/link';

export default function FrenchPronunciationPage() {
  const resources = [
    {
      title: "French Pronunciation Guide - Basics",
      description: "Learn French alphabet, sounds, and basic pronunciation rules with audio examples.",
      type: "Audio + PDF",
      lessons: "15",
      downloads: "7,234",
    },
    {
      title: "Common Pronunciation Mistakes",
      description: "Identify and correct the most frequent pronunciation errors made by French learners.",
      type: "Audio + PDF",
      lessons: "10",
      downloads: "5,156",
    },
    {
      title: "French Phonetics Masterclass",
      description: "Deep dive into French phonetics, IPA symbols, and sound production techniques.",
      type: "Audio + PDF",
      lessons: "20",
      downloads: "4,421",
    },
    {
      title: "Liaison and Elision Rules",
      description: "Master the rules of liaison and elision in French with practice exercises and audio.",
      type: "Audio + PDF",
      lessons: "12",
      downloads: "3,876",
    },
    {
      title: "French Accent Training",
      description: "Practice different French accents (Parisian, Quebec, Belgian) with native speaker audio.",
      type: "Audio + PDF",
      lessons: "8",
      downloads: "2,543",
    },
    {
      title: "Pronunciation Practice - All Levels",
      description: "Comprehensive pronunciation practice from beginner to advanced with interactive exercises.",
      type: "Audio + PDF",
      lessons: "30",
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
            <div className="inline-flex items-center gap-2 bg-pink-50 px-4 py-2 rounded-full mb-4">
              <Volume2 className="w-5 h-5 text-pink-600" />
              <span className="text-pink-600 font-semibold text-sm">Audio Resource</span>
            </div>
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-gray-900 mb-4">
              French Pronunciation Guide
            </h1>
            <p className="text-lg sm:text-xl text-gray-600 max-w-3xl mx-auto">
              Master French pronunciation with our audio guides, phonetic exercises, and native speaker examples. 
              Perfect your accent and speak like a native.
            </p>
          </div>

          {/* Resources Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
            {resources.map((resource, index) => (
              <div
                key={index}
                className="bg-white border-2 border-gray-200 rounded-xl p-6 hover:border-pink-400 hover:shadow-lg transition-all"
              >
                <div className="flex items-start justify-between mb-4">
                  <div className="w-12 h-12 bg-pink-100 rounded-lg flex items-center justify-center">
                    <Headphones className="w-6 h-6 text-pink-600" />
                  </div>
                  <span className="text-xs font-semibold text-pink-600 bg-pink-50 px-2 py-1 rounded">
                    {resource.type}
                  </span>
                </div>
                <h3 className="text-xl font-bold text-gray-900 mb-2">{resource.title}</h3>
                <p className="text-gray-600 text-sm mb-4 leading-relaxed">{resource.description}</p>
                <div className="flex items-center justify-between text-sm text-gray-500 mb-4">
                  <span>{resource.lessons} lessons</span>
                  <span>{resource.downloads} downloads</span>
                </div>
                <div className="flex gap-2">
                  <button className="flex-1 bg-pink-600 hover:bg-pink-700 text-white font-semibold py-3 rounded-lg transition-colors flex items-center justify-center gap-2">
                    <Play className="w-5 h-5" />
                    Listen
                  </button>
                  <button className="flex-1 bg-gray-100 hover:bg-gray-200 text-gray-700 font-semibold py-3 rounded-lg transition-colors flex items-center justify-center gap-2">
                    <Download className="w-5 h-5" />
                    Download
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* Pronunciation Tips */}
          <div className="mt-16 bg-pink-50 rounded-2xl p-8 sm:p-12">
            <h2 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-6">Pronunciation Tips</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {[
                "Practice with native speaker audio regularly",
                "Record yourself and compare with native pronunciation",
                "Focus on difficult sounds like 'r', 'u', and nasal vowels",
                "Learn IPA symbols to understand sound production",
                "Practice tongue twisters to improve articulation",
                "Listen to French music and podcasts for natural rhythm",
              ].map((tip, index) => (
                <div key={index} className="flex items-start gap-3">
                  <CheckCircle className="w-5 h-5 text-pink-600 flex-shrink-0 mt-0.5" />
                  <p className="text-gray-700">{tip}</p>
                </div>
              ))}
            </div>
          </div>

          {/* CTA Section */}
          <div className="mt-12 bg-gradient-to-r from-pink-600 to-rose-600 rounded-2xl p-8 sm:p-12 text-center text-white">
            <h2 className="text-3xl sm:text-4xl font-bold mb-4">Perfect Your French Pronunciation</h2>
            <p className="text-pink-100 mb-6 text-lg">
              Join our French course with live pronunciation practice and expert feedback from native speakers.
            </p>
            <Link href="/courses/french">
              <button className="bg-white text-pink-600 font-bold px-8 py-4 rounded-xl hover:bg-pink-50 transition-colors flex items-center gap-2 mx-auto">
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

