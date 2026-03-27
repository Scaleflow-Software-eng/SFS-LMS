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
        className="inline-block px-4 py-2 rounded-full bg-white text-yellow-700 font-bold shadow-lg border-2 border-yellow-200"
        style={{ fontFamily: "'Fredoka', sans-serif" }}
      >
        {word}
      </span>
      <span
        className="mt-2 text-xs text-gray-600 bg-yellow-50 px-2 py-1 rounded shadow border border-yellow-100 whitespace-nowrap"
        style={{ fontFamily: "'Fredoka', sans-serif" }}
      >
        {emoji} {translation}
      </span>
    </div>
  );
}

// ─── Skill Stack ──────────────────────────────────────────────────────────────

function SkillStack() {
  const skills = [
    { code: "Lesen",    color: "from-yellow-400 to-yellow-600"  },
    { code: "Hören",   color: "from-amber-400 to-amber-600"    },
    { code: "Schreib", color: "from-yellow-500 to-amber-700"   },
    { code: "Mündl.",  color: "from-amber-500 to-yellow-700"   },
  ];
  return (
    <div className="flex flex-col items-center space-y-3 select-none pointer-events-none">
      {skills.map((s, i) => (
        <div
          key={s.code}
          className={`w-24 h-12 bg-gradient-to-br ${s.color} rounded-xl border-4 border-white shadow-xl flex items-center justify-center font-black text-sm text-white animate-float-stack`}
          style={{ animationDelay: `${i * 0.3}s`, fontFamily: "'Schoolbell', cursive" }}
        >
          {s.code}
        </div>
      ))}
      <span
        className="mt-3 text-xs bg-white/80 px-3 py-1 rounded-full shadow text-yellow-700 font-semibold border border-yellow-200"
        style={{ fontFamily: "'Fredoka', sans-serif" }}
      >
        All 4 Skills 🎓
      </span>
    </div>
  );
}

// ─── Main ─────────────────────────────────────────────────────────────────────

export default function TestDaFLandingPage() {
  const [isConsultationOpen, setIsConsultationOpen] = useState(false);

  const [heroRef,  heroAnim]  = useReplayOnScroll();
  const [statsRef, statsAnim] = useReplayOnScroll();
  const [featRef,  featAnim]  = useReplayOnScroll();
  const [currRef,  currAnim]  = useReplayOnScroll();
  const [ctaRef,   ctaAnim]   = useReplayOnScroll();

  const vocabBubbles = [
    { word: "Lesen",    translation: "Reading",   emoji: "📖" },
    { word: "Hören",    translation: "Listening", emoji: "🎧" },
    { word: "Schreiben",translation: "Writing",   emoji: "✍️" },
    { word: "Sprechen", translation: "Speaking",  emoji: "🗣️" },
    { word: "Bestehen", translation: "Pass!",     emoji: "🏆" },
  ];

  const features = [
    {
      icon: Video,
      color: "from-yellow-400 to-yellow-600",
      title: "Live Strategy Classes",
      description:
        "Section-wise strategy sessions for reading, listening, writing, and speaking tasks.",
    },
    {
      icon: FileText,
      color: "from-amber-400 to-amber-600",
      title: "Mock Tests & Analysis",
      description:
        "Timed full-length mock tests with detailed analysis and level feedback.",
    },
    {
      icon: MessageCircle,
      color: "from-yellow-500 to-amber-600",
      title: "Speaking Practice",
      description:
        "Role-plays, exam-style speaking tasks, and feedback to boost fluency and accuracy.",
    },
    {
      icon: BookOpen,
      color: "from-amber-400 to-yellow-600",
      title: "Writing Feedback",
      description:
        "Essay and report writing practice with examiner-style feedback and corrections.",
    },
    {
      icon: Headphones,
      color: "from-yellow-400 to-amber-500",
      title: "Listening Training",
      description:
        "Academic listening drills to mirror real TestDaF audio tasks and difficulty.",
    },
    {
      icon: Award,
      color: "from-amber-500 to-yellow-700",
      title: "Exam Readiness Checks",
      description:
        "Regular check-ins to decide the right exam date and ensure you are fully ready.",
    },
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
        ::selection { background: rgba(234,179,8,0.2); }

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
        ::-webkit-scrollbar-track { background: #fefce8; }
        ::-webkit-scrollbar-thumb { background: #fde047; border-radius: 3px; }
      `}</style>

      {/* Floating background icons */}
      {([
        { Icon: Globe,    cls: "absolute left-8 top-24 animate-float-bg",      size: 80, color: "text-yellow-200" },
        { Icon: BookOpen, cls: "absolute right-10 top-44 animate-float-bg",    size: 70, color: "text-amber-200"  },
        { Icon: Sparkles, cls: "absolute left-[40%] top-8 animate-pulse-slow", size: 60, color: "text-yellow-300" },
        { Icon: Trophy,   cls: "absolute right-[15%] top-96 animate-float-bg", size: 55, color: "text-amber-200"  },
      ] as const).map(({ Icon, cls, size, color }, i) => (
        <span key={i} className={`pointer-events-none ${cls}`} aria-hidden="true">
          <Icon className={color} style={{ width: size, height: size, opacity: 0.45 }} />
        </span>
      ))}

      {/* ══════════════════════════════════════════════════════════ HERO */}
      <section
        ref={heroRef}
        className="relative w-full flex items-center bg-gradient-to-br from-yellow-500 via-yellow-600 to-amber-700 overflow-hidden select-none"
        style={{ minHeight: "100vh" }}
      >
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_50%,rgba(255,255,255,0.12),transparent_50%)] pointer-events-none" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_75%_80%,rgba(255,255,255,0.06),transparent_50%)] pointer-events-none" />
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
                  className="inline-flex items-center gap-2 bg-white/15 backdrop-blur-sm px-5 py-2.5 rounded-full border border-white/25 mb-8 shadow-lg"
                >
                  <span className="text-xl animate-bounce">🎓</span>
                  <span className="text-white font-semibold text-sm" style={{ fontFamily: "'Fredoka', sans-serif" }}>
                    TestDaF Preparation · <span className="italic opacity-80">Live Intensive Program</span>
                  </span>
                </motion.div>

                {/* H1 */}
                <motion.h1
                  variants={fadeup}
                  custom={1}
                  className="font-extrabold text-white leading-tight mb-6 drop-shadow-lg"
                  style={{ fontFamily: "'Schoolbell', cursive", fontSize: "clamp(2.8rem, 6vw, 4.8rem)" }}
                >
                  <span className="animate-gradient-x bg-gradient-to-r from-white via-yellow-100 to-white bg-clip-text text-transparent inline-block">
                    Pass TestDaF with Confidence
                  </span>
                  <br />
                  <span className="animate-gradient-x bg-gradient-to-r from-white via-amber-100 to-yellow-200 bg-clip-text text-transparent inline-block">
                    Level 4 &amp; University Admission!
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
                  className="text-xl text-yellow-100 max-w-xl mb-10 leading-relaxed"
                  style={{ fontFamily: "'Fredoka', sans-serif" }}
                >
                  Intensive TestDaF-focused live program designed for students targeting{" "}
                  <span className="font-bold text-white underline underline-offset-4 decoration-wavy decoration-white/60">
                    German universities
                  </span>
                  , with exam patterns, strategies, and full mock simulations.{" "}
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
                    onClick={() => setIsConsultationOpen(true)}
                    className="inline-flex items-center gap-2 bg-white hover:bg-yellow-50 text-yellow-700 text-lg font-bold px-8 py-4 rounded-xl shadow-xl transition"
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
                    View Program
                  </a>
                </motion.div>

                {/* Trust pills */}
                <motion.div variants={fadeup} custom={4} className="flex flex-wrap gap-3">
                  {[
                    { icon: CheckCircle, text: "Level 4 success focus",       bg: "bg-yellow-600/30" },
                    { icon: Shield,      text: "University-ready preparation", bg: "bg-amber-600/30"  },
                    { icon: Zap,         text: "Mock exams & feedback",        bg: "bg-yellow-500/30" },
                    { icon: Clock,       text: "3–4 Month Intensive",          bg: "bg-amber-500/30"  },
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

            {/* Right: stat card + skill stack */}
            <div className="hidden xl:flex flex-col items-center gap-6 flex-shrink-0">
              {/* Stat card */}
              <div className="w-72 bg-white/15 backdrop-blur-sm border border-white/20 rounded-2xl p-6">
                <div className="grid grid-cols-2 gap-3 mb-4">
                  {[
                    { number: "1,500+", label: "TestDaF Learners",    icon: Users    },
                    { number: "4.8/5",  label: "Average Rating",      icon: Star     },
                    { number: "87%",    label: "Level 4 Success Rate", icon: Target   },
                    { number: "25+",    label: "Full Mock Tests",      icon: FileText },
                  ].map((stat, i) => (
                    <div key={i} className="bg-white/15 p-3 rounded-xl text-center">
                      <div className="text-xl font-black text-white" style={{ fontFamily: "'Schoolbell', cursive" }}>
                        {stat.number}
                      </div>
                      <div className="text-yellow-100 text-[10px] mt-0.5" style={{ fontFamily: "'Fredoka', sans-serif" }}>
                        {stat.label}
                      </div>
                    </div>
                  ))}
                </div>
                {[
                  { icon: Award,         text: "TestDaF Certified Trainers"   },
                  { icon: MessageCircle, text: "Speaking & Oral Practice"     },
                  { icon: BookOpen,      text: "University-Focused Materials" },
                ].map((b, i) => (
                  <div key={i} className="flex items-center gap-3 bg-white/10 px-3 py-2.5 rounded-lg mb-2 last:mb-0">
                    <b.icon className="w-4 h-4 text-yellow-200 flex-shrink-0" />
                    <span className="text-white/80 text-xs font-semibold" style={{ fontFamily: "'Fredoka', sans-serif" }}>
                      {b.text}
                    </span>
                  </div>
                ))}
              </div>
              {/* Skill stack */}
              <SkillStack />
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
      <section ref={statsRef} className="bg-gradient-to-r from-yellow-500 to-amber-600 py-16 px-4 sm:px-6 lg:px-8">
        <div className="max-w-6xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
          {[
            { number: "1,500+", label: "TestDaF Students" },
            { number: "87%",    label: "Level 4 Success"  },
            { number: "25+",    label: "Mock Exams"       },
            { number: "4",      label: "Skills Covered"   },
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
              <div className="text-yellow-100 font-medium text-sm" style={{ fontFamily: "'Fredoka', sans-serif" }}>
                {stat.label}
              </div>
            </motion.div>
          ))}
        </div>
      </section>

      {/* ══════════════════════════════════════════════════ FEATURES */}
      <section ref={featRef} id="curriculum" className="py-20 px-4 sm:px-6 lg:px-8 bg-gradient-to-b from-white to-gray-50">
        <div className="max-w-6xl mx-auto">

          <motion.div className="text-center mb-14" initial="hidden" animate={featAnim} variants={fadeup} custom={0}>
            <div className="flex items-center justify-center gap-3 mb-3">
              <div className="h-px w-8 bg-yellow-300" />
              <span className="text-yellow-600 text-xs font-bold tracking-[0.25em] uppercase" style={{ fontFamily: "'Fredoka', sans-serif" }}>
                What You Get
              </span>
              <div className="h-px w-8 bg-yellow-300" />
            </div>
            <h2
              className="text-4xl md:text-5xl font-extrabold mb-4 text-gray-900"
              style={{ fontFamily: "'Schoolbell', cursive" }}
            >
              Complete TestDaF Live Preparation
            </h2>
            <div className="w-24 h-1 bg-yellow-500 mx-auto rounded-full" />
            <p className="text-gray-500 text-lg max-w-2xl mx-auto mt-4" style={{ fontFamily: "'Fredoka', sans-serif" }}>
              Structured training for all four TestDaF sections with real exam-style tasks.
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
                className="group bg-white p-8 rounded-2xl shadow-xl hover:shadow-2xl border-2 border-white hover:border-yellow-200 relative overflow-visible transition-all duration-300 cursor-default"
              >
                {/* Number badge */}
                <div className="absolute -top-4 left-6">
                  <span
                    className="px-3 py-1 text-xs font-bold rounded-full shadow bg-yellow-100 text-yellow-700"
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
                    <div
                      className="font-bold text-gray-900 text-base mb-1.5"
                      style={{ fontFamily: "'Fredoka', sans-serif" }}
                    >
                      {feature.title}
                    </div>
                    <div
                      className="text-gray-500 text-sm leading-relaxed"
                      style={{ fontFamily: "'Quicksand', sans-serif" }}
                    >
                      {feature.description}
                    </div>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ═══════════════════════════════════════ 4 SKILLS — gradient bg section */}
      <section
        ref={currRef}
        className="py-20 px-4 sm:px-6 lg:px-8 bg-gradient-to-br from-yellow-500 via-yellow-600 to-amber-700 relative overflow-hidden"
      >
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_70%_30%,rgba(255,255,255,0.07),transparent_55%)] pointer-events-none" />

        <div className="max-w-6xl mx-auto relative z-10">
          <motion.div className="text-center mb-12" initial="hidden" animate={currAnim} variants={fadeup} custom={0}>
            <div className="flex items-center justify-center gap-3 mb-3">
              <div className="h-px w-8 bg-yellow-300/50" />
              <span className="text-yellow-200 text-xs font-bold tracking-[0.25em] uppercase" style={{ fontFamily: "'Fredoka', sans-serif" }}>
                Exam Sections
              </span>
              <div className="h-px w-8 bg-yellow-300/50" />
            </div>
            <h2
              className="text-4xl md:text-5xl font-extrabold text-white drop-shadow-lg mb-4"
              style={{ fontFamily: "'Schoolbell', cursive" }}
            >
              All 4 TestDaF Skills Covered
            </h2>
            <div className="w-24 h-1 bg-white/30 mx-auto rounded-full" />
            <p className="text-yellow-100 text-lg max-w-lg mx-auto mt-4" style={{ fontFamily: "'Fredoka', sans-serif" }}>
              Targeted practice for every section — Reading, Listening, Writing &amp; Speaking.
            </p>
          </motion.div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {[
              {
                code: "Lesen",
                label: "Reading",
                duration: "TDN 3–5",
                color: "from-yellow-400 to-yellow-600",
                bullets: ["Academic text comprehension", "Multiple task formats", "Speed reading techniques"],
              },
              {
                code: "Hören",
                label: "Listening",
                duration: "TDN 3–5",
                color: "from-amber-400 to-amber-600",
                bullets: ["Lecture & dialogue formats", "Note-taking strategies", "Audio drills & practice"],
              },
              {
                code: "Schreiben",
                label: "Writing",
                duration: "TDN 3–5",
                color: "from-yellow-500 to-amber-700",
                bullets: ["Essay & report writing", "Examiner-style corrections", "Academic language use"],
              },
              {
                code: "Mündlich",
                label: "Speaking",
                duration: "TDN 3–5",
                color: "from-amber-500 to-yellow-700",
                bullets: ["Oral exam simulation", "Pronunciation & fluency", "Argument building tasks"],
              },
            ].map((skill, i) => (
              <motion.div
                key={i}
                custom={i}
                variants={fadeup}
                initial="hidden"
                animate={currAnim}
                whileHover={{ y: -8, scale: 1.02 }}
                className="bg-white/10 backdrop-blur-sm border border-white/20 rounded-2xl overflow-hidden hover:bg-white/20 transition-all duration-300 cursor-default"
              >
                <div className={`bg-gradient-to-br ${skill.color} px-5 py-5 text-center`}>
                  <div
                    className="text-2xl font-black text-white drop-shadow"
                    style={{ fontFamily: "'Schoolbell', cursive" }}
                  >
                    {skill.code}
                  </div>
                  <div className="text-white/80 text-xs font-semibold mt-0.5" style={{ fontFamily: "'Fredoka', sans-serif" }}>
                    {skill.label}
                  </div>
                </div>
                <div className="p-5">
                  <div
                    className="inline-block px-3 py-1 bg-white/20 text-white rounded-full text-xs font-semibold mb-4"
                    style={{ fontFamily: "'Fredoka', sans-serif" }}
                  >
                    {skill.duration}
                  </div>
                  <ul className="space-y-2">
                    {skill.bullets.map((item, idx) => (
                      <li key={idx} className="flex items-start gap-2 text-xs text-yellow-100">
                        <CheckCircle className="w-3.5 h-3.5 text-yellow-300 flex-shrink-0 mt-0.5" />
                        <span style={{ fontFamily: "'Quicksand', sans-serif" }}>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </motion.div>
            ))}
          </div>

          <motion.div
            initial="hidden"
            animate={currAnim}
            variants={fadeup}
            custom={5}
            className="text-center mt-10"
          >
            <span
              className="inline-flex items-center gap-3 px-7 py-3 rounded-full text-white font-bold text-base bg-white/10 border border-white/30"
              style={{ fontFamily: "'Fredoka', sans-serif" }}
            >
              ✦ Exam-focused strategy. Real practice. Proven results.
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
      <section ref={ctaRef} className="py-24 px-4 sm:px-6 lg:px-8 bg-gradient-to-b from-yellow-50 to-white">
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
            🎓
          </div>

          <h2
            className="text-4xl md:text-5xl font-extrabold mb-5 text-gray-900"
            style={{ fontFamily: "'Schoolbell', cursive" }}
          >
            Ready to Prepare<br />for TestDaF?
          </h2>

          <div className="w-24 h-1 bg-yellow-500 mx-auto rounded-full mb-6" />

          <p
            className="text-xl text-gray-500 mb-10 max-w-lg mx-auto"
            style={{ fontFamily: "'Fredoka', sans-serif" }}
          >
            Talk to our counselors and plan your TestDaF journey the right way.
          </p>

          <motion.button
            type="button"
            whileHover={{ scale: 1.07, rotate: "-1deg" }}
            whileTap={{ scale: 0.96 }}
            onClick={() => setIsConsultationOpen(true)}
            className="group inline-flex items-center justify-center gap-3 bg-gradient-to-r from-yellow-500 to-amber-600 hover:from-yellow-600 hover:to-amber-700 text-white text-xl font-bold px-12 py-5 rounded-full shadow-2xl hover:shadow-xl transition-all"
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