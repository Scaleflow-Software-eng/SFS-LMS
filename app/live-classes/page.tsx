"use client";

import React from 'react';
import LiveClasses from '@/components/Zoom/LiveClasses';

export default function LiveClassesPage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-50 p-6">
      <div className="max-w-6xl mx-auto space-y-8">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-2">
            🎬 Live Classes
          </h1>
          <p className="text-lg text-gray-600">
            Explore all available live sessions and join your classes
          </p>
        </div>

        {/* Main Content */}
        <div className="bg-white rounded-lg shadow-sm p-8">
          <LiveClasses />
        </div>

        {/* Quick Stats */}
        <div className="grid md:grid-cols-3 gap-4">
          <div className="bg-white p-6 rounded-lg shadow-sm border-l-4 border-blue-500">
            <h3 className="font-semibold text-gray-900 mb-2">📊 Stats</h3>
            <ul className="text-sm text-gray-600 space-y-1">
              <li>✓ High-quality HD video</li>
              <li>✓ Interactive Q&A</li>
              <li>✓ Live chat support</li>
            </ul>
          </div>

          <div className="bg-white p-6 rounded-lg shadow-sm border-l-4 border-green-500">
            <h3 className="font-semibold text-gray-900 mb-2">✨ Features</h3>
            <ul className="text-sm text-gray-600 space-y-1">
              <li>✓ Screen sharing</li>
              <li>✓ Recording available</li>
              <li>✓ Real-time captions</li>
            </ul>
          </div>

          <div className="bg-white p-6 rounded-lg shadow-sm border-l-4 border-purple-500">
            <h3 className="font-semibold text-gray-900 mb-2">🎯 Tips</h3>
            <ul className="text-sm text-gray-600 space-y-1">
              <li>✓ Join 5 mins early</li>
              <li>✓ Test audio/video</li>
              <li>✓ Use a quiet space</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}