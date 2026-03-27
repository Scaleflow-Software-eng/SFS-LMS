"use client";

/**
 * STUDENT LIVE CLASSES PAGE
 * 
 * यह page students को दिखाएगा:
 * 1. सभी upcoming live classes की list
 * 2. "Join Now" button
 * 3. Join करने पर Zoom meeting खुलेगी
 */

import { useState } from "react";

import LiveClasses from "@/components/Zoom/LiveClassesStudent";
export default function StudentLiveClassesPage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-50 p-6">
      <div className="max-w-6xl mx-auto space-y-8">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-2">
            🎓 Live Classes
          </h1>
          <p className="text-lg text-gray-600">
            Join your interactive learning sessions with instructors
          </p>
        </div>

        {/* Live Classes Grid */}
        <LiveClasses showOnlyEnrolledCourses={true} />

        {/* Info Section */}
        <div className="grid md:grid-cols-3 gap-4 mt-12">
          <div className="bg-white p-6 rounded-lg shadow-sm border-l-4 border-blue-500">
            <h3 className="font-semibold text-gray-900 mb-2">📱 Requirements</h3>
            <ul className="text-sm text-gray-600 space-y-1">
              <li>✓ Stable internet connection</li>
              <li>✓ Camera & microphone enabled</li>
              <li>✓ Modern web browser</li>
            </ul>
          </div>

          <div className="bg-white p-6 rounded-lg shadow-sm border-l-4 border-green-500">
            <h3 className="font-semibold text-gray-900 mb-2">⏰ Tips</h3>
            <ul className="text-sm text-gray-600 space-y-1">
              <li>✓ Join 5 mins before class</li>
              <li>✓ Use your real name</li>
              <li>✓ Mute when not speaking</li>
            </ul>
          </div>

          <div className="bg-white p-6 rounded-lg shadow-sm border-l-4 border-purple-500">
            <h3 className="font-semibold text-gray-900 mb-2">🎯 Features</h3>
            <ul className="text-sm text-gray-600 space-y-1">
              <li>✓ HD Video & Audio</li>
              <li>✓ Screen Sharing</li>
              <li>✓ Chat & Q&A</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
