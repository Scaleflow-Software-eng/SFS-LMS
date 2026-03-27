"use client";

import React from 'react';
import Header from '@/components/Common/Header';
import Footer from '@/components/Common/Footer';
import { FileText, Download, Award, CheckCircle, ArrowRight, PenTool } from 'lucide-react';
import Link from 'next/link';

export default function IeltsWritingPage() {
  const writingSamples = [
    {
      title: "IELTS Writing Task 1 - Academic Samples",
      description: "Sample answers for Academic Task 1 (graphs, charts, diagrams) with band 7-9 examples and analysis.",
      tasks: "20+",
      type: "Academic",
      downloads: "8,234",
    },
    {
      title: "IELTS Writing Task 2 - Essay Samples",
      description: "Model essays for Task 2 with band score analysis, vocabulary highlights, and structure breakdown.",
      tasks: "30+",
      type: "Both",
      downloads: "12,156",
    },
    {
      title: "IELTS General Training - Letter Writing",
      description: "Sample letters for General Training Task 1 (formal, semi-formal, informal) with templates.",
      tasks: "15+",
      type: "General",
      downloads: "6,421",
    },
    {
      title: "IELTS Writing Vocabulary Guide",
      description: "Advanced vocabulary and phrases for IELTS writing with examples and usage guidelines.",
      tasks: "Vocabulary",
      type: "Both",
      downloads: "9,876",
    },
    {
      title: "Common Writing Mistakes to Avoid",
      description: "Learn the most frequent writing errors and how to correct them for higher band scores.",
      tasks: "Guide",
      type: "Both",
      downloads: "7,543",
    },
    {
      title: "IELTS Writing Band 9 Samples",
      description: "Perfect band 9 sample answers with detailed analysis of what makes them excellent.",
      tasks: "10+",
      type: "Both",
      downloads: "11,987",
    },
  ];

  return (
    <div className="min-h-screen bg-white">
      <Header />
      <main className="pt-20 sm:pt-24">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 xl:px-10 2xl:px-12 py-12 sm:py-16">
          {/* Header Section */}
          <div className="text-center mb-12 sm:mb-16">
            <div className="inline-flex items-center gap-2 bg-indigo-50 px-4 py-2 rounded-full mb-4">
              <PenTool className="w-5 h-5 text-indigo-600" />
              <span className="text-indigo-600 font-semibold text-sm">Free Resource</span>
            </div>
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-gray-900 mb-4">
              IELTS Writing Samples
            </h1>
            <p className="text-lg sm:text-xl text-gray-600 max-w-3xl mx-auto">
              Master IELTS writing with our sample answers, model essays, and writing guides. 
              Learn from band 7-9 examples with detailed analysis and improvement tips.
            </p>
          </div>

          {/* Writing Samples Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
            {writingSamples.map((sample, index) => (
              <div
                key={index}
                className="bg-white border-2 border-gray-200 rounded-xl p-6 hover:border-indigo-400 hover:shadow-lg transition-all"
              >
                <div className="flex items-start justify-between mb-4">
                  <div className="w-12 h-12 bg-indigo-100 rounded-lg flex items-center justify-center">
                    <FileText className="w-6 h-6 text-indigo-600" />
                  </div>
                  <span className="text-xs font-semibold text-indigo-600 bg-indigo-50 px-2 py-1 rounded">
                    {sample.type}
                  </span>
                </div>
                <h3 className="text-xl font-bold text-gray-900 mb-2">{sample.title}</h3>
                <p className="text-gray-600 text-sm mb-4 leading-relaxed">{sample.description}</p>
                <div className="flex items-center justify-between text-sm text-gray-500 mb-4">
                  <span>{sample.tasks} samples</span>
                  <span>{sample.downloads} downloads</span>
                </div>
                <button className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-semibold py-3 rounded-lg transition-colors flex items-center justify-center gap-2">
                  <Download className="w-5 h-5" />
                  Download Free
                </button>
              </div>
            ))}
          </div>

          {/* Writing Tips */}
          <div className="mt-16 bg-indigo-50 rounded-2xl p-8 sm:p-12">
            <h2 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-6">IELTS Writing Tips</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {[
                "Plan your essay before writing to organize ideas",
                "Use a variety of sentence structures and vocabulary",
                "Address all parts of the question completely",
                "Practice writing within the time limit",
                "Review grammar and spelling carefully",
                "Use linking words to connect ideas smoothly",
              ].map((tip, index) => (
                <div key={index} className="flex items-start gap-3">
                  <CheckCircle className="w-5 h-5 text-indigo-600 flex-shrink-0 mt-0.5" />
                  <p className="text-gray-700">{tip}</p>
                </div>
              ))}
            </div>
          </div>

          {/* CTA Section */}
          <div className="mt-12 bg-gradient-to-r from-indigo-600 to-purple-600 rounded-2xl p-8 sm:p-12 text-center text-white">
            <h2 className="text-3xl sm:text-4xl font-bold mb-4">Master IELTS Writing</h2>
            <p className="text-indigo-100 mb-6 text-lg">
              Join our IELTS course with expert writing feedback and personalized improvement strategies.
            </p>
            <Link href="/courses/english">
              <button className="bg-white text-indigo-600 font-bold px-8 py-4 rounded-xl hover:bg-indigo-50 transition-colors flex items-center gap-2 mx-auto">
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

