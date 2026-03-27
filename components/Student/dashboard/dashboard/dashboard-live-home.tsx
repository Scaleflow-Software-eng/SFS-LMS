"use client";

import { useEffect, useState } from "react";
import {
  Users, Video, TrendingUp, Sparkles,
  PlayCircle, CheckCircle2
} from "lucide-react";

export default function DashboardLiveHome() {
  const [count, setCount] = useState({ users: 120, sessions: 10 });
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    // Fake live users animation
    const interval = setInterval(() => {
      setCount(prev => ({
        users: prev.users + Math.floor(Math.random() * 3),
        sessions: prev.sessions + (Math.random() > 0.7 ? 1 : 0)
      }));
    }, 3000);

    // Progress animation
    let p = 0;
    const prog = setInterval(() => {
      p += 2;
      setProgress(p);
      if (p >= 85) clearInterval(prog);
    }, 30);

    return () => clearInterval(interval);
  }, []);

  const aiInsights = [
    "📈 Your attendance improved by 12% this week",
    "🔥 You are in top 15% active learners",
    "💡 Recommended: Join next live class for better retention",
    "⚡ Consistency streak: 5 days — keep going!"
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-100 via-blue-50 to-blue-200 p-6">

      {/* HERO */}
      <div className="bg-gradient-to-r from-blue-800 via-blue-600 to-blue-400 text-white p-6 rounded-2xl shadow-xl mb-6">
        <div className="flex justify-between items-center">

          <div>
            <div className="text-xs bg-white/20 px-3 py-1 rounded-full inline-block mb-3">
              🚀 AI Powered LMS Demo
            </div>

            <h1 className="text-3xl font-bold">Smart Learning Dashboard</h1>
            <p className="text-sm opacity-90">
              Real-time analytics + AI insights for modern education
            </p>

            <button className="mt-4 bg-white text-blue-700 px-5 py-2 rounded-full font-semibold">
              🚀 Join Live Class
            </button>
          </div>

          {/* LIVE USERS */}
          <div className="hidden md:block text-right">
            <div className="text-sm">Live Users</div>
            <div className="text-3xl font-bold">{count.users}+</div>
            <div className="text-xs opacity-80">Currently Active</div>
          </div>
        </div>
      </div>

      {/* STATS */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        {[
          { label: "Attendance", value: "85%", icon: CheckCircle2 },
          { label: "Live Sessions", value: count.sessions, icon: Video },
          { label: "Engagement", value: "92%", icon: TrendingUp },
          { label: "Active Users", value: count.users, icon: Users }
        ].map((item, i) => (
          <div key={i} className="bg-white p-4 rounded-xl shadow hover:shadow-lg transition">
            <div className="flex justify-between">
              <span className="text-sm text-gray-500">{item.label}</span>
              <item.icon size={18} className="text-blue-600"/>
            </div>
            <div className="text-2xl font-bold mt-2">{item.value}</div>
          </div>
        ))}
      </div>

      {/* AI INSIGHTS */}
      <div className="bg-white rounded-xl p-5 shadow mb-6">
        <div className="flex items-center gap-2 mb-3">
          <Sparkles className="text-blue-600"/>
          <h2 className="font-semibold">AI Insights</h2>
        </div>

        <div className="space-y-2">
          {aiInsights.map((text, i) => (
            <div key={i} className="bg-blue-50 p-3 rounded-lg text-sm">
              {text}
            </div>
          ))}
        </div>
      </div>

      {/* MAIN GRID */}
      <div className="grid md:grid-cols-2 gap-6">

        {/* PROGRESS */}
        <div className="bg-white p-5 rounded-xl shadow">
          <h2 className="font-semibold mb-4">Learning Progress</h2>

          <div className="text-3xl font-bold mb-2">{progress}%</div>

          <div className="w-full bg-gray-200 rounded-full h-3">
            <div
              className="bg-blue-600 h-3 rounded-full transition-all duration-300"
              style={{ width: `${progress}%` }}
            />
          </div>

          <p className="text-sm text-gray-500 mt-2">
            You are progressing faster than 80% of learners
          </p>
        </div>

        {/* LIVE SESSION */}
        <div className="bg-white p-5 rounded-xl shadow">
          <h2 className="font-semibold mb-4">Live Session</h2>

          <div className="border p-4 rounded-lg bg-blue-50">
            <div className="font-medium">Spoken English - Live</div>
            <div className="text-sm text-gray-500">Rahul Sharma</div>

            <button className="mt-3 bg-blue-600 text-white px-4 py-2 rounded-lg flex items-center gap-2">
              <PlayCircle size={16}/> Join Now
            </button>
          </div>
        </div>

      </div>
    </div>
  );
}