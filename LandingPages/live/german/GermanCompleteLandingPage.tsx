import {
  CheckCircle,
  ArrowRight,
  Clock,
  Award,
  Video,
  Users,
  Star,
  Shield,
  BookOpen,
  Headphones,
  MessageCircle,
  Zap,
  Play,
  Trophy,
  FileText,
  Target,
  Globe,
  Sparkles,
} from "lucide-react";
import { useState, useRef, useEffect, useCallback } from "react";
import { motion, useAnimation, type Variants } from "framer-motion";
import Book_Free_Consultation_Form from "@/components/PopUpForm/Book_Free_Consultation_Form";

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
        className="inline-block px-4 py-2 rounded-full bg-white text-emerald-700 font-bold shadow-lg border-2 border-emerald-200"
        style={{ fontFamily: "'Fredoka', sans-serif" }}
      >
        {word}
      </span>
      <span
        className="mt-2 text-xs text-gray-600 bg-emerald-50 px-2 py-1 rounded shadow border border-emerald-100 whitespace-nowrap"
        style={{ fontFamily: "'Fredoka', sans-serif" }}
      >
        {emoji} {translation}
      </span>
    </div>
  );
}

// ─── Level Stack ─────────────────────────────────────────────────────────────

// ─── Main ─────────────────────────────────────────────────────────────────────

export default function GermanCompleteLandingPage() {
  const [isConsultationOpen, setIsConsultationOpen] = useState(false);

  const [heroRef,     heroAnim]     = useReplayOnScroll();
  const [statsRef,    statsAnim]    = useReplayOnScroll();
  const [featRef,     featAnim]     = useReplayOnScroll();
  const [currRef,     currAnim]     = useReplayOnScroll();
  const [ctaRef,      ctaAnim]      = useReplayOnScroll();

  const vocabBubbles = [
    { word: "Lernen",    translation: "To learn",    emoji: "📚" },
    { word: "Sprechen",  translation: "To speak",    emoji: "🗣️" },
    { word: "Erfolg",    translation: "Success",     emoji: "🏆" },
    { word: "Zusammen",  translation: "Together",    emoji: "👥" },
    { word: "Sicher",    translation: "Confident",   emoji: "💪" },
  ];

  const features = [
    {
      icon: Video,
      color: "from-emerald-400 to-emerald-600",
      title: "Live Interactive Classes",
      description:
        "Regular live sessions with expert German trainers from A1 to C1, focusing on speaking from Day 1.",
    },
    {
      icon: FileText,
      color: "from-teal-400 to-teal-600",
      title: "Assessments & Mock Tests",
      description:
        "Level-wise mock tests, quizzes, and assignments to track your progress at every stage.",
    },
    {
      icon: MessageCircle,
      color: "from-emerald-500 to-teal-600",
      title: "Speaking Clubs & Practice",
      description:
        "Weekly speaking clubs, role-plays, and conversation practice to build real confidence.",
    },
    {
      icon: BookOpen,
      color: "from-teal-500 to-emerald-700",
      title: "Grammar & Vocabulary",
      description:
        "Structured grammar and vocabulary building, mapped to CEFR levels from A1 to C1.",
    },
    {
      icon: Headphones,
      color: "from-emerald-400 to-teal-500",
      title: "Listening & Pronunciation",
      description:
        "Native audio, listening drills, and pronunciation correction in every level.",
    },
    {
      icon: Award,
      color: "from-teal-600 to-emerald-700",
      title: "Exam & Goal Alignment",
      description:
        "Optional tracks aligned with Goethe/TestDaF and study/work in Germany requirements.",
    },
  ];

  const curriculum = [
    { level: "A1", title: "Beginner",           duration: "2 Months",   color: "from-emerald-400 to-emerald-600" },
    { level: "A2", title: "Elementary",         duration: "2 Months",   color: "from-teal-400 to-teal-600"      },
    { level: "B1", title: "Intermediate",       duration: "3 Months",   color: "from-emerald-500 to-teal-600"   },
    { level: "B2", title: "Upper Intermediate", duration: "3–4 Months", color: "from-teal-500 to-emerald-700"   },
    { level: "C1", title: "Advanced",           duration: "4–6 Months", color: "from-emerald-600 to-teal-800"   },
  ];

  return (
    <div
      className="bg-white text-gray-900 w-full overflow-x-hidden"
      style={{ fontFamily: "'Quicksand', 'Fredoka', Arial, sans-serif" }}
    >

      {/* ── Global Styles ── */}
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Schoolbell&family=Quicksand:wght@500;600;700&family=Fredoka:wght@400;500;600&display=swap');
        *, *::before, *::after { box-sizing: border-box; }
        ::selection { background: rgba(16,185,129,0.18); }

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
        ::-webkit-scrollbar-track { background: #ecfdf5; }
        ::-webkit-scrollbar-thumb { background: #6ee7b7; border-radius: 3px; }
      `}</style>

      {/* Floating background icons */}
      {([
        { Icon: Globe,    cls: "absolute left-8 top-24 animate-float-bg",      size: 80, color: "text-emerald-200" },
        { Icon: BookOpen, cls: "absolute right-10 top-44 animate-float-bg",    size: 70, color: "text-teal-200"    },
        { Icon: Sparkles, cls: "absolute left-[40%] top-8 animate-pulse-slow", size: 60, color: "text-yellow-300"  },
        { Icon: Trophy,   cls: "absolute right-[15%] top-96 animate-float-bg", size: 55, color: "text-emerald-200" },
      ] as const).map(({ Icon, cls, size, color }, i) => (
        <span key={i} className={`pointer-events-none ${cls}`} aria-hidden="true">
          <Icon className={color} style={{ width: size, height: size, opacity: 0.45 }} />
        </span>
      ))}

      {/* ══════════════════════════════════════════════════════════ HERO */}
      <section
        ref={heroRef}
        className="relative w-full flex items-center bg-gradient-to-br from-emerald-600 via-emerald-700 to-teal-800 overflow-hidden select-none"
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
                {/* H1 */}
                <motion.h1
                  variants={fadeup}
                  custom={1}
                  className="font-extrabold text-white leading-tight mb-6 drop-shadow-lg"
                  style={{ fontFamily: "'Schoolbell', cursive", fontSize: "clamp(2.8rem, 6vw, 4.8rem)" }}
                >
                  <span className="animate-gradient-x bg-gradient-to-r from-white via-emerald-200 to-white bg-clip-text text-transparent inline-block">
                    Become Fluent in German,
                  </span>
                  <br />
                  <span className="animate-gradient-x bg-gradient-to-r from-yellow-300 via-emerald-100 to-teal-200 bg-clip-text text-transparent inline-block">
                    A1 to C1 — One Guided Track!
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
                  className="text-xl text-emerald-100 max-w-xl mb-10 leading-relaxed"
                  style={{ fontFamily: "'Fredoka', sans-serif" }}
                >
                  Learn German step-by-step with structured live classes, expert native trainers, and a clear
                  roadmap for{" "}
                  <span className="font-bold text-white underline underline-offset-4 decoration-wavy decoration-yellow-300">
                    study, work, or migration
                  </span>
                  . <span className="animate-pulse inline-block">🎉</span>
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
                    onClick={() => setIsConsultationOpen(true)}
                    className="inline-flex items-center gap-2 bg-white hover:bg-emerald-50 text-emerald-700 text-lg font-bold px-8 py-4 rounded-xl shadow-xl transition"
                    style={{ fontFamily: "'Quicksand', sans-serif" }}
                  >
                    Book Free Consultation
                    <ArrowRight className="w-5 h-5 animate-bounce-x" />
                  </motion.button>

                  <a
                    href="#curriculum"
                    className="inline-flex items-center gap-2 text-white/80 hover:text-white font-semibold text-base transition"
                    style={{ fontFamily: "'Fredoka', sans-serif" }}
                  >
                    <Play className="w-5 h-5" />
                    View Full Curriculum
                  </a>
                </motion.div>

                {/* Trust pills */}
                <motion.div variants={fadeup} custom={4} className="flex flex-wrap gap-3">
                  {[
                    { icon: CheckCircle, text: "Beginner-friendly roadmap", bg: "bg-emerald-500/20" },
                    { icon: Shield,      text: "Trusted by global learners", bg: "bg-teal-500/20"    },
                    { icon: Zap,         text: "Flexible timings & batches", bg: "bg-yellow-500/20"  },
                    { icon: Clock,       text: "6–18 Month Plans",           bg: "bg-emerald-600/20" },
                  ].map((p, i) => (
                    <div
                      key={i}
                      className={`${p.bg} backdrop-blur-sm border border-white/20 px-4 py-2.5 rounded-full flex items-center gap-2`}
                    >
                      <p.icon className="w-4 h-4 text-white flex-shrink-0" />
                      <span className="text-white/90 text-xs font-semibold" style={{ fontFamily: "'Fredoka', sans-serif" }}>
                        {p.text}
                      </span>
                    </div>
                  ))}
                </motion.div>
              </motion.div>
            </div>

            {/* Right: stat card + level stack */}
            <div className="hidden xl:flex flex-col items-center gap-6 flex-shrink-0">
              {/* Stat card */}
              <div
                className="w-72 bg-white/10 backdrop-blur-sm border border-white/20 rounded-2xl p-6"
              >
                <div className="grid grid-cols-2 gap-3 mb-4">
                  {[
                    { number: "3,500+", label: "German Learners",    icon: Users   },
                    { number: "4.9/5",  label: "Average Rating",     icon: Star    },
                    { number: "85%",    label: "Reach B2 in 12–15m", icon: Target  },
                    { number: "60+",    label: "Mock Tests",          icon: FileText},
                  ].map((stat, i) => (
                    <div key={i} className="bg-white/15 p-3 rounded-xl text-center">
                      <div className="text-xl font-black text-white" style={{ fontFamily: "'Schoolbell', cursive" }}>
                        {stat.number}
                      </div>
                      <div className="text-emerald-100 text-[10px] mt-0.5" style={{ fontFamily: "'Fredoka', sans-serif" }}>
                        {stat.label}
                      </div>
                    </div>
                  ))}
                </div>
                {[
                  { icon: Award,         text: "Native & Certified Trainers"      },
                  { icon: MessageCircle, text: "Speaking Practice Every Class"    },
                  { icon: BookOpen,      text: "Structured A1–C1 Study Plan"      },
                ].map((b, i) => (
                  <div key={i} className="flex items-center gap-3 bg-white/10 px-3 py-2.5 rounded-lg mb-2 last:mb-0">
                    <b.icon className="w-4 h-4 text-emerald-200 flex-shrink-0" />
                    <span className="text-white/80 text-xs font-semibold" style={{ fontFamily: "'Fredoka', sans-serif" }}>
                      {b.text}
                    </span>
                  </div>
                ))}
              </div>
            </div>

          </div>
        </div>

        {/* Wave divider */}
        <div className="absolute bottom-0 left-0 right-0">
          <svg viewBox="0 0 1440 80" fill="none" className="w-full h-auto">
            <path
              d="M0 80L60 70C120 60 240 40 360 33C480 26 600 33 720 36C840 40 960 40 1080 43C1200 47 1320 53 1380 56L1440 60V80H0Z"
              fill="white"
            />
          </svg>
        </div>
      </section>

      {/* ════════════════════════════════════════════════ STATS BANNER */}
      <section ref={statsRef} className="bg-gradient-to-r from-emerald-600 to-teal-600 py-16 px-4 sm:px-6 lg:px-8">
        <div className="max-w-6xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
          {[
            { number: "A1–C1", label: "Complete Track"         },
            { number: "6–18",  label: "Months Guided Learning" },
            { number: "60+",   label: "Live Modules"           },
            { number: "24/7",  label: "Practice Resources"     },
          ].map((stat, i) => (
            <motion.div
              key={i}
              custom={i}
              variants={fadeup}
              initial="hidden"
              animate={statsAnim}
            >
              <div
                className="text-4xl md:text-5xl font-black text-white mb-2"
                style={{ fontFamily: "'Schoolbell', cursive" }}
              >
                {stat.number}
              </div>
              <div className="text-emerald-100 font-medium text-sm" style={{ fontFamily: "'Fredoka', sans-serif" }}>
                {stat.label}
              </div>
            </motion.div>
          ))}
        </div>
      </section>

      {/* ══════════════════════════════════════════════════ FEATURES */}
      <section ref={featRef} className="py-20 px-4 sm:px-6 lg:px-8 bg-gradient-to-b from-white to-gray-50">
        <div className="max-w-6xl mx-auto">

          <motion.div className="text-center mb-14" initial="hidden" animate={featAnim} variants={fadeup} custom={0}>
            <div className="flex items-center justify-center gap-3 mb-3">
              <div className="h-px w-8 bg-emerald-300" />
              <span className="text-emerald-600 text-xs font-bold tracking-[0.25em] uppercase" style={{ fontFamily: "'Fredoka', sans-serif" }}>
                What You Get
              </span>
              <div className="h-px w-8 bg-emerald-300" />
            </div>
            <h2 className="text-4xl md:text-5xl font-extrabold mb-4 text-gray-900" style={{ fontFamily: "'Schoolbell', cursive" }}>
              The German Complete Program
            </h2>
            <div className="w-24 h-1 bg-emerald-500 mx-auto rounded-full" />
            <p className="text-gray-500 text-lg max-w-2xl mx-auto mt-4" style={{ fontFamily: "'Fredoka', sans-serif" }}>
              A single, guided journey from complete beginner to confident advanced speaker.
            </p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map((feature, i) => (
              <motion.div
                key={i}
                custom={i}
                variants={fadeup}
                initial="hidden"
                animate={featAnim}
                whileHover={{ scale: 1.03, rotate: i % 2 === 0 ? -1 : 1 }}
                className="group bg-white p-8 rounded-2xl shadow-xl hover:shadow-2xl border-2 border-white hover:border-emerald-200 relative overflow-visible transition-all duration-300 cursor-default"
              >
                {/* Number badge */}
                <div className="absolute -top-4 left-6">
                  <span
                    className="px-3 py-1 text-xs font-bold rounded-full shadow bg-emerald-100 text-emerald-700"
                    style={{ fontFamily: "'Fredoka', sans-serif" }}
                  >
                    {String(i + 1).padStart(2, "0")}
                  </span>
                </div>
                <div className="flex items-start gap-4 mt-2">
                  <div
                    className={`flex-shrink-0 w-12 h-12 bg-gradient-to-br ${feature.color} rounded-xl flex items-center justify-center shadow-md group-hover:scale-110 group-hover:rotate-6 transition-all`}
                  >
                    <feature.icon className="w-6 h-6 text-white" />
                  </div>
                  <div>
                    <div className="font-bold text-gray-900 text-base mb-1.5" style={{ fontFamily: "'Fredoka', sans-serif" }}>
                      {feature.title}
                    </div>
                    <div className="text-gray-500 text-sm leading-relaxed" style={{ fontFamily: "'Quicksand', sans-serif" }}>
                      {feature.description}
                    </div>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ════════════════════════════════════════ CURRICULUM — blue gradient bg */}
      <section
        id="curriculum"
        ref={currRef}
        className="py-20 px-4 sm:px-6 lg:px-8 bg-gradient-to-br from-emerald-600 to-teal-700 relative overflow-hidden"
      >
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_70%_30%,rgba(255,255,255,0.06),transparent_55%)] pointer-events-none" />

        <div className="max-w-6xl mx-auto relative z-10">
          <motion.div className="text-center mb-12" initial="hidden" animate={currAnim} variants={fadeup} custom={0}>
            <div className="flex items-center justify-center gap-3 mb-3">
              <div className="h-px w-8 bg-emerald-300/50" />
              <span className="text-emerald-200 text-xs font-bold tracking-[0.25em] uppercase" style={{ fontFamily: "'Fredoka', sans-serif" }}>
                A1 to C1 Pathway
              </span>
              <div className="h-px w-8 bg-emerald-300/50" />
            </div>
            <h2
              className="text-4xl md:text-5xl font-extrabold text-white drop-shadow-lg mb-4"
              style={{ fontFamily: "'Schoolbell', cursive" }}
            >
              Your German Journey: Level by Level
            </h2>
            <div className="w-24 h-1 bg-white/30 mx-auto rounded-full" />
            <p className="text-emerald-100 text-lg max-w-lg mx-auto mt-4" style={{ fontFamily: "'Fredoka', sans-serif" }}>
              Progress through clear stages with guided support from our academic team.
            </p>
          </motion.div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-5">
            {curriculum.map((module, i) => (
              <motion.div
                key={i}
                custom={i}
                variants={fadeup}
                initial="hidden"
                animate={currAnim}
                whileHover={{ y: -8, scale: 1.02 }}
                className="bg-white/10 backdrop-blur-sm border border-white/20 rounded-2xl overflow-hidden hover:bg-white/20 transition-all duration-300 cursor-default"
              >
                {/* Level header */}
                <div className={`bg-gradient-to-br ${module.color} px-5 py-5 text-center`}>
                  <div
                    className="text-4xl font-black text-white drop-shadow"
                    style={{ fontFamily: "'Schoolbell', cursive" }}
                  >
                    {module.level}
                  </div>
                  <div className="text-white/80 text-xs font-semibold mt-0.5" style={{ fontFamily: "'Fredoka', sans-serif" }}>
                    German
                  </div>
                </div>

                <div className="p-5">
                  <div
                    className="font-bold text-white text-base mb-1"
                    style={{ fontFamily: "'Fredoka', sans-serif" }}
                  >
                    {module.title}
                  </div>
                  <div
                    className="inline-block px-3 py-1 bg-white/20 text-white rounded-full text-xs font-semibold mb-4"
                    style={{ fontFamily: "'Fredoka', sans-serif" }}
                  >
                    {module.duration}
                  </div>
                  <ul className="space-y-2">
                    {["CEFR-aligned syllabus", "Live practice & homework", "Progress review with mentor"].map(
                      (item, idx) => (
                        <li key={idx} className="flex items-start gap-2 text-xs text-emerald-100">
                          <CheckCircle className="w-3.5 h-3.5 text-emerald-300 flex-shrink-0 mt-0.5" />
                          <span style={{ fontFamily: "'Quicksand', sans-serif" }}>{item}</span>
                        </li>
                      )
                    )}
                  </ul>
                </div>
              </motion.div>
            ))}
          </div>

          <motion.div
            initial="hidden"
            animate={currAnim}
            variants={fadeup}
            custom={6}
            className="text-center mt-10"
          >
            <span
              className="inline-flex items-center gap-3 px-7 py-3 rounded-full text-yellow-300 font-bold text-base bg-white/10 border border-yellow-300/30"
              style={{ fontFamily: "'Fredoka', sans-serif" }}
            >
              ✦ Structured learning. Expert support. Real results.
            </span>
          </motion.div>
        </div>

        {/* Wave bottom */}
        <div className="absolute bottom-0 left-0 right-0">
          <svg viewBox="0 0 1440 60" fill="none" className="w-full h-auto">
            <path d="M0 60L720 20L1440 60V60H0Z" fill="white" />
          </svg>
        </div>
      </section>

      {/* ════════════════════════════════════════════════ FINAL CTA */}
      <section ref={ctaRef} className="py-24 px-4 sm:px-6 lg:px-8 bg-gradient-to-b from-emerald-50 to-white">
        <motion.div
          className="max-w-4xl mx-auto text-center"
          initial="hidden"
          animate={ctaAnim}
          variants={fadeup}
          custom={0}
        >
          <div
            className="text-7xl mb-6 inline-block"
            style={{ animation: "floatstack 3s ease-in-out infinite alternate" }}
          >
            🇩🇪
          </div>

          <h2
            className="text-4xl md:text-5xl font-extrabold mb-5 text-gray-900"
            style={{ fontFamily: "'Schoolbell', cursive" }}
          >
            Ready to Start Your<br />German Journey?
          </h2>

          <div className="w-24 h-1 bg-emerald-500 mx-auto rounded-full mb-6" />

          <p
            className="text-xl text-gray-500 mb-10 max-w-lg mx-auto"
            style={{ fontFamily: "'Fredoka', sans-serif" }}
          >
            Talk to our counselors and build the perfect A1–C1 plan for your goals.
          </p>

          <motion.button
            type="button"
            whileHover={{ scale: 1.07, rotate: "-1deg" }}
            whileTap={{ scale: 0.96 }}
            onClick={() => setIsConsultationOpen(true)}
            className="group inline-flex items-center justify-center gap-3 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white text-xl font-bold px-12 py-5 rounded-full shadow-2xl hover:shadow-xl transition-all"
            style={{ fontFamily: "'Quicksand', sans-serif" }}
          >
            👉 Talk to Course Expert
            <ArrowRight className="w-6 h-6 group-hover:translate-x-1 transition-transform animate-wiggle" />
          </motion.button>

          <p className="mt-5 text-gray-400 text-sm" style={{ fontFamily: "'Fredoka', sans-serif" }}>
            Free consultation · No commitment required · Flexible batches
          </p>
        </motion.div>
      </section>

      <Book_Free_Consultation_Form
        isOpen={isConsultationOpen}
        onClose={() => setIsConsultationOpen(false)}
      />
    </div>
  );
}