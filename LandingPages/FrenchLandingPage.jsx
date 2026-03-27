"use client";
import React from "react";

import {
  CheckCircle,
  ArrowRight,
  MessageCircle,
  BookOpen,
  Users,
  Award,
  Globe,
  Sparkles,
  X,
} from "lucide-react";
import { useState, useRef, useCallback } from "react";
import { motion, useAnimation, AnimatePresence } from "framer-motion";

// ---- French Language Learning Creativity Additions ----

// Animated "French word bubble"
function WordBubble({ word, translation, className = "", style = {}, emoji }) {
  // Fix: Inline animationDelay only set if provided in style
  const mergedStyle = { ...style };
  if (style.animationDelay) {
    mergedStyle.animationDelay = style.animationDelay;
  }

  return (
    <div className={`relative flex items-center ${className} animate-appear-pop`} style={mergedStyle}>
      <span className="inline-block z-10 px-4 py-2 rounded-full bg-white text-blue-700 font-bold shadow-lg border-2 border-blue-200 font-fancy">
        {word}
      </span>
      <span className="absolute left-1/2 -translate-x-1/2 top-full mt-2 w-max text-xs text-gray-600 bg-blue-50 px-2 py-1 rounded shadow transition-all border border-blue-100 font-fancy2">
        {emoji} {translation}
      </span>
    </div>
  );
}
// Bouncing illustrated pencil SVG
function PencilSVG({ className = "", style = {} }) {
  return (
    <svg viewBox="0 0 60 60" width={60} height={60} className={`${className} animate-bounce-float`} style={style} aria-hidden>
      <rect x="6" y="50" width="46" height="5" rx="2.5" fill="#e0e7ef" opacity="0.5"/>
      <rect x="12" y="7" width="36" height="35" rx="7" fill="#fde047" stroke="#bfa223" strokeWidth="2"/>
      <rect x="20" y="18" width="20" height="23" rx="4" fill="#fff7e0" opacity="0.7"/>
      <rect x="22" y="40" width="16" height="4" rx="2" fill="#fbbf24"/>
      <rect x="11.8" y="7" width="36.5" height="6" rx="3" fill="#facc15" />
      {/* the tip */}
      <polygon points="30,57 37,47 23,47" fill="#fbbf24" stroke="#bfa223" strokeWidth="1.2"/>
      {/* Lead */}
      <polygon points="30,57 32.2,54 27.8,54" fill="#333" />
    </svg>
  );
}

// A "language steps" scroll marker for inter-section engagement
function LanguageSteps({ className = "" }) {
  // A floating stack of A1–B2 blocks, more playful
  const levels = [
    { code: "A1", color: "from-blue-200 to-blue-400" },
    { code: "A2", color: "from-green-100 to-green-300" },
    { code: "B1", color: "from-pink-200 to-pink-600" },
    { code: "B2", color: "from-indigo-200 to-indigo-500" },
    // { code: "B2", color: "from-yellow-300 to-orange-400" },
  ];
  return (
    <div className={`flex flex-col items-center z-50 space-y-2 pointer-events-none select-none ${className}`}>
      {levels.map((lvl, i) => (
        <div
          key={lvl.code}
          className={`w-14 h-14 bg-gradient-to-br ${lvl.color} rounded-xl border-4 border-white shadow-xl flex items-center justify-center font-black text-2xl text-white animate-float-stack`}
          style={{ animationDelay: `${i * 0.3}s` }}
        >
          {lvl.code}
        </div>
      ))}
      <span className="mt-4 text-xs font-fancy2 bg-white/70 px-1 rounded shadow-lg">Le parcours 🇫🇷</span>
    </div>
  );
}

// --- Animation Utility: Use Framer Motion controls for replay on scroll up/down ---
function useReplayOnScroll() {
  const controls = useAnimation();
  const ref = useRef(null);

  const handleIntersection = useCallback(([entry]) => {
    if (entry.isIntersecting) {
      controls.start("visible");
    } else {
      controls.start("hidden");
    }
  }, [controls]);

  React.useEffect(() => {
    if (!ref.current) return;
    const observer = new window.IntersectionObserver(handleIntersection, {
      threshold: 0.35,
    });
    observer.observe(ref.current);
    return () => { observer.disconnect(); };
  }, [ref, handleIntersection]);

  return [ref, controls];
}

//-------------------------------------------------------------------

const backend_url =
  process.env.NEXT_PUBLIC_BACKEND_URL || "https://api.mylanguageguru.com";

// Confetti SVG icon (as before)
function ConfettiIcon({ className = "w-24 h-24" }) {
  return (
    <svg
      className={className}
      viewBox="0 0 100 100"
      fill="none"
      aria-hidden
      style={{ display: "block", margin: "0 auto" }}
    >
      <g>
        <circle cx="50" cy="55" r="18" fill="#3b82f6" />
        <circle cx="50" cy="55" r="12" fill="#fff" opacity={0.7} />
        <circle cx="70" cy="65" r="3.2" fill="#f59e42" />
        <circle cx="36" cy="41" r="2.5" fill="#71e37e" />
        <circle cx="66" cy="39" r="2.5" fill="#fd68b1" />
        <circle cx="28" cy="69" r="3" fill="#eab308" />
        <circle cx="60" cy="80" r="1.8" fill="#38bdf8" />
        <circle cx="42" cy="80" r="1.8" fill="#a855f7" />
        <circle cx="55" cy="35" r="1.2" fill="#ef4444" />
      </g>
      <g>
        <rect x="48" y="18" width="4" height="15" rx="2" fill="#3b82f6" />
        <rect x="49" y="15" width="2" height="3" rx="1" fill="#f59e42" />
      </g>
      <g>
        <rect
          x="68"
          y="31"
          width="4"
          height="9"
          rx="2"
          transform="rotate(30 68 31)"
          fill="#38bdf8"
        />
      </g>
      <g>
        <rect
          x="77"
          y="53"
          width="2.5"
          height="8.5"
          rx="1.2"
          transform="rotate(58 77 53)"
          fill="#eab308"
        />
      </g>
      <g>
        <rect
          x="10"
          y="61"
          width="2.5"
          height="8.5"
          rx="1.2"
          transform="rotate(-22 10 61)"
          fill="#a855f7"
        />
      </g>
      <g>
        <rect
          x="29"
          y="26"
          width="3.5"
          height="6.5"
          rx="1.5"
          transform="rotate(-13 29 26)"
          fill="#71e37e"
        />
      </g>
    </svg>
  );
}

// Cute astronaut SVG as before (maybe make it wiggle)
function AstronautSVG({ className = "", style = {} }) {
  return (
    <svg
      viewBox="0 0 120 120"
      className={`${className} animate-wiggle-slow`}
      style={style}
      aria-hidden
      width={120}
      height={120}
      fill="none"
    >
      <ellipse cx="60" cy="48" rx="25" ry="25" fill="#e2e8f0" stroke="#3730a3" strokeWidth="2"/>
      <ellipse cx="60" cy="48" rx="20" ry="20" fill="#fafafa" opacity="0.5"/>
      <ellipse cx="75" cy="48" rx="5" ry="4" fill="#38bdf8" opacity="0.2"/>
      <ellipse cx="53" cy="41" rx="7" ry="4" fill="#38bdf8" opacity="0.12"/>
      {/* Body */}
      <rect x="45" y="72" width="30" height="22" rx="13" fill="#6366f1" stroke="#3730a3" strokeWidth="2"/>
      {/* Arms */}
      <rect x="22" y="65" width="17" height="8" rx="4" fill="#a5b4fc" stroke="#3730a3" strokeWidth="2" transform="rotate(-16 22 65)"/>
      <rect x="81" y="64" width="17" height="8" rx="4" fill="#a5b4fc" stroke="#3730a3" strokeWidth="2" transform="rotate(14 81 64)"/>
      {/* Legs */}
      <rect x="51" y="95" width="7" height="18" rx="3" fill="#a5b4fc" stroke="#3730a3" strokeWidth="2"/>
      <rect x="62" y="95" width="7" height="18" rx="3" fill="#a5b4fc" stroke="#3730a3" strokeWidth="2"/>
      {/* Backpack */}
      <rect x="38" y="72" width="8" height="15" rx="4" fill="#c7d2fe" stroke="#3730a3" strokeWidth="1" />
      <rect x="74" y="72" width="8" height="15" rx="4" fill="#c7d2fe" stroke="#3730a3" strokeWidth="1" />
      {/* Visor shine */}
      <ellipse cx="66" cy="44" rx="7" ry="3" fill="#fff" opacity="0.23"/>
    </svg>
  );
}

// LeadFrenchForm unchanged (showing only lines modified for creativity/animation below), else copy as in original.

function LeadFrenchForm({ open, onClose }) {
  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    message: "",
  });
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState(null);

  const handleInput = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);

    try {
      const res = await fetch(`${backend_url}/leads`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...form,
          language: "French",
        }),
      });

      if (!res.ok) {
        throw new Error("Could not submit form. Please try again.");
      }
      setDone(true);
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const closeFallback = () => {
    setForm({ name: "", email: "", phone: "", message: "" });
    setDone(false);
    setError(null);
    onClose();
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-[90] flex items-center justify-center bg-white/30 bg-clip-padding backdrop-blur-md backdrop-saturate-150"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          <motion.div
            initial={{ scale: 0.8, y: 40, opacity: 0 }}
            animate={{ scale: 1, y: 0, opacity: 1 }}
            exit={{ scale: 0.8, y: 40, opacity: 0 }}
            className="bg-white rounded-2xl shadow-2xl w-full max-w-lg p-8 relative overflow-hidden"
            transition={{ type: "spring", stiffness: 260, damping: 23 }}
          >
            <button
              onClick={closeFallback}
              className="absolute top-4 right-4 text-gray-400 hover:text-blue-700 focus:outline-none z-20"
            >
              <X className="w-6 h-6" />
            </button>
            {/* <div className="absolute -top-10 -right-4 hidden md:block z-0 opacity-60 pointer-events-none">
              <AstronautSVG style={{ width: 120, height: 120 }} />
            </div> */}
            {/* Show French cartoon speech bubble on success */}
            {done ? (
              <motion.div
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 30 }}
                className="flex flex-col items-center justify-center text-center space-y-6"
              >
                <div className="w-44 h-44 mx-auto mb-2 flex items-center justify-center relative">
                  <ConfettiIcon className="w-44 h-44" />
                  <span className="absolute -top-8 left-1/2 -translate-x-1/2 text-xl drop-shadow font-fancy2 px-2 text-blue-500 whitespace-nowrap animate-wiggle -rotate-6">Bravo ! 🎉</span>
                </div>
                <h3 className="text-2xl font-bold text-blue-700">Request Received!</h3>
                <p className="text-gray-600">
                  Our team will get in touch with you soon for your French language journey.
                </p>
                <button
                  onClick={closeFallback}
                  className="mt-2 bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2 px-6 rounded-lg shadow transition"
                >
                  Close
                </button>
              </motion.div>
            ) : (
              <motion.form
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                onSubmit={handleSubmit}
                className="relative z-10 space-y-6"
              >
                <h3 className="text-2xl font-bold text-blue-700 flex gap-2 items-center mb-1">
                  <MessageCircle className="w-7 h-7 text-blue-600 animate-bounce" />
                  Book Your Free French Consultation!
                </h3>
                <div
                    className="mx-auto my-4 flex border-2 border-r-8 border-blue-400 border-pink-300 bg-blue backdrop-blur-md items-center justify-center gap-2 text-center rounded-xl shadow-lg"
                    style={{ fontSize: "1.05rem" }}
                  >
                    <span className="font-semibold">🗨️ Parlez-vous français ?</span>
                    <span className="opacity-80">— Do you speak French?</span>
                  </div>
                <p className="text-gray-500 text-base mb-2">
                  Start your French journey! Book a FREE call now—learn how you’ll progress from A1-B2.
                </p>
                <div>
                  <label className="block text-gray-700 font-semibold mb-1" htmlFor="name">
                    Name
                  </label>
                  <input
                    id="name"
                    name="name"
                    required
                    className="w-full px-4 py-2 border border-blue-200 rounded-lg focus:ring-2 focus:ring-blue-400 outline-none transition shadow-sm"
                    disabled={submitting}
                    placeholder="Your Name"
                    value={form.name}
                    onChange={handleInput}
                  />
                </div>
                <div>
                  <label className="block text-gray-700 font-semibold mb-1" htmlFor="email">
                    Email
                  </label>
                  <input
                    id="email"
                    name="email"
                    type="email"
                    required
                    className="w-full px-4 py-2 border border-blue-200 rounded-lg focus:ring-2 focus:ring-blue-400 outline-none transition shadow-sm"
                    disabled={submitting}
                    placeholder="Your Email"
                    value={form.email}
                    onChange={handleInput}
                  />
                </div>
                <div>
                  <label className="block text-gray-700 font-semibold mb-1" htmlFor="phone">
                    Phone
                  </label>
                  <input
                    id="phone"
                    name="phone"
                    type="tel"
                    required
                    className="w-full px-4 py-2 border border-blue-200 rounded-lg focus:ring-2 focus:ring-blue-400 outline-none transition shadow-sm"
                    disabled={submitting}
                    placeholder="Your Phone (WhatsApp preferred)"
                    value={form.phone}
                    onChange={handleInput}
                  />
                </div>
                <div>
                  <label className="block text-gray-700 font-semibold mb-1" htmlFor="message">
                    Your Query <span className="text-sm text-gray-400">(Optional)</span>
                  </label>
                  <textarea
                    id="message"
                    name="message"
                    rows={3}
                    className="w-full px-4 py-2 border border-blue-200 rounded-lg focus:ring-2 focus:ring-blue-400 outline-none transition shadow-sm resize-none"
                    disabled={submitting}
                    placeholder="Anything specific you'd like to ask? (Optional)"
                    value={form.message}
                    onChange={handleInput}
                  />
                </div>
                <input type="hidden" name="language" value="French" />
                <button
                  type="submit"
                  disabled={submitting}
                  className={`w-full mt-2 py-2 px-6 rounded-lg bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-bold shadow-lg flex items-center justify-center gap-2 transition-all duration-200 text-lg ${submitting ? "opacity-70 cursor-not-allowed" : ""}`}
                >
                  {submitting ? (
                    <span className="animate-spin flex items-center">
                      <svg className="w-5 h-5 text-white mr-2" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z"></path>
                      </svg>
                      Sending...
                    </span>
                  ) : (
                    <>
                      Book Consultation <ArrowRight className="w-5 h-5 ml-1" />
                    </>
                  )}
                </button>
                {error && <p className="text-red-500 font-medium pt-2">{error}</p>}
              </motion.form>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export default function FrenchLandingPage() {
  const [isConsultationOpen, setIsConsultationOpen] = useState(false);

  // Animated Sections: useReplayOnScroll for every major section!
  const [heroRef, heroAnim] = useReplayOnScroll();
  const [benefitsRef, benefitsAnim] = useReplayOnScroll();
  const [levelsRef, levelsAnim] = useReplayOnScroll();
  // --- MODIFICATION: For the grammar section, always use "visible" for the animation to ensure it's visible ---
  // const [grammarRef, grammarAnim] = useReplayOnScroll();
  const grammarRef = useRef(null); // don't hide on scroll
  const grammarAnim = "visible";
  const [lmsRef, lmsAnim] = useReplayOnScroll();
  const [whoRef, whoAnim] = useReplayOnScroll();
  const [outcomesRef, outcomesAnim] = useReplayOnScroll();
  const [ctaRef, ctaAnim] = useReplayOnScroll();
  const [compareRef, compareAnim] = useReplayOnScroll();

  // Framer variants
  const fadeup = {
    hidden: { opacity: 0, y: 60 },
    visible: (i = 1) => ({
      opacity: 1,
      y: 0,
      transition: {
        delay: i * 0.15,
        duration: 0.68,
        type: "spring",
        stiffness: 52,
        damping: 17,
      },
    }),
  };

  // For floating icons in the background (add language icons for creativity)
  const animatedBgIcons = [
    {
      Icon: Globe,
      classes: "absolute left-10 top-20 animate-float-x",
      color: "text-blue-300 opacity-10",
      size: 90,
      label: "Globe",
    },
    {
      Icon: Users,
      classes: "absolute right-12 top-48 animate-float-y",
      color: "text-green-400 opacity-10",
      size: 80,
      label: "Group",
    },
    {
      Icon: BookOpen,
      classes: "absolute left-[45%] top-5 animate-pulse-slow",
      color: "text-indigo-300 opacity-15",
      size: 80,
      label: "Book",
    },
    {
      Icon: Sparkles,
      classes: "absolute left-1/4 bottom-32 animate-float-x",
      color: "text-yellow-400 opacity-20",
      size: 62,
      label: "Sparkles",
    },
    {
      Icon: Award,
      classes: "absolute right-[13%] bottom-36 animate-float-y",
      color: "text-pink-400 opacity-15",
      size: 66,
      label: "Award",
    },
  ];

  // -- Custom fun French vocab for bubbles on the page! --
  const vocabBubbles = [
    { word: "Bonjour", translation: "Hello" },
    { word: "Apprendre", translation: "To learn"},
    { word: "Parler", translation: "To speak"},
    { word: "Succès", translation: "Success"},
    { word: "Amis", translation: "Friends"},
  ];

  // Static course data (unchanged, omitted here for brevity, use the same as before)
  const benefits = [
    // "Clear progression from A1 to B2",
    // "Focus on speaking, listening, and real-life French",
    // "Simple grammar explanations with practical examples",
    "Ideal for daily life, work, travel, and exam preparation (DELF / DALF)",
    "100% LIVE classes with expert trainers (not pre-recorded courses)",
    "Live classes + LMS support for complete learning",
    "C2-certified trainers with real teaching expertise",
    "Live DELF/DALF exam simulations",
    "Personalised learning plans with 1-to-1 doubt clearing",
    "Dedicated speaking sessions to build real fluency",
    "Regular progress tracking and expert feedback",
    "Level-wise grammar, vocabulary & verb exercises",
    "Recorded class sessions for revision anytime",
  ];

  // Rest as before: levelBlocks, grammarCurriculum, comparisonFeatures
  // ... (copy same as in original)

  const levelBlocks = [
    {
      level: "A1",
      title: "Beginner",
      bullets: [
        "Learn pronunciation and basic sentence structure",
        "Introduce yourself and hold simple conversations",
        "Build your first essential vocabulary",
        "Speak from the very first lessons",
      ],
    },
    {
      level: "A2",
      title: "Elementary",
      bullets: [
        "Talk about daily routines and personal experiences",
        "Improve listening and sentence flow",
        "Expand vocabulary for real-life situations",
        "Gain confidence in common conversations",
      ],
    },
    {
      level: "B1",
      title: "Intermediate",
      bullets: [
        "Express opinions and explain ideas clearly",
        "Understand longer conversations and texts",
        "Speak more naturally and fluently",
        "Strengthen grammar and comprehension",
      ],
    },
    {
      level: "B2",
      title: "Upper Intermediate",
      bullets: [
        "Communicate confidently with native speakers",
        "Express complex ideas and arguments",
        "Understand natural spoken French",
        "Prepare for academic, professional, and real-life use",
      ],
    },
  ];

  const grammarCurriculum = [
    {
      stage: "A1 – Beginner (Foundations)",
      description: "Learners start with the core building blocks of French, focusing on basic sentence construction and everyday grammar essentials:",
      topics: [
        "Present tense: le présent de l’indicatif (talk about actions happening now)",
        "Definite & indefinite articles (le, la, les, un, une, des)",
        "Simple negation (e.g., Je ne parle pas)",
        "Questions: forming basic questions in French",
        "Prepositions with countries (e.g., en France)",
        "Partitive articles (du, de la, des)",
        "Adverbs of quantity",
        "Possessive adjectives (mon, ma, ton, etc.)",
        "Adjectives and agreement (masculine/feminine & singular/plural)",
        "Comparison (plus … que, etc.)",
        "Tonic pronouns (toi, moi, etc.)",
        "Imperative form (commands & advice)",
        "Pronominal (reflexive) verbs (je me réveille)",
        "Near future (futur proche: je vais + infinitive)",
        "Prepositions of place",
        "Passé composé (basic past tense) — introduced early for realistic use",
      ],
    },
    {
      stage: "A2 – Elementary / Low-Intermediate",
      description: "At this stage, learners build on the basics and begin forming more complex sentences:",
      topics: [
        "Connectors of cause & consequence (e.g., parce que)",
        "Imparfait (describing habits & past context)",
        "Differentiating imparfait vs. passé composé",
        "Futur simple (standard future tense)",
        "Time expressions (pendant, depuis, etc.)",
        "Relative pronouns (que, qui)",
        "Direct & indirect object pronouns (COD/COI)",
        "Present conditional (je voudrais)",
        "Reported speech (Il m’a dit que…)",
        "Possessive pronouns (le mien, la mienne)",
        "Passive voice basics",
        "Indefinite pronouns (tout le monde)",
        "Pronouns en and y",
        "Gerund (gérondif) for simultaneous actions",
      ],
    },
    {
      stage: "B1 – Intermediate",
      description: "This level integrates more complex structures and subtle grammar differences:",
      topics: [
        "Complex negation (ne … plus, ne … jamais)",
        "Subjonctif présent (expressing doubt, desire, emotion)",
        "Plus-que-parfait (past perfect)",
        "Expanded logical connectors",
        "Past participle agreement (important for writing)",
        "Compound relative pronouns (dont, lequel)",
        "Past conditional (conditional passé)",
        "Concession & contrast expressions (bien que, malgré)",
      ],
    },
    {
      stage: "B2 – Upper Intermediate Grammar",
      description: "You will learn to express nuance, argumentation, and precision.",
      topics: [
        "Subjunctive (common structures & triggers)",
        "Advanced conditional (hypotheses, regrets)",
        "Passive voice (advanced use)",
        "Complex sentence structures",
        "Advanced connectors (opposition, concession)",
        "Expressing doubt, necessity & emotion",
        "Indirect speech (advanced)",
        "Gerund & present participle",
        "Stylistic variation and sentence flow",
      ],
    },
    {
      stage: "B2 – Advanced Grammar",
      description: "You will master advanced structures used in academic and professional French.",
      topics: [
        "Advanced subjunctive & stylistic usage",
        "Complex hypotheticals",
        "Advanced relative clauses",
        "Nominalization & formal structures",
        "Advanced verb moods and tense nuances",
        "Register adaptation (formal vs informal)",
        "Sentence restructuring & emphasis",
        "Precision in agreement and syntax",
        "Advanced discourse markers",
        "Stylistic refinement and coherence",
      ],
    },
  ];

  const comparisonFeatures = [
    {
      feature: "CEFR-aligned curriculum",
      guru: "✔ Structured A1–B2 progression",
      other: "❌ Often unstructured",
    },
    {
      feature: "Small group classes",
      guru: "✔ Personalized attention",
      other: "❌ Large groups",
    },
    {
      feature: "Speaking-first methodology",
      guru: "✔ Active student participation",
      other: "⚠ Limited speaking time",
    },
    {
      feature: "Certified & trained instructors",
      guru: "✔ CEFR & DELF-focused",
      other: "⚠ Inconsistent quality",
    },
    {
      feature: "Integrated LMS support",
      guru: "✔ Live + platform access",
      other: "❌ Live classes only",
    },
    {
      feature: "Grammar explained clearly",
      guru: "✔ Practical & contextual",
      other: "❌ Overly theoretical",
    },
    {
      feature: "Exam preparation (DELF)",
      guru: "✔ Built into lessons",
      other: "⚠ Optional or extra",
    },
    {
      feature: "Class recordings",
      guru: "✔ Available for revision",
      other: "❌ Often not provided",
    },
    {
      feature: "Progress tracking",
      guru: "✔ Level-based monitoring",
      other: "❌ Rarely tracked",
    },
    {
      feature: "Fixed learning path",
      guru: "✔ Clear start & end levels",
      other: "❌ Open-ended courses",
    },
    {
      feature: "Value for money",
      guru: "✔ Long-term results",
      other: "❌ Pay per session",
    },
  ];

  // ---- PAGE RENDER ----
  return (
    <div className="bg-white text-gray-900 w-full overflow-x-hidden relative font-fancy-main">
      {/* Creative floating icons */}
      {animatedBgIcons.map(({ Icon, classes, color, size, label }, idx) => (
        <span key={idx} className={classes} aria-hidden tabIndex={-1}>
          <Icon className={color} style={{ width: size, height: size }} />
        </span>
      ))}

      {/* HERO SECTION */}
      <section
        className="relative w-full h-220 flex items-center bg-gradient-to-br from-blue-600 via-blue-700 to-indigo-800 overflow-hidden select-none"
        ref={heroRef}
      >
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_50%,rgba(255,255,255,0.10),transparent_50%)] pointer-events-none"></div>
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_70%_80%,rgba(255,255,255,0.05),transparent_50%)] pointer-events-none"></div>
        <div className="pointer-events-none absolute right-3 bottom-14 z-0">
          <AstronautSVG style={{ width: 200, height: 200, opacity: 0.9 }} />
        </div>

        <div className="relative max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-20 w-full z-1 flex flex-col xl:flex-row items-center">
          <div className="flex-1 w-full">
            <motion.div
              initial="hidden"
              animate={heroAnim}
              variants={{
                hidden: {},
                visible: { transition: { staggerChildren: 0.07 } },
              }}
            >
              <motion.div
                variants={fadeup}
                custom={0}
                className="inline-flex items-center gap-2 bg-white/10 backdrop-blur-sm px-5 py-2.5 rounded-full border border-white/20 mb-8 shadow-lg"
              >
                <span role="img" aria-label="French Flag" className="text-xl animate-bounce">🇫🇷</span>
                <span className="text-white font-semibold text-sm">
                  French A1–B2 (DELF/DALF) · <span className="italic opacity-80">Apprenez, Parlez !</span>
                </span>
              </motion.div>
              <motion.h1
                variants={fadeup}
                custom={1}
                className="text-5xl md:text-7xl font-extrabold text-white leading-tight mb-6 drop-shadow-lg font-fancy"
                style={{ letterSpacing: "-0.02em" }}
              >
                <span className="inline-block animate-gradient-x bg-gradient-to-r from-white via-blue-200 to-white bg-clip-text text-transparent">
                  French isn’t hard, it’s fun!
                </span>
                <br />
                <span className="animate-gradient-x bg-gradient-to-r from-yellow-300 via-blue-100 to-indigo-300 bg-clip-text text-transparent">
                  Learn, Speak & Succeed
                </span>
              </motion.h1>
              <div className="flex gap-3 pt-3 mb-8">
                {vocabBubbles.map((b, i) => (
                  <WordBubble key={i} {...b} className="hidden md:block" style={{ animationDelay: `${0.8 * i}s` }} />
                ))}
              </div>
              <motion.p
                variants={fadeup}
                custom={2}
                className="text-xl md:text-2xl text-blue-100 max-w-2xl mb-10 leading-relaxed"
              >
                Join live classes focused on <span className="font-bold text-white font-fancy2">real&nbsp;conversation</span>, make friends, play games, and <span className="underline underline-offset-4 decoration-wavy decoration-yellow-300">speak with confidence!</span>{" "}
                <span className="animate-pulse inline-block ml-2 text-indigo-200">🎉</span>
              </motion.p>
              <motion.div
                variants={fadeup}
                custom={3}
                className="flex flex-col sm:flex-row items-start sm:items-center gap-6 mb-8"
              >
                <motion.button
                  type="button"
                  whileHover={{ scale: 1.07, boxShadow: "0 4px 24px #6F60FF33" }}
                  whileTap={{ scale: 0.97 }}
                  onClick={() => setIsConsultationOpen(true)}
                  className="inline-flex items-center justify-center gap-2 bg-white hover:bg-blue-100 text-blue-600 text-lg font-semibold px-8 py-4 rounded-lg transition-colors shadow-xl"
                >
                  Book Free Consultation
                  <ArrowRight className="w-5 h-5 animate-bounce-x" />
                </motion.button>
                <div className="flex flex-col gap-2">
                  <span className="text-white text-base font-semibold flex items-center gap-2">
                    <CheckCircle className="w-5 h-5 text-green-300 animate-pulse" /> Playful learning activities!
                  </span>
                  <span className="text-white text-base font-semibold flex items-center gap-2">
                    <CheckCircle className="w-5 h-5 text-green-300 animate-pulse" /> DELF/DALF Ready
                  </span>
                </div>
              </motion.div>
              {/* <PencilSVG className="absolute right-16 top-10 md:right-24 md:top-16 z-1 opacity-85" /> */}
            </motion.div>
          </div>
          {/* Steps - Place right in the HERO for xl screens+ */}
          <div className="hidden xl:flex flex-col items-center ml-16 flex-shrink-0 relative">
            <LanguageSteps />
          </div>
        </div>
        {/* Decorative wave */}
        <motion.div
          className="absolute bottom-0 left-0 right-0"
          initial={{ y: 60, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ type: "spring", stiffness: 56, damping: 30, delay: 0.5 }}
        >
          <svg viewBox="0 0 1440 120" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full h-auto">
            <path d="M0 120L60 105B220 90 240 60 360 45C480 30 600 30 720 37.5C840 45 960 60 1080 67.5B2200 75 1320 75 1380 75L1440 75V120H1380B2320 120 1200 120 1080 120C960 120 840 120 720 120C600 120 480 120 360 120C240 120 120 120 60 120H0Z" fill="white"/>
          </svg>
        </motion.div>
      </section>

      {/* Consultation Modal (custom form, French lead) */}
      <LeadFrenchForm open={isConsultationOpen} onClose={() => setIsConsultationOpen(false)} />

      {/* KEY BENEFITS SECTION */}
      <section ref={benefitsRef} className="py-20 px-4 sm:px-6 lg:px-8 bg-gradient-to-b from-white to-gray-50">
        <div className="max-w-6xl mx-auto">
          <motion.div 
            className="text-center mb-14"
            initial="hidden"
            animate={benefitsAnim}
            variants={{
              hidden: { opacity: 0, y: 40 },
              visible: { opacity: 1, y: 0, transition: { duration: 0.8, type: "spring" } }
            }}
          >
            <h2 className="text-4xl md:text-5xl font-extrabold mb-4 text-gray-900">
              Pourquoi choisir MyLanguageGuru ?
            </h2>
            <div className="w-24 h-1 bg-blue-600 mx-auto rounded-full"></div>
          </motion.div>
          <div className="grid md:grid-cols-2 gap-7 max-w-4xl mx-auto relative">
            {/* Floating accent icons for creativity */}
            <div className="hidden md:block absolute left-[-55px] top-2 z-0 opacity-70 pointer-events-none animate-float-x-slow">
              <Sparkles className="w-12 h-12 text-yellow-300 drop-shadow-lg" />
            </div>
            <div className="hidden md:block absolute right-[-50px] bottom-4 z-0 opacity-60 pointer-events-none animate-float-y-slow">
              <BookOpen className="w-14 h-14 text-indigo-200 drop-shadow-lg" />
            </div>
            {benefits.map((b, i) => (
              <motion.div
                key={i}
                custom={i}
                variants={fadeup}
                initial="hidden"
                animate={benefitsAnim}
                whileHover={{ scale: 1.045, rotate: (i % 2 === 0 ? -1.5 : 1.5) }}
                className={`group bg-white p-8 rounded-2xl shadow-xl hover:shadow-2xl transition-all duration-300 border-2 border-white hover:border-blue-300 relative overflow-visible`}
              >
                {/* Badge flair */}
                <div className="absolute -top-5 left-6">
                  <span className={`px-3 py-1 text-xs font-bold rounded-full shadow bg-gradient-to-r ${i%3===0?`from-blue-100 to-blue-200 text-blue-700`:i%3===1?`from-green-100 to-green-200 text-green-700`:`from-pink-100 to-pink-200 text-pink-700`} animate-pop`}>
                    {i+1 < 10 ? `0${i+1}` : i+1}
                  </span>
                </div>
                <div className="flex items-start gap-4">
                  <div className={`flex-shrink-0 w-12 h-12 bg-gradient-to-br
                        ${i%3===0 ? "from-blue-400 to-blue-600"
                          : i%3===1 ? "from-green-400 to-green-600"
                          : "from-pink-400 to-pink-600"}
                        rounded-xl flex items-center justify-center shadow-md group-hover:rotate-6 group-hover:scale-110 transition-all`}>
                    {/* Animated icon with a little wiggle */}
                    <CheckCircle className="w-7 h-7 text-white animate-wiggle-slow" />
                  </div>
                  <span className="text-lg text-gray-700 leading-relaxed font-semibold flex items-center gap-2">
                    {b}
                    {(i % 5 === 0) && <span className="text-blue-500 animate-bounce">🇫🇷</span>}
                    {(i % 5 === 1) && <span className="text-green-400 animate-wiggle">🌱</span>}
                    {(i % 5 === 2) && <span className="text-pink-400 animate-pulse">🎯</span>}
                    {(i % 5 === 3) && <span className="text-yellow-400 animate-bounce">✨</span>}
                    {(i % 5 === 4) && <span className="text-indigo-400 animate-tada">🚀</span>}
                  </span>
                </div>
                {/* Speech bubble for sparkle effect */}
                {i === 0 && (
                  <div className="absolute -right-2 bottom-2 z-10">
                    <div className="bg-white border-blue-100 border rounded-lg px-3 py-1 text-xs text-blue-600 shadow animate-pop-slow font-fancy2">
                      "Le français, c’est magique !" ✨
                    </div>
                  </div>
                )}
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* LEVEL STRUCTURE SECTION */}
      <section ref={levelsRef} className="max-w-7xl mx-auto py-20 px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <motion.h2 
            className="text-4xl md:text-5xl font-extrabold mb-4 text-gray-900"
            initial="hidden"
            animate={levelsAnim}
            variants={fadeup}
            custom={0}
          >
            Your French Journey: Level by Level
          </motion.h2>
          <div className="w-24 h-1 bg-blue-600 mx-auto rounded-full"></div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {levelBlocks.map((block, i) => (
            <motion.div
              key={i}
              custom={i}
              initial="hidden"
              animate={levelsAnim}
              variants={fadeup}
              className="group bg-gradient-to-br from-white to-blue-50 rounded-2xl border-2 border-blue-100 p-8 text-center shadow-lg hover:shadow-2xl transition-all duration-300 hover:-translate-y-2"
            >
              <div className="w-20 h-20 bg-gradient-to-br from-blue-500 to-blue-700 rounded-full text-white font-bold text-3xl flex items-center justify-center mx-auto mb-5 shadow-lg group-hover:scale-110 transition-transform">
                {block.level}
              </div>
              <div className="font-extrabold text-xl text-gray-900 mb-5">{block.title}</div>
              <ul className="text-gray-700 text-left space-y-3">
                {block.bullets.map((text, idx) => (
                  <li key={idx} className="flex items-start gap-3">
                    <CheckCircle className="w-5 h-5 text-green-600 mt-0.5 flex-shrink-0 animate-jump-x" />
                    <span className="text-sm leading-relaxed">{text}</span>
                  </li>
                ))}
              </ul>
            </motion.div>
          ))}
        </div>
      </section>


      {/* LMS SECTION */}
      <section
        ref={lmsRef}
        className="bg-gradient-to-br from-blue-600 to-indigo-700 py-20 px-4 sm:px-6 lg:px-8 relative overflow-hidden"
      >
        <div className="max-w-5xl mx-auto text-center relative z-10">
          {/* <div className="inline-block p-4 backdrop-blur-sm rounded-2xl mb-6">
            <BookOpen className="w-16 h-16 text-white animate-sway" />
          </div> */}
          <motion.h2
            className="text-4xl md:text-5xl font-extrabold mb-5 text-white drop-shadow-lg"
            initial="hidden"
            animate={lmsAnim}
            variants={fadeup}
            custom={0}
          >
            
            Learn with <span className="text-yellow-300">LIVE Classes</span> on Zoom + <span className="text-cyan-200">MyLanguageGuru LMS</span>
          </motion.h2>
          <p className="text-xl text-blue-100 mb-10 max-w-3xl mx-auto">
            All A1–B2 French courses are taught through <b>100% live instructor-led classes</b>, fully supported by our exclusive LMS — so you get <b>real teaching</b>, real interaction, and structured practice, not just videos.
          </p>
          <motion.div
            initial="hidden"
            animate={lmsAnim}
            variants={fadeup}
            custom={1}
            className="bg-white rounded-2xl max-w-4xl mx-auto px-2 sm:px-8 py-10 text-left shadow-2xl"
          >
            <div className="text-center mb-7">
              <span className="inline-block text-lg md:text-xl font-extrabold text-blue-700 bg-blue-50 rounded-full px-7 py-2 shadow-md tracking-wide">What You Get</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 md:gap-7 lg:gap-8">
              {/* Bubble 1 */}
              <div className="flex flex-col items-start md:flex-row gap-4">
                <div className="flex-shrink-0 flex items-center justify-center bg-gradient-to-br from-yellow-400 to-yellow-200 rounded-full w-12 h-12 shadow-md mb-2 md:mb-0">
                  <CheckCircle className="w-7 h-7 text-blue-700" />
                </div>
                <div>
                  <div className="font-semibold text-blue-900">
                    100% LIVE classes with expert trainers
                  </div>
                  <div className="text-blue-800 text-sm font-medium opacity-85">Not pre-recorded lessons</div>
                </div>
              </div>
              {/* Bubble 2 */}
              <div className="flex flex-col items-start md:flex-row gap-4">
                <div className="flex-shrink-0 flex items-center justify-center bg-gradient-to-br from-green-400 to-green-100 rounded-full w-12 h-12 shadow-md mb-2 md:mb-0">
                  <CheckCircle className="w-7 h-7 text-blue-700" />
                </div>
                <div>
                  <div className="font-semibold text-blue-900">
                    Dedicated LMS support
                  </div>
                  <div className="text-blue-800 text-sm font-medium opacity-85">Works alongside live classes</div>
                </div>
              </div>
              {/* Bubble 3 */}
              <div className="flex flex-col items-start md:flex-row gap-4">
                <div className="flex-shrink-0 flex items-center justify-center bg-gradient-to-br from-blue-400 to-blue-100 rounded-full w-12 h-12 shadow-md mb-2 md:mb-0">
                  <CheckCircle className="w-7 h-7 text-blue-700" />
                </div>
                <div>
                  <div className="font-semibold text-blue-900">
                    All lessons, exercises & material in one place
                  </div>
                  <div className="text-blue-800 text-sm font-medium opacity-85">Access at any time</div>
                </div>
              </div>
              {/* Bubble 4 */}
              <div className="flex flex-col items-start md:flex-row gap-4">
                <div className="flex-shrink-0 flex items-center justify-center bg-gradient-to-br from-indigo-400 to-indigo-100 rounded-full w-12 h-12 shadow-md mb-2 md:mb-0">
                  <CheckCircle className="w-7 h-7 text-blue-700" />
                </div>
                <div>
                  <div className="font-semibold text-blue-900">
                    Progress tracking, level by level
                  </div>
                  <div className="text-blue-800 text-sm font-medium opacity-85">See real performance insights</div>
                </div>
              </div>
              {/* Bubble 5 */}
              <div className="flex flex-col items-start md:flex-row gap-4">
                <div className="flex-shrink-0 flex items-center justify-center bg-gradient-to-br from-pink-300 to-pink-100 rounded-full w-12 h-12 shadow-md mb-2 md:mb-0">
                  <CheckCircle className="w-7 h-7 text-blue-700" />
                </div>
                <div>
                  <div className="font-semibold text-blue-900">
                    Vocabulary games, quizzes & revision tools
                  </div>
                  <div className="text-blue-800 text-sm font-medium opacity-85">Linked to your live lessons</div>
                </div>
              </div>
              {/* Bubble 6 */}
              <div className="flex flex-col items-start md:flex-row gap-4">
                <div className="flex-shrink-0 flex items-center justify-center bg-gradient-to-br from-amber-300 to-orange-100 rounded-full w-12 h-12 shadow-md mb-2 md:mb-0">
                  <CheckCircle className="w-7 h-7 text-blue-700" />
                </div>
                <div>
                  <div className="font-semibold text-blue-900">
                    Replay live & recorded class sessions
                  </div>
                  <div className="text-blue-800 text-sm font-medium opacity-85">Revise anytime, anywhere</div>
                </div>
              </div>
              {/* Bubble 7 */}
              <div className="flex flex-col items-start md:flex-row gap-4">
                <div className="flex-shrink-0 flex items-center justify-center bg-gradient-to-br from-slate-400 to-slate-100 rounded-full w-12 h-12 shadow-md mb-2 md:mb-0">
                  <CheckCircle className="w-7 h-7 text-blue-700" />
                </div>
                <div>
                  <div className="font-semibold text-blue-900">
                    No extra apps or logins needed
                  </div>
                  <div className="text-blue-800 text-sm font-medium opacity-85">Everything included in one platform</div>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* GRAMMAR CURRICULUM */}
      
      <section
        ref={grammarRef}
        className="bg-gradient-to-b from-gray-100 to-white py-20 px-4 sm:px-6 lg:px-8"
        id="grammar-curriculum"
      >
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <motion.h2
              className="text-4xl md:text-5xl font-extrabold mb-4 text-gray-900"
              initial="hidden"
              animate={grammarAnim}
              variants={fadeup}
              custom={0}
            >
              🇫🇷 Full French Grammar Path (A1–B2)
            </motion.h2>
            <div className="w-24 h-1 bg-blue-600 mx-auto rounded-full"></div>
          </div>
          <div className="space-y-8">
            {grammarCurriculum.map((g, i) => (
              <motion.div
                key={i}
                custom={i}
                initial="hidden"
                animate={grammarAnim}
                variants={fadeup}
                className="bg-white rounded-2xl border border-gray-200 shadow-lg hover:shadow-xl transition-shadow duration-300 overflow-hidden"
              >
                <div className="bg-gradient-to-r from-blue-600 to-indigo-600 px-8 py-5">
                  <span className="text-xl font-bold text-white">{g.stage}</span>
                  <p className="text-blue-100 text-base mt-2">{g.description}</p>
                </div>
                <div className="px-8 py-6">
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    {g.topics.map((topic, idx) => (
                      <div key={idx} className="flex items-start gap-3 bg-gray-50 p-3 rounded-lg">
                        <CheckCircle className="w-4 h-4 text-green-600 mt-1 flex-shrink-0" />
                        <span className="text-gray-700 text-sm">{topic}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
          {/* <motion.div
            className="mt-16 mx-auto max-w-4xl bg-gradient-to-br from-blue-50 to-indigo-50 border-2 border-blue-200 rounded-2xl p-10 shadow-xl"
            initial="hidden"
            animate={grammarAnim}
            variants={fadeup}
            custom={grammarCurriculum.length}
          >
            <h3 className="font-bold text-2xl text-blue-900 mb-6 flex items-center gap-3">
              <div className="w-10 h-10 bg-green-500 rounded-full flex items-center justify-center">
                <CheckCircle className="w-6 h-6 text-white" />
              </div>
              What It Means For You
            </h3>
            <ul className="space-y-4 text-gray-800">
              <li className="flex items-start gap-3">
                <div className="w-2 h-2 bg-blue-600 rounded-full mt-2 flex-shrink-0"></div>
                <span className="text-lg">Understand how French works — not just memorize rules</span>
              </li>
              <li className="flex items-start gap-3">
                <div className="w-2 h-2 bg-blue-600 rounded-full mt-2 flex-shrink-0"></div>
                <span className="text-lg">Build accuracy alongside fluency</span>
              </li>
              <li className="flex items-start gap-3">
                <div className="w-2 h-2 bg-blue-600 rounded-full mt-2 flex-shrink-0"></div>
                <span className="text-lg">Speak and write with confidence at every level</span>
              </li>
              <li className="flex items-start gap-3">
                <div className="w-2 h-2 bg-blue-600 rounded-full mt-2 flex-shrink-0"></div>
                <span className="text-lg">Be fully prepared for DELF exams from A1 to B2</span>
              </li>
            </ul>
          </motion.div> */}
        </div>
      </section>

      {/* WHO THIS COURSE IS FOR */}
      <section ref={whoRef} className="max-w-6xl mx-auto py-20 px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <motion.h2 
            className="text-4xl md:text-5xl font-extrabold mb-4 text-gray-900"
            initial="hidden"
            animate={whoAnim}
            variants={fadeup}
            custom={0}
          >
            Who Is This Course For?
          </motion.h2>
          <div className="w-24 h-1 bg-blue-600 mx-auto rounded-full"></div>
        </div>
        <motion.div
          initial="hidden"
          animate={whoAnim}
          variants={{
            hidden: {},
            visible: { transition: { staggerChildren: 0.07 } },
          }}
          className="flex flex-wrap justify-center gap-4"
        >
          {[
            "Complete beginners",
            "Learners restarting French",
            "Students aiming for DELF A1–B2",
            "Professionals and expats",
            "Anyone who wants practical French, not just theory"
          ].map((item, idx) => (
            <motion.div
              key={idx}
              variants={fadeup}
              custom={idx}
              className="group bg-gradient-to-br from-blue-50 to-indigo-50 hover:from-blue-100 hover:to-indigo-100 px-8 py-4 rounded-full border-2 border-blue-200 hover:border-blue-400 transition-all duration-300 shadow-md hover:shadow-lg cursor-default animate-fadein"
            >
              <span className="text-gray-800 font-semibold text-lg">{item}</span>
            </motion.div>
          ))}
        </motion.div>
      </section>

      {/* OUTCOMES */}
      <section ref={outcomesRef} className="bg-gradient-to-br from-blue-700 to-indigo-800 py-20 px-4 sm:px-6 lg:px-8 relative overflow-hidden">
        <div className="max-w-5xl mx-auto text-center relative z-10">
          {/* <div className="inline-block p-4 bg-white/10 backdrop-blur-sm rounded-2xl mb-6">
          </div> */}
          <motion.h2
            className="text-4xl md:text-5xl font-extrabold text-white mb-12 drop-shadow-lg"
            initial="hidden"
            animate={outcomesAnim}
            variants={fadeup}
            custom={0}
          >      

            By the End of French A1–B2 You'll Be Able To:
          </motion.h2>
          <div className="grid md:grid-cols-2 gap-6 max-w-4xl mx-auto">
            {[
              "Speak confidently in everyday situations",
              "Understand spoken French at a natural pace",
              "Read and write at an intermediate level",
              "Use French independently in real life",
              "Pass DELF/DALF EXAMS"
            ].map((item, idx) => (
              <motion.div
                key={idx}
                custom={idx}
                variants={fadeup}
                initial="hidden"
                animate={outcomesAnim}
                className="bg-white/80 backdrop-blur-sm border border-white/20 rounded-2xl p-8 hover:bg-white/20 transition-all duration-300"
              >
                <div className="flex items-start gap-4">
                  <div className="flex-shrink-0 w-10 h-10 bg-green-500 rounded-full flex items-center justify-center shadow-lg">
                    <CheckCircle className="w-6 h-6 text-white" />
                  </div>
                  <span className="text-blue hover:text-white text-lg font-semibold text-left pt-2">{item}</span>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA SECTION */}
      <section ref={ctaRef} className="py-24 px-4 sm:px-6 lg:px-8 bg-gradient-to-b from-blue-50 to-white">
        <motion.div
          className="max-w-4xl mx-auto text-center"
          initial="hidden"
          animate={ctaAnim}
          variants={fadeup}
          custom={0}
        >
          <h2 className="text-4xl md:text-5xl font-extrabold mb-6 text-gray-900">
            Ready to Start Your French Journey?
          </h2>
          <p className="text-xl text-gray-600 mb-10 max-w-2xl mx-auto">
            Join today for a complete path from A1–B2. Real lessons, games, buddies, and results—on your schedule.
          </p>
          <motion.button
            type="button"
            whileHover={{ scale: 1.08, rotate: "-2deg" }}
            whileTap={{ scale: 0.95 }}
            onClick={() => setIsConsultationOpen(true)}
            className="group inline-flex items-center justify-center gap-3 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white text-xl font-bold px-12 py-6 rounded-full shadow-2xl hover:shadow-xl transition-all duration-300 transform hover:scale-105"
          >
            👉 Enroll Now
            <ArrowRight className="w-6 h-6 group-hover:translate-x-1 transition-transform animate-wiggle" />
          </motion.button>
        </motion.div>
      </section>

      {/* COMPARISON SECTION */}
      <section ref={compareRef} className="max-w-6xl mx-auto py-20 px-4 sm:px-6 lg:px-8 bg-gray-50">
        <div className="text-center mb-16">
          <motion.h2 
            className="text-4xl md:text-5xl font-extrabold mb-4 text-gray-900"
            initial="hidden"
            animate={compareAnim}
            variants={fadeup}
            custom={0}
          >
            MyLanguageGuru vs Other French Courses
          </motion.h2>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto">
            What sets us apart? Structured live classes, games, friends, &amp; real progress!
          </p>
          <div className="w-24 h-1 bg-blue-600 mx-auto rounded-full mt-4"></div>
        </div>
        <motion.div
          className="bg-white rounded-2xl shadow-2xl overflow-hidden border border-gray-200"
          initial="hidden"
          animate={compareAnim}
          variants={fadeup}
          custom={1}
        >
          <div className="overflow-x-auto">
            <table className="min-w-full font-fancy2">
              <thead>
                <tr className="bg-gradient-to-r from-blue-600 to-indigo-600">
                  <th className="px-6 py-5 font-bold text-white text-left text-lg">Feature</th>
                  <th className="px-6 py-5 font-bold text-white text-left text-lg">My Language Guru</th>
                  <th className="px-6 py-5 font-bold text-white text-left text-lg">Other Live Courses</th>
                </tr>
              </thead>
              <tbody>
                {comparisonFeatures.map((row, idx) => (
                  <tr
                    key={idx}
                    className={`${idx % 2 === 0 ? 'bg-gray-50' : 'bg-white'} hover:bg-blue-50 transition-colors`}
                  >
                    <td className="px-6 py-5 font-semibold text-gray-900">{row.feature}</td>
                    <td className="px-6 py-5 text-gray-700 font-medium">{row.guru}</td>
                    <td className="px-6 py-5 text-gray-700">{row.other}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </motion.div>
        {/* FAQ SECTION */}
        <section className="max-w-4xl mx-auto mt-12">
          <motion.div
            initial="hidden"
            animate={compareAnim}
            variants={fadeup}
            custom={2}
            className="bg-gradient-to-br from-blue-600 to-indigo-700 p-10 rounded-2xl text-white shadow-2xl"
          >
            <h3 className="text-2xl font-extrabold mb-6 flex items-center gap-1">
              <span className="animate-wiggle">❓</span> Frequently Asked Questions
            </h3>
            <div className="space-y-6">
              <details className="group p-0 animate-fadein">
                <summary className="cursor-pointer flex items-center justify-between font-semibold text-lg outline-none marker:hidden select-none">
                  Who are the instructors for the live French courses?
                  <span className="ml-3 transition-transform duration-200 group-open:rotate-90">▶️</span>
                </summary>
                <p className="mt-3 pl-1 text-base text-white/90">
                  All live classes are taught by certified native or native-level French trainers who have extensive experience in helping Indian and international students ace DELF, TEF, and job/immigration goals.
                </p>
              </details>
              <details className="group p-0 animate-fadein">
                <summary className="cursor-pointer flex items-center justify-between font-semibold text-lg outline-none marker:hidden select-none">
                  What if I miss a live class?
                  <span className="ml-3 transition-transform duration-200 group-open:rotate-90">▶️</span>
                </summary>
                <p className="mt-3 pl-1 text-base text-white/90">
                  Every session is recorded and added to your Learning Portal (LMS) for lifetime access. You’ll never fall behind and can revise at your own pace.
                </p>
              </details>
              <details className="group p-0 animate-fadein">
                <summary className="cursor-pointer flex items-center justify-between font-semibold text-lg outline-none marker:hidden select-none">
                  Will I get speaking and writing feedback?
                  <span className="ml-3 transition-transform duration-200 group-open:rotate-90">▶️</span>
                </summary>
                <p className="mt-3 pl-1 text-base text-white/90">
                  Yes! Our teachers, as well as the AI-powered LMS, provide personalized feedback on your speaking and writing assignments. Plus, you get live practice as part of every course.
                </p>
              </details>
              <details className="group p-0 animate-fadein">
                <summary className="cursor-pointer flex items-center justify-between font-semibold text-lg outline-none marker:hidden select-none">
                  Is there a certification after completion?
                  <span className="ml-3 transition-transform duration-200 group-open:rotate-90">▶️</span>
                </summary>
                <p className="mt-3 pl-1 text-base text-white/90">
                  Yes, you’ll receive a MyLanguageGuru certificate. You’ll also be fully prepared for international exams such as DELF, TEF, or TCF if you wish to appear.
                </p>
              </details>
              <details className="group p-0 animate-fadein">
                <summary className="cursor-pointer flex items-center justify-between font-semibold text-lg outline-none marker:hidden select-none">
                  Do I need to buy extra books, apps, or resources?
                  <span className="ml-3 transition-transform duration-200 group-open:rotate-90">▶️</span>
                </summary>
                <p className="mt-3 pl-1 text-base text-white/90">
                  No, everything you need (videos, eBooks, podcasts, AI-practice, mock tests, and assignments) is included in your course fees and delivered via our all-in-one LMS.
                </p>
              </details>
              <details className="group p-0 animate-fadein">
                <summary className="cursor-pointer flex items-center justify-between font-semibold text-lg outline-none marker:hidden select-none">
                  How do I enroll or get a demo?
                  <span className="ml-3 transition-transform duration-200 group-open:rotate-90">▶️</span>
                </summary>
                <p className="mt-3 pl-1 text-base text-white/90">
                  You can click on “Enroll Now” or book a free consultation to get all your doubts cleared and experience our classes.
                </p>
              </details>
            </div>
          </motion.div>
        </section>
      </section>

      {/* Custom Creative Google Fonts (fancy handwriting/marker) */}
      <style jsx global>{`
        @import url('https://fonts.googleapis.com/css2?family=Schoolbell&family=Quicksand:wght@600;700&family=Fredoka:wght@500;600&display=swap');
        .font-fancy { font-family: 'Schoolbell', cursive !important; }
        .font-fancy2 { font-family: 'Fredoka', sans-serif !important; }
        .font-fancy-main { font-family: 'Quicksand', 'Fredoka', Arial, sans-serif; }
        /* Animate in as a playful pop */
        .animate-appear-pop {
          animation: appearpop 0.66s cubic-bezier(0.21,0.6,0.4,1.26);
        }
        @keyframes appearpop {
          0% { opacity: 0; transform: scale(0.6) rotate(-14deg);}
          55% { opacity: 1; transform: scale(1.1) rotate(6deg);}
          100% { opacity: 1; transform: scale(1) rotate(0deg);}
        }
        .animate-bounce-float {
          animation: bouncefloat 1.9s cubic-bezier(.41,1,.74,.97) infinite;
        }
        @keyframes bouncefloat {
          0%, 100% { transform: translateY(0);}
          35% { transform: translateY(-18px);}
          50% { transform: translateY(-12px);}
        }
        .animate-float-stack {
          animation: floatstack 2.2s cubic-bezier(.33,.6,.49,.97) infinite alternate;
        }
        @keyframes floatstack {
          0% { transform: translateY(0);}
          50% { transform: translateY(-9px);}
          100% { transform: translateY(0);}
        }
        .animate-wiggle-slow {
          animation: wiggle 2.7s infinite alternate;
        }
        .animate-gradient-x {
          background-size: 400%;
          animation: gradient-x 5s ease-in-out infinite;
        }
        @keyframes gradient-x {
          0% { background-position: 0% 50%; }
          50% { background-position: 100% 50%; }
          100% { background-position: 0% 50%; }
        }
        .animate-wiggle {
          animation: wiggle 1.16s infinite alternate;
        }
        @keyframes wiggle {
          0% { transform: rotate(-7deg); }
          100% { transform: rotate(9deg); }
        }
        .animate-float-x {
          animation: float-x 7s ease-in-out infinite alternate;
        }
        @keyframes float-x {
          0% { transform: translateX(0);}
          100% { transform: translateX(45px);}
        }
        .animate-float-y {
          animation: float-y 9s ease-in-out infinite alternate;
        }
        @keyframes float-y {
          0% { transform: translateY(0);}
          100% { transform: translateY(32px);}
        }
        .animate-sway {
          animation: sway 13s ease-in-out infinite alternate;
        }
        @keyframes sway {
          0% { transform: rotate(-12deg);}
          100% { transform: rotate(14deg);}
        }
        .animate-spin-slow-rev {
          animation: spin-slow-rev 5.5s linear infinite;
        }
        @keyframes spin-slow-rev {
          0% { transform: rotate(0deg);}
          100% { transform: rotate(-360deg);}
        }
        .animate-pulse-slow {
          animation: pulse-slow 2.5s cubic-bezier(.4,0,.6,1) infinite;
        }
        @keyframes pulse-slow {
          0%, 100% { opacity: 1;}
          50% { opacity: 0.6;}
        }
        .animate-jump-x {
          animation: jump-x 0.92s infinite;
        }
        @keyframes jump-x {
          0%   { transform: translateY(0);}
          50%  { transform: translateY(-5px);}
          100% { transform: translateY(0);}
        }
        .animate-bounce-x {
          animation: bounce-x 1.34s infinite;
        }
        @keyframes bounce-x {
          0%, 100% { transform: translateX(0);}
          50% { transform: translateX(8px);}
        }
        .animate-fadein {
          animation: fadein 0.7s;
        }
        @keyframes fadein {
          0% { opacity: 0; }
          100% { opacity: 1; }
        }
      `}</style>
    </div>
  );
}