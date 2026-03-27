"use client";

import {
  CheckCircle,
  ArrowRight,
  Clock,
  Star,
  MessageCircle,
  Zap,
  Play,
  FileText,
  Target,
  Globe,
  X,
  ChevronDown,
} from "lucide-react";
import React, { useState } from "react";
import { AnimatePresence, motion, type MotionProps } from "framer-motion";
import type { LucideIcon } from "lucide-react";

// ─── Types ───────────────────────────────────────────────────────────────────

interface FormState {
  name: string;
  email: string;
  phone: string;
  message: string;
}

interface LeadFormProps {
  open: boolean;
  onClose: () => void;
}

interface FAQItemProps {
  q: string;
  a: string;
  index: number;
}

type BenefitColor = "blue" | "amber" | "indigo" | "sky" | "emerald" | "rose";

interface Benefit {
  icon: LucideIcon;
  label: string;
  sub: string;
  color: BenefitColor;
}

interface ColorConfig {
  bg: string;
  icon: string;
  border: string;
}

interface ComparisonRow {
  feature: string;
  us: string;
  them: string;
}

interface FAQ {
  q: string;
  a: string;
}

interface WhoFor {
  label: string;
  sub: string;
  icon: string;
}

interface LMSFeature {
  label: string;
  sub: string;
}

interface FormField {
  id: keyof Omit<FormState, "message">;
  label: string;
  type: string;
  placeholder: string;
}

interface ProgramColumn {
  title: string;
  headline: string;
  items: string[];
  accent: string;
  border: string;
}

interface CLBBand {
  band: string;
  label: string;
  color: "blue" | "emerald" | "amber";
  sub: string;
}

interface HeroStat {
  label: string;
  val: string;
  icon: string;
}

// ─── Helpers ─────────────────────────────────────────────────────────────────

function fadeUp(delay = 0): MotionProps {
  return {
    initial: { opacity: 0, y: 28 },
    whileInView: { opacity: 1, y: 0 },
    viewport: { once: true, amount: 0.2 },
    transition: {
      delay,
      duration: 0.6,
      type: "spring",
      stiffness: 55,
      damping: 14,
    },
  };
}

// ─── Lead Form ───────────────────────────────────────────────────────────────

function LeadForm({ open, onClose }: LeadFormProps): React.ReactElement | null {
  const [form, setForm] = useState<FormState>({
    name: "",
    email: "",
    phone: "",
    message: "",
  });
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function handleInput(
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ): void {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  async function handleSubmit(
    e: React.FormEvent<HTMLFormElement>
  ): Promise<void> {
    e.preventDefault();
    setSubmitting(true);
    setError(null);

    const backendUrl = process.env.NEXT_PUBLIC_BACKEND_URL ?? "";

    if (!backendUrl) {
      setSubmitting(false);
      setError("Service unavailable. Please contact us directly.");
      return;
    }

    try {
      const res = await fetch(`${backendUrl}/leads`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...form, language: "French (Canada)" }),
      });
      if (!res.ok) throw new Error("Submission failed. Please try again.");
      setDone(true);
    } catch (err: unknown) {
      setError(
        err instanceof Error ? err.message : "An unexpected error occurred."
      );
    } finally {
      setSubmitting(false);
    }
  }

  function close(): void {
    setForm({ name: "", email: "", phone: "", message: "" });
    setDone(false);
    setError(null);
    onClose();
  }

  const formFields: FormField[] = [
    { id: "name",  label: "Full Name",       type: "text",  placeholder: "Your Name"       },
    { id: "email", label: "Email",            type: "email", placeholder: "your@email.com"  },
    { id: "phone", label: "Phone / WhatsApp", type: "tel",   placeholder: "+91 00000 00000" },
  ];

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          style={{ background: "rgba(0,20,60,0.55)", backdropFilter: "blur(8px)" }}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={(e: React.MouseEvent<HTMLDivElement>) => {
            if (e.target === e.currentTarget) close();
          }}
        >
          <motion.div
            className="bg-white rounded-2xl shadow-2xl w-full max-w-md relative overflow-hidden"
            initial={{ scale: 0.9, y: 32, opacity: 0 }}
            animate={{ scale: 1, y: 0, opacity: 1 }}
            exit={{ scale: 0.9, y: 32, opacity: 0 }}
            transition={{ type: "spring", stiffness: 280, damping: 24 }}
          >
            <div className="h-1.5 w-full bg-gradient-to-r from-blue-600 via-sky-400 to-red-500" />
            <div className="p-6 sm:p-8">
              <button
                onClick={close}
                className="absolute top-4 right-4 text-gray-400 hover:text-gray-700 transition"
                aria-label="Close"
                type="button"
              >
                <X className="w-5 h-5" />
              </button>

              {done ? (
                <div className="text-center py-8">
                  <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                    <CheckCircle className="w-9 h-9 text-green-600" />
                  </div>
                  <h3 className="text-xl font-bold text-gray-900 mb-2">
                    You&apos;re all set!
                  </h3>
                  <p className="text-gray-500 text-sm mb-6">
                    Our team will reach out within 24 hours to schedule your
                    free consultation.
                  </p>
                  <button
                    onClick={close}
                    type="button"
                    className="px-6 py-2.5 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700 transition text-sm"
                  >
                    Close
                  </button>
                </div>
              ) : (
                <>
                  <div className="mb-6">
                    <div className="inline-flex items-center gap-1.5 bg-blue-50 border border-blue-100 text-blue-700 text-xs font-semibold px-3 py-1 rounded-full mb-3">
                      <span>🇨🇦</span>
                      <span>Free Consultation</span>
                    </div>
                    <h3 className="text-xl font-bold text-gray-900">
                      Start Your TEF / TCF Journey
                    </h3>
                    <p
                      className="text-sm text-gray-500 mt-1"
                      style={{ fontFamily: "'Fredoka', sans-serif" }}
                    >
                      Book a free call — learn how to reach B2 in 4 months.
                    </p>
                  </div>

                  <form onSubmit={handleSubmit} className="space-y-4">
                    {formFields.map((f) => (
                      <div key={f.id}>
                        <label
                          className="block text-xs font-semibold text-gray-600 mb-1"
                          htmlFor={f.id}
                        >
                          {f.label}
                        </label>
                        <input
                          id={f.id}
                          name={f.id}
                          type={f.type}
                          required
                          placeholder={f.placeholder}
                          value={form[f.id]}
                          onChange={handleInput}
                          disabled={submitting}
                          className="w-full px-3.5 py-2.5 border border-gray-200 rounded-lg text-sm text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition disabled:opacity-50"
                        />
                      </div>
                    ))}

                    <div>
                      <label
                        className="block text-xs font-semibold text-gray-600 mb-1"
                        htmlFor="message"
                      >
                        Your Query{" "}
                        <span className="text-gray-400 font-normal">
                          (optional)
                        </span>
                      </label>
                      <textarea
                        id="message"
                        name="message"
                        rows={2}
                        placeholder="Any questions?"
                        value={form.message}
                        onChange={handleInput}
                        disabled={submitting}
                        className="w-full px-3.5 py-2.5 border border-gray-200 rounded-lg text-sm text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition resize-none disabled:opacity-50"
                      />
                    </div>

                    {error && (
                      <p
                        className="text-red-500 text-xs font-medium"
                        role="alert"
                      >
                        {error}
                      </p>
                    )}

                    <button
                      type="submit"
                      disabled={submitting}
                      className="w-full py-3 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-lg flex items-center justify-center gap-2 transition text-sm disabled:opacity-60 disabled:cursor-not-allowed"
                    >
                      {submitting ? (
                        <span className="flex items-center gap-2">
                          <svg
                            className="w-4 h-4 animate-spin"
                            fill="none"
                            viewBox="0 0 24 24"
                            aria-hidden="true"
                          >
                            <circle
                              className="opacity-25"
                              cx="12"
                              cy="12"
                              r="10"
                              stroke="currentColor"
                              strokeWidth="4"
                            />
                            <path
                              className="opacity-75"
                              fill="currentColor"
                              d="M4 12a8 8 0 018-8v8z"
                            />
                          </svg>
                          Sending&hellip;
                        </span>
                      ) : (
                        <>
                          Book Free Consultation{" "}
                          <ArrowRight className="w-4 h-4" />
                        </>
                      )}
                    </button>
                  </form>
                </>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

// ─── FAQ Item ─────────────────────────────────────────────────────────────────

function FAQItem({ q, a, index }: FAQItemProps): React.ReactElement {
  const [open, setOpen] = useState(false);

  return (
    <motion.div
      {...fadeUp(index * 0.07)}
      className="border border-gray-100 rounded-xl overflow-hidden"
    >
      <button
        onClick={() => setOpen((o) => !o)}
        type="button"
        className="w-full flex items-center justify-between gap-4 px-5 py-4 text-left bg-white hover:bg-gray-50 transition"
      >
        <span className="text-sm sm:text-base font-semibold text-gray-900">
          {q}
        </span>
        <ChevronDown
          className={`w-4 h-4 text-blue-600 flex-shrink-0 transition-transform ${
            open ? "rotate-180" : ""
          }`}
        />
      </button>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="overflow-hidden"
          >
            <p className="px-5 pb-4 text-sm text-gray-600 leading-relaxed">
              {a}
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

// ─── Main Page ────────────────────────────────────────────────────────────────

export default function TEFLandingPage(): React.ReactElement {
  const [formOpen, setFormOpen] = useState(false);
  const openForm = (): void => setFormOpen(true);

  const benefits: Benefit[] = [
    { icon: Clock,    label: "A1–B2 in just 4 months",               sub: "Structured fast-track curriculum",    color: "blue"    },
    { icon: Zap,      label: "Intensive 15–20 day exam phase",        sub: "Real pressure, real results",         color: "amber"   },
    { icon: FileText, label: "200+ TEF / TCF mock tests",             sub: "Comprehensive practice bank",         color: "indigo"  },
    { icon: Play,     label: "16 live full-length simulated exams",   sub: "True exam environment & conditions",  color: "sky"     },
    { icon: Target,   label: "Score, Speed & Strategy — all covered", sub: "Results-driven approach throughout",  color: "emerald" },
    { icon: Globe,    label: "Built for Immigration & Certification", sub: "CLB-aligned, PR-focused preparation", color: "rose"    },
  ];

  const colorMap: Record<BenefitColor, ColorConfig> = {
    blue:    { bg: "bg-blue-50",    icon: "bg-blue-100 text-blue-700",       border: "border-blue-100"    },
    amber:   { bg: "bg-amber-50",   icon: "bg-amber-100 text-amber-700",     border: "border-amber-100"   },
    indigo:  { bg: "bg-indigo-50",  icon: "bg-indigo-100 text-indigo-700",   border: "border-indigo-100"  },
    sky:     { bg: "bg-sky-50",     icon: "bg-sky-100 text-sky-700",         border: "border-sky-100"     },
    emerald: { bg: "bg-emerald-50", icon: "bg-emerald-100 text-emerald-700", border: "border-emerald-100" },
    rose:    { bg: "bg-rose-50",    icon: "bg-rose-100 text-rose-700",       border: "border-rose-100"    },
  };

  const comparisonRows: ComparisonRow[] = [
    { feature: "Course completion",       us: "A1–B2 in 4–5 months",            them: "8–12 months"          },
    { feature: "Exam-focused curriculum", us: "TEF / TCF specific",              them: "Generic French"       },
    { feature: "Mock tests",              us: "200+ mock tests",                 them: "Limited"              },
    { feature: "Live full-length tests",  us: "16 live exams at milestones",     them: "Rare or none"         },
    { feature: "Exam environment",        us: "Real TEF / TCF simulation",       them: "Classroom tests only" },
    { feature: "Progress milestones",     us: "25%, 50%, 75%, 100% checkpoints", them: "No fixed milestones"  },
    { feature: "Speaking evaluation",     us: "Examiner-style feedback",         them: "Minimal feedback"     },
    { feature: "LMS access",              us: "Dedicated platform",              them: "PDFs only"            },
    { feature: "Strategy & time mgmt",    us: "Built into every session",        them: "Not covered"          },
    { feature: "Immigration focus (CLB)", us: "Score-oriented approach",         them: "Level-oriented only"  },
  ];

  const faqs: FAQ[] = [
    { q: "Do I need prior French knowledge?",          a: "No. The program starts from A1 — zero experience required. You'll be guided step-by-step." },
    { q: "Are the classes live or recorded?",           a: "All A1–B2 classes are 100% live, instructor-led sessions via Zoom. Recordings are available on the LMS for revision." },
    { q: "How long does the full program take?",        a: "4–5 months to complete A1–B2, followed by an intensive 15–20 day exam simulation phase." },
    { q: "How many mock tests are included?",           a: "200+ mock tests are included, plus 16 full-length live exam simulations at major course milestones." },
    { q: "Is this suitable for PR / immigration?",      a: "Yes. The entire curriculum is immigration-focused and TEF/TCF oriented, aligned with CLB scoring requirements." },
    { q: "What score target does the program aim for?", a: "The program is designed to help students achieve CLB 7+ — the standard required for higher CRS scores in Express Entry." },
  ];

  const outcomes: string[] = [
    "Master French up to B2 in record time",
    "Perform confidently in real TEF / TCF conditions",
    "Apply proven exam speed & strategy techniques",
    "Track measurable progress on accuracy & fluency",
    "Walk into your exam fully prepared and confident",
  ];

  const whoFor: WhoFor[] = [
    { label: "Immigration Candidates",    sub: "Canada PR · Quebec · Express Entry",         icon: "🛂" },
    { label: "International Students",    sub: "Study permits & settlement goals",            icon: "🎓" },
    { label: "Working Professionals",     sub: "Score required for regulated roles",          icon: "💼" },
    { label: "CLB 7+ Aspirants",          sub: "Higher CRS score seekers",                   icon: "📈" },
    { label: "Time-Constrained Learners", sub: "Fast, structured, focused prep",             icon: "⏱️" },
    { label: "Serious Achievers",         sub: "Committed to results over passive learning", icon: "🎯" },
  ];

  const lmsFeatures: LMSFeature[] = [
    { label: "100% live instructor-led classes",                sub: "Not pre-recorded videos"       },
    { label: "Dedicated LMS alongside live sessions",           sub: "Always available practice"     },
    { label: "All lessons, exercises & materials in one place", sub: "Zero switching between apps"   },
    { label: "Level-by-level progress tracking",                sub: "See real performance data"     },
    { label: "Vocabulary games, quizzes & revision tools",      sub: "Reinforces live class content" },
    { label: "Replay live & recorded class sessions",           sub: "Revise anytime, anywhere"      },
  ];

  const programColumns: ProgramColumn[] = [
    {
      title: "Timeline",
      headline: "4 Months, A1–B2",
      items: [
        "Full A1 → B2 curriculum",
        "15–20 day immersive exam phase",
        "No filler — every session = score impact",
      ],
      accent: "text-sky-400",
      border: "border-sky-800",
    },
    {
      title: "Skills Targeted",
      headline: "All 4 Exam Components",
      items: [
        "Listening (Compréhension Orale)",
        "Reading (Compréhension Écrite)",
        "Speaking (Expression Orale)",
        "Writing (Expression Écrite)",
      ],
      accent: "text-emerald-400",
      border: "border-emerald-800",
    },
    {
      title: "Live Mock Exams",
      headline: "16 Full-Length Tests",
      items: [
        "Real TEF / TCF interface & timing",
        "200+ additional mock questions",
        "Detailed examiner-style feedback",
      ],
      accent: "text-amber-400",
      border: "border-amber-800",
    },
  ];

  const clbBands: CLBBand[] = [
    { band: "CLB 5–6", label: "Entry-level requirements", color: "blue",    sub: "Minimum for many streams" },
    { band: "CLB 7",   label: "Standard target",          color: "emerald", sub: "Our program's benchmark"  },
    { band: "CLB 8+",  label: "Competitive advantage",    color: "amber",   sub: "Maximizes CRS points"     },
  ];

  const heroStats: HeroStat[] = [
    { label: "Duration",     val: "4–5 Months",    icon: "🗓️" },
    { label: "Mock Tests",   val: "200+",           icon: "📝" },
    { label: "Live Exams",   val: "16 Full-Length", icon: "🎯" },
    { label: "Target Score", val: "CLB 7+",         icon: "📈" },
    { label: "Mode",         val: "Live + LMS",     icon: "💻" },
  ];

  const heroTags: string[] = [
    "A1 to B2 Covered",
    "Exam-focused Syllabus",
    "Immigration Ready",
    "All-in-One LMS",
  ];

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Schoolbell&family=Quicksand:wght@600;700&family=Fredoka:wght@500;600&display=swap');
        .font-display { font-family: 'Schoolbell', cursive !important; }
        .font-fancy2  { font-family: 'Fredoka', sans-serif !important; }
        .gradient-text {
          background: linear-gradient(135deg, #1d4ed8, #0ea5e9);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
        }
        .hero-gradient {
          background: linear-gradient(145deg, #eff6ff 0%, #dbeafe 50%, #e0f2fe 100%);
        }
        .section-label {
          font-size: 11px;
          font-weight: 700;
          letter-spacing: .1em;
          text-transform: uppercase;
          color: #2563eb;
          font-family: 'Fredoka', sans-serif;
        }
        .animate-gradient-x {
          background-size: 400%;
          animation: gradient-x 5s ease-in-out infinite;
        }
        @keyframes gradient-x {
          0%   { background-position: 0%   50%; }
          50%  { background-position: 100% 50%; }
          100% { background-position: 0%   50%; }
        }
        .animate-wiggle { animation: wiggle 1.16s infinite alternate; }
        @keyframes wiggle {
          0%   { transform: rotate(-7deg); }
          100% { transform: rotate(9deg);  }
        }
        .animate-bounce-x { animation: bounce-x 1.34s infinite; }
        @keyframes bounce-x {
          0%, 100% { transform: translateX(0);  }
          50%      { transform: translateX(8px); }
        }
        .animate-fadein { animation: fadein 0.7s; }
        @keyframes fadein {
          0%   { opacity: 0; }
          100% { opacity: 1; }
        }
      `}</style>

      <div
        className="bg-white text-gray-900 overflow-x-hidden"
        style={{ fontFamily: "'Quicksand', 'Fredoka', Arial, sans-serif" }}
      >
        {/* ── HERO ──────────────────────────────────────────────────────── */}
        <section className="hero-gradient relative overflow-hidden">
          <div className="absolute -top-32 -right-32 w-96 h-96 rounded-full bg-blue-100 opacity-50 blur-3xl pointer-events-none" />
          <div className="absolute bottom-0 -left-20 w-72 h-72 rounded-full bg-sky-200 opacity-40 blur-3xl pointer-events-none" />

          <div className="relative max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-20 pb-24 sm:pt-28 sm:pb-32">
            <div className="flex flex-col lg:flex-row lg:items-center gap-12 lg:gap-16">

              {/* Left */}
              <motion.div
                className="flex-1 text-center lg:text-left"
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.7, type: "spring", stiffness: 50 }}
              >
                <div className="inline-flex items-center gap-2 bg-white/80 border border-blue-100 shadow-sm text-blue-700 text-xs sm:text-sm font-semibold px-4 py-2 rounded-full mb-6">
                  <span>🇨🇦</span>
                  <span>French A1–B2 · TEF / TCF Preparation</span>
                </div>

                <h1 className="font-display text-3xl sm:text-4xl md:text-5xl lg:text-[3.25rem] leading-tight text-gray-950 mb-4">
                  Crack TEF / TCF{" "}
                  <br className="hidden sm:block" />
                  <span className="animate-gradient-x bg-gradient-to-r from-blue-700 via-sky-400 to-blue-700 bg-clip-text text-transparent">
                    in 4 Months
                  </span>
                </h1>

                <p className="text-base sm:text-lg text-gray-600 max-w-xl mx-auto lg:mx-0 mb-8 leading-relaxed">
                  Results-driven live coaching built for immigration &amp; certification.{" "}
                  <span className="font-semibold text-gray-800">
                    200+ mocks · 16 live exams · CLB-aligned strategies.
                  </span>
                </p>

                <div className="flex flex-wrap gap-3 justify-center lg:justify-start mb-8">
                  {heroTags.map((tag) => (
                    <span
                      key={tag}
                      className="inline-flex items-center gap-1.5 bg-white border border-gray-200 text-gray-700 text-xs sm:text-sm font-medium px-3.5 py-1.5 rounded-full shadow-sm"
                    >
                      <CheckCircle className="w-3.5 h-3.5 text-green-500 flex-shrink-0" />
                      {tag}
                    </span>
                  ))}
                </div>

                <div className="flex flex-col sm:flex-row gap-3 justify-center lg:justify-start">
                  <motion.button
                    onClick={openForm}
                    type="button"
                    whileHover={{ scale: 1.03 }}
                    whileTap={{ scale: 0.97 }}
                    className="inline-flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white font-bold px-7 py-3.5 rounded-xl shadow-lg shadow-blue-200 transition text-sm sm:text-base"
                  >
                    Book Free Consultation
                    <ArrowRight className="w-4 h-4" />
                  </motion.button>
                  <button
                    onClick={openForm}
                    type="button"
                    className="inline-flex items-center justify-center gap-2 bg-white border border-gray-200 hover:border-blue-300 text-gray-700 hover:text-blue-700 font-semibold px-7 py-3.5 rounded-xl transition text-sm sm:text-base shadow-sm"
                  >
                    <MessageCircle className="w-4 h-4" />
                    Talk to an Expert
                  </button>
                </div>
              </motion.div>

              {/* Right — Info Card */}
              <motion.div
                className="flex-shrink-0 w-full lg:w-80 xl:w-96"
                initial={{ opacity: 0, x: 30 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.2, duration: 0.7, type: "spring" }}
              >
                <div className="bg-white rounded-2xl shadow-xl border border-gray-100 p-6 sm:p-8">
                  <div className="flex items-center gap-3 mb-6">
                    <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-red-500 to-red-700 flex items-center justify-center text-2xl shadow-md">
                      🍁
                    </div>
                    <div>
                      <div className="font-bold text-gray-900 text-sm">
                        TEF / TCF Canada
                      </div>
                      <div className="text-xs text-gray-500">
                        Official French Certification
                      </div>
                    </div>
                  </div>

                  {heroStats.map((item) => (
                    <div
                      key={item.label}
                      className="flex items-center justify-between py-2.5 border-b border-gray-50 last:border-0"
                    >
                      <span className="text-xs text-gray-500 font-medium">
                       {item.label}
                      </span>
                      <span className="text-sm font-bold text-gray-900">
                        {item.val}
                      </span>
                    </div>
                  ))}

                  <button
                    onClick={openForm}
                    type="button"
                    className="w-full mt-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white text-sm font-bold rounded-lg transition"
                  >
                    Enrol Now &rarr;
                  </button>
                </div>
              </motion.div>

            </div>
          </div>
        </section>

        {/* ── WHY US ────────────────────────────────────────────────────── */}
        <section className="bg-white py-16 sm:py-20 px-4 sm:px-6 lg:px-8">
          <div className="max-w-6xl mx-auto">
            <motion.div {...fadeUp()} className="text-center mb-12">
              <div className="section-label mb-3">Why MyLanguageGuru</div>
              <h2 className="font-display text-2xl sm:text-3xl md:text-4xl text-gray-950">
                Everything You Need to Score High
              </h2>
              <p
                className="mt-3 text-gray-500 text-sm sm:text-base max-w-xl mx-auto"
                style={{ fontFamily: "'Fredoka', sans-serif" }}
              >
                A curriculum designed around how the TEF / TCF exam actually
                works — not generic French lessons.
              </p>
            </motion.div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
              {benefits.map((b, i) => {
                const c: ColorConfig = colorMap[b.color];
                const Icon = b.icon;
                return (
                  <motion.div
                    key={i}
                    {...fadeUp(i * 0.06)}
                    className={`${c.bg} ${c.border} border rounded-xl p-5 sm:p-6 flex items-start gap-4`}
                  >
                    <div
                      className={`${c.icon} w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0`}
                    >
                      <Icon className="w-5 h-5" />
                    </div>
                    <div>
                      <div className="font-semibold text-gray-900 text-sm leading-snug mb-0.5">
                        {b.label}
                      </div>
                      <div className="text-xs text-gray-500">{b.sub}</div>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          </div>
        </section>

        {/* ── PROGRAM STRUCTURE ─────────────────────────────────────────── */}
        <section className="bg-gray-950 text-white py-16 sm:py-24 px-4 sm:px-6 lg:px-8 relative overflow-hidden">
          <div className="absolute inset-0 pointer-events-none opacity-20">
            <div className="absolute top-0 left-1/4 w-80 h-80 bg-blue-600 rounded-full blur-3xl" />
            <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-sky-500 rounded-full blur-3xl" />
          </div>

          <div className="relative max-w-6xl mx-auto">
            <motion.div {...fadeUp()} className="text-center mb-12">
              <div className="section-label mb-3 text-sky-400">
                Program Structure
              </div>
              <h2 className="font-display text-2xl sm:text-3xl md:text-4xl text-white">
                Fast-Track. Focused. Proven.
              </h2>
              <p className="mt-3 text-gray-400 text-sm sm:text-base max-w-xl mx-auto">
                Every lesson is designed to maximize your score, not just
                improve your French.
              </p>
            </motion.div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-5 sm:gap-6">
              {programColumns.map((col, i) => (
                <motion.div
                  key={i}
                  {...fadeUp(i * 0.1)}
                  className={`bg-white/5 border ${col.border} rounded-2xl p-6 sm:p-7 backdrop-blur-sm`}
                >
                  <div
                    className={`text-xs font-bold uppercase tracking-widest mb-2 ${col.accent}`}
                  >
                    {col.title}
                  </div>
                  <div className="text-lg sm:text-xl font-bold text-white mb-5 leading-tight">
                    {col.headline}
                  </div>
                  <ul className="space-y-2.5">
                    {col.items.map((item, j) => (
                      <li
                        key={j}
                        className="flex items-start gap-2.5 text-sm text-gray-300"
                      >
                        <CheckCircle
                          className={`w-4 h-4 mt-0.5 flex-shrink-0 ${col.accent}`}
                        />
                        {item}
                      </li>
                    ))}
                  </ul>
                </motion.div>
              ))}
            </div>

            {/* Grammar subsection */}
            <motion.div
              {...fadeUp(0.3)}
              className="mt-8 bg-white/5 border border-gray-700 rounded-2xl p-6 sm:p-8"
            >
              <div className="section-label mb-4 text-gray-400">
                Grammar Coverage
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 sm:gap-8">
                <div>
                  <div className="font-bold text-white mb-3">
                    A1–A2 · Foundation
                  </div>
                  <ul className="space-y-2 text-sm text-gray-400">
                    {[
                      "Present & past tense essentials",
                      "Everyday sentence building & word order",
                      "Core connectors & daily vocabulary",
                    ].map((t) => (
                      <li key={t} className="flex items-start gap-2">
                        <CheckCircle className="w-3.5 h-3.5 mt-0.5 text-emerald-400 flex-shrink-0" />
                        {t}
                      </li>
                    ))}
                  </ul>
                </div>
                <div>
                  <div className="font-bold text-white mb-3">
                    B1–B2 · Scoring Level
                  </div>
                  <ul className="space-y-2 text-sm text-gray-400">
                    {[
                      "Advanced structures & argumentation",
                      "Subjunctive & scoring connectors",
                      "Speed, fluency & targeted vocabulary",
                    ].map((t) => (
                      <li key={t} className="flex items-start gap-2">
                        <CheckCircle className="w-3.5 h-3.5 mt-0.5 text-sky-400 flex-shrink-0" />
                        {t}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
              <div className="mt-5 text-xs text-gray-500 italic">
                Only the grammar that directly impacts your exam score — nothing
                more.
              </div>
            </motion.div>
          </div>
        </section>

        {/* ── LMS / PLATFORM ───────────────────────────────────────────── */}
        <section className="bg-blue-600 text-white py-16 sm:py-20 px-4 sm:px-6 lg:px-8">
          <div className="max-w-6xl mx-auto">
            <motion.div {...fadeUp()} className="text-center mb-12">
              <div className="section-label mb-3 text-blue-200">Platform</div>
              <h2 className="font-display text-2xl sm:text-3xl md:text-4xl text-white">
                Live Classes on Zoom +{" "}
                <span className="text-yellow-300">MyLanguageGuru LMS</span>
              </h2>
              <p className="mt-3 text-blue-100 text-sm sm:text-base max-w-xl mx-auto">
                Real teaching. Real interaction. Not just videos.
              </p>
            </motion.div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {lmsFeatures.map((f, i) => (
                <motion.div
                  key={i}
                  {...fadeUp(i * 0.07)}
                  className="bg-white/10 border border-white/10 rounded-xl p-5 backdrop-blur-sm"
                >
                  <CheckCircle className="w-5 h-5 text-yellow-300 mb-3" />
                  <div className="font-semibold text-white text-sm mb-1">
                    {f.label}
                  </div>
                  <div className="text-xs text-blue-200">{f.sub}</div>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        {/* ── WHO IS THIS FOR ───────────────────────────────────────────── */}
        <section className="bg-white py-16 sm:py-20 px-4 sm:px-6 lg:px-8">
          <div className="max-w-6xl mx-auto">
            <motion.div {...fadeUp()} className="text-center mb-12">
              <div className="section-label mb-3">Who It&apos;s For</div>
              <h2 className="font-display text-2xl sm:text-3xl md:text-4xl text-gray-950">
                Is This Program Right for You?
              </h2>
              <p className="mt-3 text-gray-500 text-sm sm:text-base max-w-xl mx-auto">
                Designed for motivated learners with a specific immigration or
                certification goal.
              </p>
            </motion.div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {whoFor.map((w, i) => (
                <motion.div
                  key={i}
                  {...fadeUp(i * 0.07)}
                  className="flex items-start gap-4 border border-gray-100 bg-gray-50 rounded-xl p-5 hover:border-blue-200 hover:bg-blue-50 transition"
                >
                  <div className="text-2xl flex-shrink-0">{w.icon}</div>
                  <div>
                    <div className="font-semibold text-gray-900 text-sm">
                      {w.label}
                    </div>
                    <div className="text-xs text-gray-500 mt-0.5">{w.sub}</div>
                  </div>
                </motion.div>
              ))}
            </div>

            <motion.div {...fadeUp(0.4)} className="text-center mt-10">
              <button
                onClick={openForm}
                type="button"
                className="inline-flex items-center gap-2 bg-gray-900 hover:bg-black text-white font-bold px-8 py-3.5 rounded-xl transition text-sm"
              >
                Enquire Now <ArrowRight className="w-4 h-4" />
              </button>
            </motion.div>
          </div>
        </section>

        {/* ── OUTCOMES ─────────────────────────────────────────────────── */}
        <section className="bg-gradient-to-br from-blue-700 to-blue-900 py-16 sm:py-20 px-4 sm:px-6 lg:px-8">
          <div className="max-w-6xl mx-auto">
            <div className="flex flex-col lg:flex-row items-center gap-12 lg:gap-16">
              <motion.div
                {...fadeUp()}
                className="w-full lg:w-80 xl:w-96 text-center lg:text-left"
              >
                <div className="section-label mb-3 text-blue-300">
                  Learning Outcomes
                </div>
                <h2 className="font-display text-2xl sm:text-3xl md:text-4xl text-white mb-5">
                  By the End of This Program, You&apos;ll:
                </h2>
                <button
                  onClick={openForm}
                  type="button"
                  className="inline-flex items-center gap-2 bg-white text-blue-700 font-bold px-7 py-3 rounded-xl text-sm hover:bg-blue-50 transition shadow-lg"
                >
                  Start Your Preparation{" "}
                  <ArrowRight className="w-4 h-4" />
                </button>
              </motion.div>

              <div className="flex-1 grid grid-cols-1 sm:grid-cols-2 gap-4 w-full">
                {outcomes.map((o, i) => (
                  <motion.div
                    key={i}
                    {...fadeUp(i * 0.08)}
                    className={`bg-white/10 border border-white/15 rounded-xl p-4 sm:p-5 flex items-start gap-3${
                      i === outcomes.length - 1 && outcomes.length % 2 !== 0
                        ? " sm:col-span-2"
                        : ""
                    }`}
                  >
                    <Star className="w-4 h-4 text-yellow-300 flex-shrink-0 mt-0.5" />
                    <span className="text-sm text-white font-medium leading-snug">
                      {o}
                    </span>
                  </motion.div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* ── COMPARISON ───────────────────────────────────────────────── */}
        <section className="bg-gray-50 py-16 sm:py-20 px-4 sm:px-6 lg:px-8">
          <div className="max-w-6xl mx-auto">
            <motion.div {...fadeUp()} className="text-center mb-10">
              <div className="section-label mb-3">Why We&apos;re Different</div>
              <h2 className="font-display text-2xl sm:text-3xl md:text-4xl text-gray-950">
                MyLanguageGuru vs Other Institutes
              </h2>
            </motion.div>

            <motion.div
              {...fadeUp(0.1)}
              className="overflow-x-auto rounded-2xl border border-gray-200 shadow-sm bg-white"
            >
              <table className="min-w-full">
                <thead>
                  <tr className="border-b border-gray-100">
                    <th className="px-5 py-4 text-left text-xs font-bold text-gray-500 uppercase tracking-wider w-1/3">
                      Feature
                    </th>
                    <th className="px-5 py-4 text-center text-xs font-bold text-blue-700 uppercase tracking-wider bg-blue-50">
                      MyLanguageGuru
                    </th>
                    <th className="px-5 py-4 text-center text-xs font-bold text-gray-400 uppercase tracking-wider">
                      Other Institutes
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {comparisonRows.map((row, i) => (
                    <tr key={i} className="hover:bg-gray-50 transition">
                      <td className="px-5 py-3.5 text-sm text-gray-700 font-medium">
                        {row.feature}
                      </td>
                      <td className="px-5 py-3.5 text-center bg-blue-50/40">
                        <span className="inline-flex items-center gap-1.5 text-sm text-green-700 font-semibold">
                          <CheckCircle className="w-3.5 h-3.5 flex-shrink-0" />{" "}
                          {row.us}
                        </span>
                      </td>
                      <td className="px-5 py-3.5 text-center text-sm text-gray-400">
                        {row.them}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </motion.div>
          </div>
        </section>

        {/* ── CLB / SCORE FOCUS ─────────────────────────────────────────── */}
        <section className="bg-white py-16 sm:py-20 px-4 sm:px-6 lg:px-8">
          <div className="max-w-4xl mx-auto text-center">
            <motion.div {...fadeUp()}>
              <div className="section-label mb-3">Immigration Score Focus</div>
              <h2 className="font-display text-2xl sm:text-3xl md:text-4xl text-gray-950 mb-4">
                Train for Your CLB Target
              </h2>
              <p className="text-gray-500 text-sm sm:text-base max-w-lg mx-auto mb-10">
                This program is laser-focused on immigration results — every
                session is aligned with CLB scoring criteria used in Express
                Entry.
              </p>
            </motion.div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-10">
              {clbBands.map((item, i) => (
                <motion.div
                  key={i}
                  {...fadeUp(i * 0.09)}
                  className={`border rounded-xl p-6 text-center ${
                    item.color === "emerald"
                      ? "border-emerald-200 bg-emerald-50 ring-2 ring-emerald-200"
                      : item.color === "amber"
                      ? "border-amber-100 bg-amber-50"
                      : "border-blue-100 bg-blue-50"
                  }`}
                >
                  <div
                    className={`text-2xl font-display font-bold mb-1 ${
                      item.color === "emerald"
                        ? "text-emerald-700"
                        : item.color === "amber"
                        ? "text-amber-700"
                        : "text-blue-700"
                    }`}
                  >
                    {item.band}
                  </div>
                  <div className="font-semibold text-gray-900 text-sm mb-1">
                    {item.label}
                  </div>
                  <div className="text-xs text-gray-500">{item.sub}</div>
                  {item.color === "emerald" && (
                    <div className="mt-2 text-xs font-bold text-emerald-600 bg-emerald-100 rounded-full px-3 py-1 inline-block">
                      Our Goal
                    </div>
                  )}
                </motion.div>
              ))}
            </div>

            <motion.button
              onClick={openForm}
              type="button"
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.97 }}
              className="inline-flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white font-bold px-8 py-4 rounded-xl shadow-lg shadow-blue-200 transition"
            >
              Start TEF / TCF Preparation{" "}
              <ArrowRight className="w-4 h-4" />
            </motion.button>
          </div>
        </section>

        {/* ── FAQ ──────────────────────────────────────────────────────── */}
        <section className="bg-gray-50 py-16 sm:py-20 px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl mx-auto">
            <motion.div {...fadeUp()} className="text-center mb-10">
              <div className="section-label mb-3">FAQ</div>
              <h2 className="font-display text-2xl sm:text-3xl md:text-4xl text-gray-950">
                Frequently Asked Questions
              </h2>
            </motion.div>
            <div className="space-y-2">
              {faqs.map((faq, i) => (
                <FAQItem key={i} q={faq.q} a={faq.a} index={i} />
              ))}
            </div>
          </div>
        </section>

        {/* ── FINAL CTA ─────────────────────────────────────────────────── */}
        <section className="bg-gray-950 py-16 sm:py-20 px-4 sm:px-6 lg:px-8 text-center">
          <div className="max-w-2xl mx-auto">
            <motion.div {...fadeUp()}>
              <div className="text-3xl mb-4">🇨🇦</div>
              <h2 className="font-display text-2xl sm:text-3xl md:text-4xl text-white mb-4">
                Ready to Start Your Canadian Journey?
              </h2>
              <p className="text-gray-400 text-sm sm:text-base mb-8 max-w-md mx-auto">
                Join thousands of students who&apos;ve cracked TEF / TCF with
                MyLanguageGuru. Book your free consultation today.
              </p>
              <motion.button
                onClick={openForm}
                type="button"
                whileHover={{ scale: 1.04 }}
                whileTap={{ scale: 0.96 }}
                className="inline-flex items-center gap-2 bg-white text-gray-950 font-bold px-8 py-4 rounded-xl text-sm sm:text-base hover:bg-gray-100 transition shadow-xl"
              >
                Book Free Consultation
                <ArrowRight className="w-4 h-4" />
              </motion.button>
              <p className="mt-4 text-xs text-gray-600">
                No commitment required · Free 30-minute call
              </p>
            </motion.div>
          </div>
        </section>
      </div>

      <LeadForm open={formOpen} onClose={() => setFormOpen(false)} />
    </>
  );
}