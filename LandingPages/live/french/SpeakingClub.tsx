"use client";
import React, { useState, useEffect, useRef, useCallback } from "react";
import { motion, AnimatePresence, useAnimation } from "framer-motion";
import {
  CheckCircle,
  ArrowRight,
  MessageCircle,
  Users,
  BookOpen,
  Award,
  Globe,
  Sparkles,
  X,
  Mic,
  Calendar,
  Video,
  TrendingUp,
  Star,
} from "lucide-react";

// ─── Types ────────────────────────────────────────────────────────────────────

interface FormState {
  name: string;
  email: string;
  level: string;
  goal: string;
  consent: boolean;
}

// ─── Replay on Scroll Hook ────────────────────────────────────────────────────

function useReplayOnScroll(): [React.RefObject<HTMLDivElement>, ReturnType<typeof useAnimation>] {
  const controls = useAnimation();
  const ref = useRef<HTMLDivElement>(null);

  const handleIntersection = useCallback(
    ([entry]: IntersectionObserverEntry[]) => {
      if (entry.isIntersecting) controls.start("visible");
      else controls.start("hidden");
    },
    [controls]
  );

  useEffect(() => {
    if (!ref.current) return;
    const observer = new IntersectionObserver(handleIntersection, { threshold: 0.2 });
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, [handleIntersection]);

  return [ref, controls];
}

// ─── Fade Up Variants ─────────────────────────────────────────────────────────

import type { Variants } from "framer-motion";

const fadeup: Variants = {
  hidden: { opacity: 0, y: 50 },
  visible: (i: number = 1) => ({
    opacity: 1,
    y: 0,
    transition: {
      delay: i * 0.12,
      duration: 0.65,
      type: "spring",
      stiffness: 55,
      damping: 18,
    },
  }),
};

// ─── Confetti SVG ─────────────────────────────────────────────────────────────

function ConfettiIcon({ className = "w-24 h-24" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 100 100" fill="none" aria-hidden style={{ display: "block", margin: "0 auto" }}>
      <circle cx="50" cy="55" r="18" fill="#3b82f6" />
      <circle cx="50" cy="55" r="12" fill="#fff" opacity={0.7} />
      <circle cx="70" cy="65" r="3.2" fill="#f59e42" />
      <circle cx="36" cy="41" r="2.5" fill="#71e37e" />
      <circle cx="66" cy="39" r="2.5" fill="#fd68b1" />
      <circle cx="28" cy="69" r="3" fill="#eab308" />
      <circle cx="60" cy="80" r="1.8" fill="#38bdf8" />
      <circle cx="42" cy="80" r="1.8" fill="#a855f7" />
      <rect x="48" y="18" width="4" height="15" rx="2" fill="#3b82f6" />
      <rect x="49" y="15" width="2" height="3" rx="1" fill="#f59e42" />
      <rect x="68" y="31" width="4" height="9" rx="2" transform="rotate(30 68 31)" fill="#38bdf8" />
      <rect x="77" y="53" width="2.5" height="8.5" rx="1.2" transform="rotate(58 77 53)" fill="#eab308" />
      <rect x="10" y="61" width="2.5" height="8.5" rx="1.2" transform="rotate(-22 10 61)" fill="#a855f7" />
    </svg>
  );
}

// ─── Word Bubble ──────────────────────────────────────────────────────────────

function WordBubble({
  word,
  translation,
  emoji,
  style = {},
}: {
  word: string;
  translation: string;
  emoji: string;
  style?: React.CSSProperties;
}) {
  return (
    <div className="relative flex flex-col items-center animate-appear-pop" style={style}>
      <span
        className="inline-block px-4 py-2 rounded-full bg-white text-blue-700 font-bold shadow-lg border-2 border-blue-200"
        style={{ fontFamily: "'Fredoka', sans-serif" }}
      >
        {word}
      </span>
      <span
        className="mt-2 text-xs text-gray-600 bg-blue-50 px-2 py-1 rounded shadow border border-blue-100 whitespace-nowrap"
        style={{ fontFamily: "'Fredoka', sans-serif" }}
      >
        {emoji} {translation}
      </span>
    </div>
  );
}

// ─── Level Stack ─────────────────────────────────────────────────────────────

function LevelStack() {
  const levels = [
    { code: "A1–A2", color: "from-blue-400 to-blue-600" },
    { code: "B1",    color: "from-indigo-400 to-indigo-600" },
    { code: "B2",    color: "from-green-400 to-green-600" },
    { code: "C1+",   color: "from-pink-400 to-pink-600" },
  ];
  return (
    <div className="flex flex-col items-center space-y-3 select-none pointer-events-none">
      {levels.map((lv, i) => (
        <div
          key={lv.code}
          className={`w-20 h-14 bg-gradient-to-br ${lv.color} rounded-xl border-4 border-white shadow-xl flex items-center justify-center font-black text-base text-white animate-float-stack`}
          style={{ animationDelay: `${i * 0.3}s`, fontFamily: "'Schoolbell', cursive" }}
        >
          {lv.code}
        </div>
      ))}
      <span
        className="mt-3 text-xs bg-white/80 px-3 py-1 rounded-full shadow text-blue-700 font-semibold border border-blue-100"
        style={{ fontFamily: "'Fredoka', sans-serif" }}
      >
        All Levels 🇫🇷
      </span>
    </div>
  );
}

// ─── Consultation Modal ───────────────────────────────────────────────────────

function ConsultationModal({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) {
  const [step, setStep] = useState(0);
  const [form, setForm] = useState<FormState>({ name: "", email: "", level: "", goal: "", consent: false });
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);

  const LEVELS = ["Beginner (A1–A2)", "Intermediate (B1–B2)", "Advanced (C1+)", "Not Sure"];
  const steps = ["Name", "Email", "Level", "Goal"];

  function next() {
    if (step < 3) setStep((s) => s + 1);
    else void submit();
  }
  function back() {
    setStep((s) => Math.max(0, s - 1));
  }

  function onChange(e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) {
    const t = e.target as HTMLInputElement;
    setForm((f) => ({ ...f, [t.name]: t.type === "checkbox" ? t.checked : t.value }));
  }

  async function submit() {
    setLoading(true);
    try {
      await fetch("/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...form, source: "fr-speakingclub", submittedAt: new Date().toISOString() }),
      });
    } catch {
      /* silent */
    }
    setTimeout(() => {
      setLoading(false);
      setDone(true);
    }, 900);
  }

  useEffect(() => {
    if (!isOpen) {
      setStep(0);
      setDone(false);
      setForm({ name: "", email: "", level: "", goal: "", consent: false });
    }
  }, [isOpen]);

  const canAdvance =
    (step === 0 && !!form.name) ||
    (step === 1 && !!form.email && form.email.includes("@")) ||
    (step === 2 && !!form.level) ||
    (step === 3 && !!form.goal && form.consent);

  const inputCls =
    "mt-2 block w-full px-4 py-2.5 border border-blue-200 rounded-lg focus:ring-2 focus:ring-blue-400 outline-none transition shadow-sm text-gray-800 bg-white placeholder-gray-400 text-sm";

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          className="fixed inset-0 z-[300] flex items-center justify-center p-4"
          style={{ background: "rgba(255,255,255,0.4)", backdropFilter: "blur(16px)" }}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={(e) => {
            if (e.target === e.currentTarget) onClose();
          }}
        >
          <motion.div
            initial={{ scale: 0.85, y: 40, opacity: 0 }}
            animate={{ scale: 1, y: 0, opacity: 1 }}
            exit={{ scale: 0.85, y: 40, opacity: 0 }}
            transition={{ type: "spring", stiffness: 280, damping: 25 }}
            className="w-full max-w-md bg-white rounded-2xl shadow-2xl relative overflow-hidden"
          >
            <div className="h-1" style={{ background: "linear-gradient(90deg,#3b82f6,#6366f1,#fbbf24)" }} />
            <div className="p-8">
              <button
                onClick={onClose}
                type="button"
                aria-label="Close"
                className="absolute top-4 right-4 text-gray-400 hover:text-blue-600 transition"
              >
                <X className="w-5 h-5" />
              </button>

              {/* Progress */}
              <div className="flex gap-1.5 mb-6">
                {steps.map((_, i) => (
                  <div key={i} className="flex-1 h-1.5 rounded-full bg-gray-100 overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-500"
                      style={{
                        width: i <= step ? "100%" : "0%",
                        background: "linear-gradient(90deg,#3b82f6,#6366f1)",
                      }}
                    />
                  </div>
                ))}
              </div>

              {done ? (
                <motion.div
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="text-center py-6"
                >
                  <div className="w-36 h-36 mx-auto mb-4 relative">
                    <ConfettiIcon className="w-36 h-36" />
                    <span
                      className="absolute -top-6 left-1/2 -translate-x-1/2 text-lg text-blue-500 font-bold whitespace-nowrap animate-wiggle"
                      style={{ fontFamily: "'Schoolbell', cursive" }}
                    >
                      Félicitations ! 🎉
                    </span>
                  </div>
                  <h3 className="text-2xl font-extrabold text-blue-700 mb-2" style={{ fontFamily: "'Schoolbell', cursive" }}>
                    Request Received!
                  </h3>
                  <p className="text-gray-500 text-sm mb-6" style={{ fontFamily: "'Fredoka', sans-serif" }}>
                    Our team will match you to your perfect group very soon.
                  </p>
                  <button
                    onClick={onClose}
                    type="button"
                    className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-semibold py-2.5 px-8 rounded-lg shadow-md hover:shadow-lg transition"
                  >
                    Close
                  </button>
                </motion.div>
              ) : (
                <>
                  <div className="mb-5">
                    <h3
                      className="text-xl font-extrabold text-blue-700 flex items-center gap-2"
                      style={{ fontFamily: "'Schoolbell', cursive" }}
                    >
                      <MessageCircle className="w-6 h-6 text-blue-500 animate-bounce" />
                      Book Your Free Consultation
                    </h3>
                    <p className="text-gray-400 text-xs mt-1" style={{ fontFamily: "'Fredoka', sans-serif" }}>
                      Step {step + 1} of 4 — {steps[step]}
                    </p>
                  </div>

                  <div
                    className="mb-5 flex items-center gap-2 px-4 py-3 rounded-xl bg-blue-50 border border-blue-100 text-sm text-blue-700 font-semibold"
                    style={{ fontFamily: "'Fredoka', sans-serif" }}
                  >
                    🗨️ Parlez-vous français? — Do you speak French?
                  </div>

                  <AnimatePresence mode="wait">
                    <motion.div
                      key={step}
                      initial={{ opacity: 0, x: 20 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: -20 }}
                      transition={{ duration: 0.2 }}
                    >
                      {step === 0 && (
                        <label className="block text-gray-700 font-semibold text-sm">
                          Your first name
                          <input
                            autoFocus
                            name="name"
                            type="text"
                            value={form.name}
                            onChange={onChange}
                            className={inputCls}
                            placeholder="Your name"
                            required
                          />
                        </label>
                      )}
                      {step === 1 && (
                        <label className="block text-gray-700 font-semibold text-sm">
                          Email address
                          <input
                            autoFocus
                            name="email"
                            type="email"
                            value={form.email}
                            onChange={onChange}
                            className={inputCls}
                            placeholder="your@email.com"
                            required
                          />
                        </label>
                      )}
                      {step === 2 && (
                        <label className="block text-gray-700 font-semibold text-sm">
                          Your French level
                          <select
                            name="level"
                            value={form.level}
                            onChange={onChange}
                            className={inputCls + " cursor-pointer"}
                            required
                          >
                            <option value="">Choose level</option>
                            {LEVELS.map((l) => (
                              <option key={l} value={l}>{l}</option>
                            ))}
                          </select>
                        </label>
                      )}
                      {step === 3 && (
                        <div className="space-y-3">
                          <label className="block text-gray-700 font-semibold text-sm">
                            Your speaking goal
                            <input
                              name="goal"
                              type="text"
                              value={form.goal}
                              onChange={onChange}
                              className={inputCls}
                              placeholder="Travel, DELF B1, confidence…"
                              required
                            />
                          </label>
                          <label
                            className="flex items-start gap-3 text-gray-500 text-xs cursor-pointer mt-2"
                            style={{ fontFamily: "'Fredoka', sans-serif" }}
                          >
                            <input
                              name="consent"
                              type="checkbox"
                              checked={form.consent}
                              onChange={onChange}
                              className="mt-0.5 w-4 h-4 rounded accent-blue-500 flex-shrink-0"
                              required
                            />
                            I agree to be contacted about sessions and offers.
                          </label>
                        </div>
                      )}
                    </motion.div>
                  </AnimatePresence>

                  <div className="flex justify-between items-center mt-6">
                    {step > 0 ? (
                      <button
                        type="button"
                        onClick={back}
                        className="text-gray-400 hover:text-blue-600 text-sm transition"
                        style={{ fontFamily: "'Quicksand', sans-serif" }}
                      >
                        ← Back
                      </button>
                    ) : (
                      <div />
                    )}
                    <motion.button
                      type="button"
                      onClick={next}
                      disabled={!canAdvance}
                      whileHover={canAdvance ? { scale: 1.04 } : {}}
                      whileTap={canAdvance ? { scale: 0.97 } : {}}
                      className="inline-flex items-center gap-2 px-7 py-2.5 rounded-lg bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-bold text-sm disabled:opacity-30 shadow-md hover:shadow-lg transition"
                      style={{ fontFamily: "'Quicksand', sans-serif" }}
                    >
                      {loading ? (
                        <span className="flex items-center gap-2">
                          <svg className="animate-spin w-4 h-4" viewBox="0 0 16 16" fill="none">
                            <circle cx="8" cy="8" r="7" stroke="white" strokeOpacity=".3" strokeWidth="2" />
                            <path d="M15 8A7 7 0 008 1" stroke="white" strokeWidth="2" strokeLinecap="round" />
                          </svg>
                          Booking…
                        </span>
                      ) : (
                        <>
                          {step === 3 ? "Book Call" : "Continue"}
                          <ArrowRight className="w-4 h-4" />
                        </>
                      )}
                    </motion.button>
                  </div>
                </>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

// ─── Main ─────────────────────────────────────────────────────────────────────

export default function SpeakingClub() {
  const [formOpen, setFormOpen] = useState(false);

  const [heroRef, heroAnim] = useReplayOnScroll();
  const [planRef, planAnim] = useReplayOnScroll();
  const [levelsRef, levelsAnim] = useReplayOnScroll();
  const [sessionRef, sessionAnim] = useReplayOnScroll();
  const [vsRef, vsAnim] = useReplayOnScroll();
  const [whoRef, whoAnim] = useReplayOnScroll();
  const [outcomesRef, outcomesAnim] = useReplayOnScroll();
  const [faqRef, faqAnim] = useReplayOnScroll();
  const [ctaRef, ctaAnim] = useReplayOnScroll();

  const vocabBubbles = [
    { word: "Parler",    translation: "To speak",    emoji: "🗣️" },
    { word: "Confiance", translation: "Confidence",  emoji: "💪" },
    { word: "Apprendre", translation: "To learn",    emoji: "📚" },
    { word: "Ensemble",  translation: "Together",    emoji: "👥" },
    { word: "Succès",    translation: "Success",     emoji: "🏆" },
  ];

  const plan = [
    { n: "01", icon: <Calendar className="w-6 h-6 text-white" />, color: "from-blue-400 to-blue-600",    title: "8 Live Sessions / Month",   desc: "Consistent, student-driven conversations every week — never miss a beat." },
    { n: "02", icon: <Users    className="w-6 h-6 text-white" />, color: "from-green-400 to-green-600",  title: "Small Level Groups",         desc: "Practice exactly suited to your skill — always challenged, just right." },
    { n: "03", icon: <Star     className="w-6 h-6 text-white" />, color: "from-pink-400 to-pink-600",    title: "Simple Honest Billing",      desc: "One clear price. No hidden fees, no surprise charges." },
    { n: "04", icon: <Award    className="w-6 h-6 text-white" />, color: "from-indigo-400 to-indigo-600",title: "Native-Level Instructors",   desc: "Every session led by experienced, certified French teachers." },
    { n: "05", icon: <Video    className="w-6 h-6 text-white" />, color: "from-amber-400 to-orange-500", title: "Full Session Recordings",    desc: "Review every lesson on your own schedule — never fall behind." },
    { n: "06", icon: <TrendingUp className="w-6 h-6 text-white"/>,color: "from-teal-400 to-teal-600",   title: "Measurable Progress",        desc: "Step-by-step structured improvement you'll actually feel." },
  ];

  const levels = [
    { code: "A1–A2", label: "Foundation", desc: "Build confidence, master pronunciation & everyday expressions", color: "from-blue-500 to-blue-700",     border: "border-blue-200",   bg: "from-blue-50 to-white" },
    { code: "B1–B2", label: "Fluency",    desc: "Idioms, spontaneous conversation & natural expression",          color: "from-indigo-500 to-indigo-700", border: "border-indigo-200", bg: "from-indigo-50 to-white" },
    { code: "C1+",   label: "Mastery",    desc: "Nuance, speed, tone & native-level conversation",                color: "from-green-500 to-green-700",   border: "border-green-200",  bg: "from-green-50 to-white" },
  ];

  const session = [
    { emoji: "☀️", text: "Relaxed warm-up & icebreakers" },
    { emoji: "💬", text: "Guided speaking activities & prompts" },
    { emoji: "🎭", text: "Real-world role-play & scenarios" },
    { emoji: "📖", text: "Vocabulary building & phrase mastery" },
    { emoji: "✨", text: "Live corrections & warm encouragement" },
  ];

  const vsRows = [
    { feature: "Regular, reliable sessions",  us: "✔ Every week, structured",    them: "❌ Irregular & inconsistent" },
    { feature: "Measurable progress",          us: "✔ Level-based monitoring",    them: "❌ Little real improvement" },
    { feature: "Expert guidance",              us: "✔ Certified instructors",     them: "⚠ No structure or feedback" },
    { feature: "Encouraging community",        us: "✔ Small groups, warm support",them: "❌ Speaking anxiety lingers" },
    { feature: "Session recordings",           us: "✔ Available for revision",    them: "❌ Often not provided" },
    { feature: "Exam preparation (DELF)",      us: "✔ Built into lessons",        them: "⚠ Optional or extra" },
  ];

  const whoFor = [
    "You crave real-world French conversation",
    "Hesitation or anxiety holds you back",
    "You understand French but can't respond fast",
    "Prepping for travel, interviews, or DELF/TEF",
    "You want gentle, structured, steady progress",
  ];

  const outcomes = [
    { emoji: "🗣️", title: "Speak Naturally",       desc: "Confident, fluid conversation — no more second-guessing" },
    { emoji: "⚡",  title: "Zero Hesitation",       desc: "Respond instantly without mentally translating first" },
    { emoji: "🎵",  title: "Perfect Pronunciation", desc: "Sound polished, natural & distinctly French" },
    { emoji: "🧠",  title: "Think in French",       desc: "Your brain rewires — French becomes instinct" },
    { emoji: "🌍",  title: "Feel at Home",          desc: "Comfortable in any real-world French conversation" },
    { emoji: "🏆",  title: "Exam-Ready",            desc: "Proven to boost DELF, TEF & TCF oral results" },
  ];

  const faqs = [
    { q: "Are sessions live and interactive?",   a: "Every session is 100% live, instructor-guided, and designed for genuine back-and-forth conversation — not passive listening." },
    { q: "What if I miss a session?",            a: "Full recordings are always available on your student portal to review at any time, at your own pace." },
    { q: "Is this good for complete beginners?", a: "Absolutely. We have dedicated A1–A2 groups with a supportive, encouraging pace built specifically for newcomers." },
    { q: "Will it help with DELF / TEF / TCF?", a: "Yes — regular structured practice with expert feedback is one of the most proven ways to boost your oral exam performance." },
    { q: "How do I enroll or get a demo?",       a: "Click 'Book Free Consultation' to get all your doubts cleared and experience our classes firsthand." },
  ];

  return (
    <div className="bg-white text-gray-900 w-full overflow-x-hidden relative" style={{ fontFamily: "'Quicksand', 'Fredoka', Arial, sans-serif" }}>

      {/* ── Global Styles ── */}
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Schoolbell&family=Quicksand:wght@500;600;700&family=Fredoka:wght@400;500;600&display=swap');
        *, *::before, *::after { box-sizing: border-box; }
        ::selection { background: rgba(59,130,246,0.18); }

        .animate-appear-pop {
          animation: appearpop 0.66s cubic-bezier(0.21, 0.6, 0.4, 1.26) both;
        }
        @keyframes appearpop {
          0%   { opacity: 0; transform: scale(0.6) rotate(-14deg); }
          55%  { opacity: 1; transform: scale(1.1) rotate(6deg); }
          100% { opacity: 1; transform: scale(1) rotate(0deg); }
        }
        .animate-float-stack {
          animation: floatstack 2.2s ease-in-out infinite alternate;
        }
        @keyframes floatstack {
          0%   { transform: translateY(0); }
          100% { transform: translateY(-10px); }
        }
        .animate-wiggle {
          animation: wiggle 1.2s infinite alternate;
        }
        @keyframes wiggle {
          0%   { transform: rotate(-7deg); }
          100% { transform: rotate(9deg); }
        }
        .animate-bounce-x {
          animation: bounce-x 1.3s infinite;
        }
        @keyframes bounce-x {
          0%, 100% { transform: translateX(0); }
          50%      { transform: translateX(7px); }
        }
        .animate-gradient-x {
          background-size: 400%;
          animation: gradient-x 5s ease-in-out infinite;
        }
        @keyframes gradient-x {
          0%   { background-position: 0% 50%; }
          50%  { background-position: 100% 50%; }
          100% { background-position: 0% 50%; }
        }
        .animate-float-bg {
          animation: floatbg 9s ease-in-out infinite alternate;
        }
        @keyframes floatbg {
          0%   { transform: translate(0, 0); }
          100% { transform: translate(35px, -25px); }
        }
        .animate-pulse-slow {
          animation: pulseslow 2.5s ease-in-out infinite;
        }
        @keyframes pulseslow {
          0%, 100% { opacity: 1; }
          50%      { opacity: 0.55; }
        }
        ::-webkit-scrollbar { width: 5px; }
        ::-webkit-scrollbar-track { background: #eff6ff; }
        ::-webkit-scrollbar-thumb { background: #93c5fd; border-radius: 3px; }
      `}</style>

      {/* Floating background icons */}
      {([
        { Icon: Globe,    cls: "absolute left-8 top-24 animate-float-bg",        color: "text-blue-200",   size: 80 },
        { Icon: BookOpen, cls: "absolute right-10 top-44 animate-float-bg",      color: "text-indigo-200", size: 70 },
        { Icon: Sparkles, cls: "absolute left-[40%] top-8 animate-pulse-slow",   color: "text-yellow-300", size: 60 },
        { Icon: Mic,      cls: "absolute right-[15%] top-96 animate-float-bg",   color: "text-pink-200",   size: 55 },
      ] as const).map(({ Icon, cls, color, size }, i) => (
        <span key={i} className={`pointer-events-none ${cls}`} aria-hidden="true">
          <Icon className={color} style={{ width: size, height: size, opacity: 0.45 }} />
        </span>
      ))}

      {/* ══════════════════════════════════════════════════════════ HERO */}
      <section
        ref={heroRef}
        className="relative w-full flex items-center bg-gradient-to-br from-blue-600 via-blue-700 to-indigo-800 overflow-hidden select-none"
        style={{ minHeight: "100vh" }}
      >
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_50%,rgba(255,255,255,0.10),transparent_50%)] pointer-events-none" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_75%_80%,rgba(255,255,255,0.05),transparent_50%)] pointer-events-none" />
        <div className="absolute -top-32 -right-32 w-96 h-96 rounded-full bg-white/5 pointer-events-none" />
        <div className="absolute bottom-20 -left-24 w-72 h-72 rounded-full bg-white/5 pointer-events-none" />

        <div className="relative max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-24 w-full z-10">
          <div className="flex flex-col xl:flex-row xl:items-center gap-14">

            {/* Left */}
            <div className="flex-1">
              <motion.div
                initial="hidden"
                animate={heroAnim}
                variants={{ hidden: {}, visible: { transition: { staggerChildren: 0.08 } } }}
              >
                {/* Badge */}
                <motion.div
                  variants={fadeup}
                  custom={0}
                  className="inline-flex items-center gap-2 bg-white/10 backdrop-blur-sm px-5 py-2.5 rounded-full border border-white/20 mb-8 shadow-lg"
                >
                  <span className="text-xl animate-bounce">🇫🇷</span>
                  <span className="text-white font-semibold text-sm" style={{ fontFamily: "'Fredoka', sans-serif" }}>
                    French Speaking Club · <span className="italic opacity-80">Live Sessions</span>
                  </span>
                </motion.div>

                {/* H1 */}
                <motion.h1
                  variants={fadeup}
                  custom={1}
                  className="font-extrabold text-white leading-tight mb-6 drop-shadow-lg"
                  style={{ fontFamily: "'Schoolbell', cursive", fontSize: "clamp(2.8rem, 6vw, 4.8rem)" }}
                >
                  <span className="animate-gradient-x bg-gradient-to-r from-white via-blue-200 to-white bg-clip-text text-transparent inline-block">
                    Speak Real French,
                  </span>
                  <br />
                  <span className="animate-gradient-x bg-gradient-to-r from-yellow-300 via-blue-100 to-indigo-200 bg-clip-text text-transparent inline-block">
                    with Confidence!
                  </span>
                </motion.h1>

                {/* Vocab bubbles */}
                <motion.div variants={fadeup} custom={1.5} className="flex gap-4 flex-wrap mb-8">
                  {vocabBubbles.map((b, i) => (
                    <WordBubble key={i} {...b} style={{ animationDelay: `${i * 0.7}s` }} />
                  ))}
                </motion.div>

                {/* Sub */}
                <motion.p
                  variants={fadeup}
                  custom={2}
                  className="text-xl text-blue-100 max-w-xl mb-10 leading-relaxed"
                  style={{ fontFamily: "'Fredoka', sans-serif" }}
                >
                  Join live small-group sessions focused on{" "}
                  <span className="font-bold text-white underline underline-offset-4 decoration-wavy decoration-yellow-300">
                    real conversation
                  </span>
                  , make friends, and{" "}
                  <span className="font-bold text-white">speak with confidence</span>!{" "}
                  <span className="animate-pulse inline-block">🎉</span>
                </motion.p>

                {/* CTAs */}
                <motion.div
                  variants={fadeup}
                  custom={3}
                  className="flex flex-col sm:flex-row items-start sm:items-center gap-5 mb-10"
                >
                  <motion.button
                    type="button"
                    whileHover={{ scale: 1.06, boxShadow: "0 8px 30px rgba(255,255,255,0.25)" }}
                    whileTap={{ scale: 0.97 }}
                    onClick={() => setFormOpen(true)}
                    className="inline-flex items-center gap-2 bg-white hover:bg-blue-50 text-blue-700 text-lg font-bold px-8 py-4 rounded-xl shadow-xl transition"
                    style={{ fontFamily: "'Quicksand', sans-serif" }}
                  >
                    Book Free Consultation
                    <ArrowRight className="w-5 h-5 animate-bounce-x" />
                  </motion.button>
                  <div className="flex flex-col gap-2">
                    <span className="text-white text-sm font-semibold flex items-center gap-2" style={{ fontFamily: "'Fredoka', sans-serif" }}>
                      <CheckCircle className="w-5 h-5 text-green-300 animate-pulse" /> 100% Live · Expert Instructors
                    </span>
                    <span className="text-white text-sm font-semibold flex items-center gap-2" style={{ fontFamily: "'Fredoka', sans-serif" }}>
                      <CheckCircle className="w-5 h-5 text-green-300 animate-pulse" /> All Levels · DELF/DALF Ready
                    </span>
                  </div>
                </motion.div>

                {/* Stat pills */}
                <motion.div variants={fadeup} custom={4} className="flex flex-wrap gap-3">
                  {[
                    { val: "8",    label: "Sessions / mo",   bg: "bg-blue-500/20"   },
                    { val: "3+",   label: "Level groups",    bg: "bg-indigo-500/20" },
                    { val: "99%",  label: "Confidence boost",bg: "bg-green-500/20"  },
                    { val: "100%", label: "Live teaching",   bg: "bg-yellow-500/20" },
                  ].map((s) => (
                    <div key={s.label} className={`${s.bg} backdrop-blur-sm border border-white/20 px-5 py-3 rounded-2xl text-center`}>
                      <div className="text-2xl font-black text-white" style={{ fontFamily: "'Schoolbell', cursive" }}>{s.val}</div>
                      <div className="text-white/60 text-xs mt-0.5" style={{ fontFamily: "'Fredoka', sans-serif" }}>{s.label}</div>
                    </div>
                  ))}
                </motion.div>
              </motion.div>
            </div>

            {/* Right: level stack */}
            <div className="hidden xl:flex flex-col items-center flex-shrink-0">
              <LevelStack />
            </div>
          </div>
        </div>

        {/* Wave divider */}
        <div className="absolute bottom-0 left-0 right-0">
          <svg viewBox="0 0 1440 80" fill="none" className="w-full h-auto">
            <path d="M0 80L60 70C120 60 240 40 360 33C480 26 600 33 720 36C840 40 960 40 1080 43C1200 47 1320 53 1380 56L1440 60V80H0Z" fill="white" />
          </svg>
        </div>
      </section>

      {/* ════════════════════════════════════════════════════ MONTHLY PLAN */}
      <section ref={planRef} className="py-20 px-4 sm:px-6 lg:px-8 bg-gradient-to-b from-white to-gray-50">
        <div className="max-w-6xl mx-auto">
          <motion.div className="text-center mb-14" initial="hidden" animate={planAnim} variants={fadeup} custom={0}>
            <div className="flex items-center justify-center gap-3 mb-3">
              <div className="h-px w-8 bg-blue-300" />
              <span className="text-blue-600 text-xs font-bold tracking-[0.25em] uppercase" style={{ fontFamily: "'Fredoka', sans-serif" }}>How It Works</span>
              <div className="h-px w-8 bg-blue-300" />
            </div>
            <h2 className="text-4xl md:text-5xl font-extrabold mb-4 text-gray-900" style={{ fontFamily: "'Schoolbell', cursive" }}>
              The Monthly Plan
            </h2>
            <div className="w-24 h-1 bg-blue-600 mx-auto rounded-full" />
            <p className="text-gray-500 text-lg max-w-lg mx-auto mt-4" style={{ fontFamily: "'Fredoka', sans-serif" }}>
              A clear structure, expert support, and measurable progress — without overwhelm.
            </p>
          </motion.div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {plan.map((item, i) => (
              <motion.div
                key={item.n}
                custom={i}
                variants={fadeup}
                initial="hidden"
                animate={planAnim}
                whileHover={{ scale: 1.03, rotate: i % 2 === 0 ? -1 : 1 }}
                className="group bg-white p-8 rounded-2xl shadow-xl hover:shadow-2xl border-2 border-white hover:border-blue-200 relative overflow-visible transition-all duration-300 cursor-default"
              >
                <div className="absolute -top-4 left-6">
                  <span className="px-3 py-1 text-xs font-bold rounded-full shadow bg-blue-100 text-blue-700" style={{ fontFamily: "'Fredoka', sans-serif" }}>
                    {item.n}
                  </span>
                </div>
                <div className="flex items-start gap-4 mt-2">
                  <div className={`flex-shrink-0 w-12 h-12 bg-gradient-to-br ${item.color} rounded-xl flex items-center justify-center shadow-md group-hover:scale-110 group-hover:rotate-6 transition-all`}>
                    {item.icon}
                  </div>
                  <div>
                    <div className="font-bold text-gray-900 text-base mb-1.5" style={{ fontFamily: "'Fredoka', sans-serif" }}>{item.title}</div>
                    <div className="text-gray-500 text-sm leading-relaxed" style={{ fontFamily: "'Quicksand', sans-serif" }}>{item.desc}</div>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ════════════════════════════════════════════════════════ LEVELS */}
      <section ref={levelsRef} className="max-w-6xl mx-auto py-20 px-4 sm:px-6 lg:px-8">
        <motion.div className="text-center mb-14" initial="hidden" animate={levelsAnim} variants={fadeup} custom={0}>
          <div className="flex items-center justify-center gap-3 mb-3">
            <div className="h-px w-8 bg-blue-300" />
            <span className="text-blue-600 text-xs font-bold tracking-[0.25em] uppercase" style={{ fontFamily: "'Fredoka', sans-serif" }}>Levels</span>
            <div className="h-px w-8 bg-blue-300" />
          </div>
          <h2 className="text-4xl md:text-5xl font-extrabold mb-4 text-gray-900" style={{ fontFamily: "'Schoolbell', cursive" }}>
            Choose Your Level
          </h2>
          <div className="w-24 h-1 bg-blue-600 mx-auto rounded-full" />
          <p className="text-gray-500 text-lg max-w-lg mx-auto mt-4" style={{ fontFamily: "'Fredoka', sans-serif" }}>
            You&apos;re matched to just-right conversations — never thrown in the deep end.
          </p>
        </motion.div>

        <div className="grid sm:grid-cols-3 gap-8">
          {levels.map((lv, i) => (
            <motion.div
              key={lv.code}
              custom={i}
              variants={fadeup}
              initial="hidden"
              animate={levelsAnim}
              whileHover={{ y: -8, scale: 1.02 }}
              className={`group bg-gradient-to-br ${lv.bg} rounded-2xl border-2 ${lv.border} p-10 text-center shadow-lg hover:shadow-2xl transition-all duration-300 cursor-default`}
            >
              <div
                className={`w-20 h-20 bg-gradient-to-br ${lv.color} rounded-full text-white font-black text-2xl flex items-center justify-center mx-auto mb-5 shadow-lg group-hover:scale-110 transition-transform`}
                style={{ fontFamily: "'Schoolbell', cursive" }}
              >
                {lv.code}
              </div>
              <div className="font-extrabold text-xl text-gray-900 mb-3" style={{ fontFamily: "'Fredoka', sans-serif" }}>{lv.label}</div>
              <div className="text-gray-500 text-sm leading-relaxed" style={{ fontFamily: "'Quicksand', sans-serif" }}>{lv.desc}</div>
            </motion.div>
          ))}
        </div>
      </section>

      {/* ════════════════════════════════════════════ IN EVERY SESSION */}
      <section
        ref={sessionRef}
        className="py-20 px-4 sm:px-6 lg:px-8 bg-gradient-to-br from-blue-600 to-indigo-700 relative overflow-hidden"
      >
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_70%_30%,rgba(255,255,255,0.06),transparent_55%)] pointer-events-none" />

        <div className="max-w-5xl mx-auto relative z-10">
          <motion.div className="text-center mb-12" initial="hidden" animate={sessionAnim} variants={fadeup} custom={0}>
            <div className="flex items-center justify-center gap-3 mb-3">
              <div className="h-px w-8 bg-blue-300/50" />
              <span className="text-blue-200 text-xs font-bold tracking-[0.25em] uppercase" style={{ fontFamily: "'Fredoka', sans-serif" }}>Every Session</span>
              <div className="h-px w-8 bg-blue-300/50" />
            </div>
            <h2 className="text-4xl md:text-5xl font-extrabold text-white drop-shadow-lg mb-4" style={{ fontFamily: "'Schoolbell', cursive" }}>
              What Happens Inside
            </h2>
            <div className="w-24 h-1 bg-white/30 mx-auto rounded-full" />
            <p className="text-blue-100 text-lg max-w-lg mx-auto mt-4" style={{ fontFamily: "'Fredoka', sans-serif" }}>
              Interactive, practical, and entirely about speaking — not passive lectures.
            </p>
          </motion.div>

          <div className="grid sm:grid-cols-2 gap-4 mb-8">
            {session.map((item, i) => (
              <motion.div
                key={i}
                custom={i}
                variants={fadeup}
                initial="hidden"
                animate={sessionAnim}
                whileHover={{ x: 6 }}
                className="flex items-center gap-5 px-6 py-5 rounded-2xl bg-white/10 border border-white/20 backdrop-blur-sm group cursor-default"
              >
                <span className="text-3xl flex-shrink-0">{item.emoji}</span>
                <span className="text-white font-semibold" style={{ fontFamily: "'Quicksand', sans-serif" }}>{item.text}</span>
                <ArrowRight className="w-4 h-4 text-white/20 group-hover:text-yellow-300 transition-colors ml-auto flex-shrink-0" />
              </motion.div>
            ))}
          </div>

          <motion.div initial="hidden" animate={sessionAnim} variants={fadeup} custom={6} className="text-center">
            <span
              className="inline-flex items-center gap-3 px-7 py-3 rounded-full text-yellow-300 font-bold text-base bg-white/10 border border-yellow-300/30"
              style={{ fontFamily: "'Fredoka', sans-serif" }}
            >
              ✦ No lectures. 100% practice — every single session.
            </span>
          </motion.div>
        </div>

        <div className="absolute bottom-0 left-0 right-0">
          <svg viewBox="0 0 1440 60" fill="none" className="w-full h-auto">
            <path d="M0 60L720 20L1440 60V60H0Z" fill="white" />
          </svg>
        </div>
      </section>

      {/* ════════════════════════════════════════════════ VS COMPARISON */}
      <section ref={vsRef} className="max-w-6xl mx-auto py-20 px-4 sm:px-6 lg:px-8">
        <motion.div className="text-center mb-14" initial="hidden" animate={vsAnim} variants={fadeup} custom={0}>
          <div className="flex items-center justify-center gap-3 mb-3">
            <div className="h-px w-8 bg-blue-300" />
            <span className="text-blue-600 text-xs font-bold tracking-[0.25em] uppercase" style={{ fontFamily: "'Fredoka', sans-serif" }}>Comparison</span>
            <div className="h-px w-8 bg-blue-300" />
          </div>
          <h2 className="text-4xl md:text-5xl font-extrabold mb-4 text-gray-900" style={{ fontFamily: "'Schoolbell', cursive" }}>
            Why This Club Works
          </h2>
          <div className="w-24 h-1 bg-blue-600 mx-auto rounded-full" />
          <p className="text-gray-500 text-lg max-w-lg mx-auto mt-4" style={{ fontFamily: "'Fredoka', sans-serif" }}>
            Structure, feedback, and community deliver what random practice never will.
          </p>
        </motion.div>

        <motion.div
          initial="hidden"
          animate={vsAnim}
          variants={fadeup}
          custom={1}
          className="bg-white rounded-2xl shadow-2xl overflow-hidden border border-gray-200"
        >
          <div className="overflow-x-auto">
            <table className="min-w-full" style={{ fontFamily: "'Fredoka', sans-serif" }}>
              <thead>
                <tr className="bg-gradient-to-r from-blue-600 to-indigo-600">
                  <th className="px-6 py-5 font-bold text-white text-left text-base">Feature</th>
                  <th className="px-6 py-5 font-bold text-white text-left text-base">🏆 French Speaking Club</th>
                  <th className="px-6 py-5 font-bold text-white text-left text-base">Random Practice</th>
                </tr>
              </thead>
              <tbody>
                {vsRows.map((row, idx) => (
                  <tr key={idx} className={`${idx % 2 === 0 ? "bg-gray-50" : "bg-white"} hover:bg-blue-50 transition-colors`}>
                    <td className="px-6 py-4 font-semibold text-gray-800 text-sm">{row.feature}</td>
                    <td className="px-6 py-4 text-green-700 font-semibold text-sm">{row.us}</td>
                    <td className="px-6 py-4 text-gray-500 text-sm">{row.them}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </motion.div>
      </section>

      {/* ════════════════════════════════════════════════ WHO IS THIS FOR */}
      <section ref={whoRef} className="py-20 px-4 sm:px-6 lg:px-8 bg-gradient-to-b from-gray-50 to-white">
        <div className="max-w-5xl mx-auto">
          <motion.div className="text-center mb-12" initial="hidden" animate={whoAnim} variants={fadeup} custom={0}>
            <div className="flex items-center justify-center gap-3 mb-3">
              <div className="h-px w-8 bg-blue-300" />
              <span className="text-blue-600 text-xs font-bold tracking-[0.25em] uppercase" style={{ fontFamily: "'Fredoka', sans-serif" }}>Who It&apos;s For</span>
              <div className="h-px w-8 bg-blue-300" />
            </div>
            <h2 className="text-4xl md:text-5xl font-extrabold mb-4 text-gray-900" style={{ fontFamily: "'Schoolbell', cursive" }}>
              Is This For You?
            </h2>
            <div className="w-24 h-1 bg-blue-600 mx-auto rounded-full" />
            <p className="text-gray-500 text-lg max-w-lg mx-auto mt-4" style={{ fontFamily: "'Fredoka', sans-serif" }}>
              Built for adults with a specific goal — and the motivation to reach it.
            </p>
          </motion.div>

          <motion.div
            initial="hidden"
            animate={whoAnim}
            variants={{ hidden: {}, visible: { transition: { staggerChildren: 0.08 } } }}
            className="flex flex-wrap justify-center gap-4"
          >
            {whoFor.map((txt, i) => (
              <motion.div
                key={i}
                variants={{ hidden: {}, visible: { transition: { staggerChildren: 0.08 } } }}
                custom={i}
                whileHover={{ scale: 1.04 }}
                className="flex items-center gap-3 bg-gradient-to-br from-blue-50 to-indigo-50 hover:from-blue-100 hover:to-indigo-100 px-7 py-4 rounded-full border-2 border-blue-200 hover:border-blue-400 shadow-md hover:shadow-lg transition-all cursor-default"
              >
                <span
                  className="w-7 h-7 rounded-full flex items-center justify-center text-sm font-black flex-shrink-0 bg-gradient-to-br from-blue-500 to-indigo-600 text-white shadow"
                  style={{ fontFamily: "'Schoolbell', cursive" }}
                >
                  {i + 1}
                </span>
                <span className="text-gray-800 font-semibold text-base" style={{ fontFamily: "'Fredoka', sans-serif" }}>{txt}</span>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* ════════════════════════════════════════════════════ OUTCOMES */}
      <section
        ref={outcomesRef}
        className="py-20 px-4 sm:px-6 lg:px-8 bg-gradient-to-br from-blue-700 to-indigo-800 relative overflow-hidden"
      >
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_25%_60%,rgba(255,255,255,0.05),transparent_50%)] pointer-events-none" />

        <div className="max-w-5xl mx-auto relative z-10">
          <motion.div className="text-center mb-12" initial="hidden" animate={outcomesAnim} variants={fadeup} custom={0}>
            <div className="flex items-center justify-center gap-3 mb-3">
              <div className="h-px w-8 bg-blue-300/50" />
              <span className="text-blue-200 text-xs font-bold tracking-[0.25em] uppercase" style={{ fontFamily: "'Fredoka', sans-serif" }}>Outcomes</span>
              <div className="h-px w-8 bg-blue-300/50" />
            </div>
            <h2 className="text-4xl md:text-5xl font-extrabold text-white drop-shadow-lg mb-4" style={{ fontFamily: "'Schoolbell', cursive" }}>
              Results to Expect
            </h2>
            <div className="w-24 h-1 bg-white/30 mx-auto rounded-full" />
            <p className="text-blue-100 text-lg max-w-lg mx-auto mt-4" style={{ fontFamily: "'Fredoka', sans-serif" }}>
              Real confidence, lasting fluency, and genuine joy in speaking French.
            </p>
          </motion.div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {outcomes.map((o, i) => (
              <motion.div
                key={i}
                custom={i}
                variants={{ hidden: {}, visible: { transition: { staggerChildren: 0.08 } } }}
                initial="hidden"
                animate={outcomesAnim}
                whileHover={{ scale: 1.03 }}
                className="bg-white/10 backdrop-blur-sm border border-white/20 rounded-2xl p-7 hover:bg-white/20 transition-all cursor-default"
              >
                <div className="flex items-start gap-4">
                  <div className="flex-shrink-0 w-11 h-11 bg-green-500 rounded-full flex items-center justify-center shadow-lg">
                    <CheckCircle className="w-6 h-6 text-white" />
                  </div>
                  <div>
                    <div className="text-white font-bold text-base mb-1" style={{ fontFamily: "'Fredoka', sans-serif" }}>
                      {o.emoji} {o.title}
                    </div>
                    <div className="text-blue-100 text-sm leading-relaxed" style={{ fontFamily: "'Quicksand', sans-serif" }}>{o.desc}</div>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>

        <div className="absolute bottom-0 left-0 right-0">
          <svg viewBox="0 0 1440 60" fill="none" className="w-full h-auto">
            <path d="M0 60L720 20L1440 60V60H0Z" fill="white" />
          </svg>
        </div>
      </section>

      {/* ══════════════════════════════════════════════════════════ FAQ */}
      <section ref={faqRef} className="max-w-4xl mx-auto py-20 px-4 sm:px-6 lg:px-8">
        <motion.div className="text-center mb-12" initial="hidden" animate={faqAnim} variants={fadeup} custom={0}>
          <div className="flex items-center justify-center gap-3 mb-3">
            <div className="h-px w-8 bg-blue-300" />
            <span className="text-blue-600 text-xs font-bold tracking-[0.25em] uppercase" style={{ fontFamily: "'Fredoka', sans-serif" }}>Questions</span>
            <div className="h-px w-8 bg-blue-300" />
          </div>
          <h2 className="text-4xl md:text-5xl font-extrabold mb-4 text-gray-900" style={{ fontFamily: "'Schoolbell', cursive" }}>
            ❓ Frequently Asked Questions
          </h2>
          <div className="w-24 h-1 bg-blue-600 mx-auto rounded-full" />
        </motion.div>

        <motion.div
          initial="hidden"
          animate={faqAnim}
          variants={{ hidden: {}, visible: { transition: { staggerChildren: 0.08 } } }}
          custom={1}
          className="bg-gradient-to-br from-blue-600 to-indigo-700 rounded-2xl p-10 shadow-2xl text-white"
        >
          <div className="space-y-5">
            {faqs.map((item, i) => (
              <details key={i} className="group border-b border-white/10 pb-5 last:border-0 last:pb-0">
                <summary
                  className="cursor-pointer flex items-center justify-between font-semibold text-base outline-none list-none select-none"
                  style={{ fontFamily: "'Fredoka', sans-serif" }}
                >
                  {item.q}
                  <span className="ml-3 transition-transform duration-200 group-open:rotate-90 flex-shrink-0">▶️</span>
                </summary>
                <p className="mt-3 text-sm text-white/85 leading-relaxed pl-1" style={{ fontFamily: "'Quicksand', sans-serif" }}>
                  {item.a}
                </p>
              </details>
            ))}
          </div>
        </motion.div>
      </section>

      {/* ═══════════════════════════════════════════════════ FINAL CTA */}
      <section ref={ctaRef} className="py-24 px-4 sm:px-6 lg:px-8 bg-gradient-to-b from-blue-50 to-white">
        <motion.div
          className="max-w-4xl mx-auto text-center"
          initial="hidden"
          animate={ctaAnim}
          variants={fadeup}
          custom={0}
        >
          <div className="text-7xl mb-6 inline-block" style={{ animation: "floatstack 3s ease-in-out infinite alternate" }}>
            🇫🇷
          </div>

          <h2 className="text-4xl md:text-5xl font-extrabold mb-5 text-gray-900" style={{ fontFamily: "'Schoolbell', cursive" }}>
            Ready to Join the<br />Speaking Club?
          </h2>

          <div className="w-24 h-1 bg-blue-600 mx-auto rounded-full mb-6" />

          <p className="text-xl text-gray-500 mb-10 max-w-lg mx-auto" style={{ fontFamily: "'Fredoka', sans-serif" }}>
            Secure your place and watch your confidence soar. We&apos;ll guide you every step of the way.
          </p>

          <motion.button
            type="button"
            whileHover={{ scale: 1.07, rotate: "-1deg" }}
            whileTap={{ scale: 0.96 }}
            onClick={() => setFormOpen(true)}
            className="group inline-flex items-center justify-center gap-3 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white text-xl font-bold px-12 py-5 rounded-full shadow-2xl hover:shadow-xl transition-all"
            style={{ fontFamily: "'Quicksand', sans-serif" }}
          >
            👉 Join the French Speaking Club
            <ArrowRight className="w-6 h-6 group-hover:translate-x-1 transition-transform animate-wiggle" />
          </motion.button>

          <p className="mt-5 text-gray-400 text-sm" style={{ fontFamily: "'Fredoka', sans-serif" }}>
            Free consultation · No commitment required · Cancel anytime
          </p>
        </motion.div>
      </section>

      {/* Modal */}
      <ConsultationModal isOpen={formOpen} onClose={() => setFormOpen(false)} />
    </div>
  );
}