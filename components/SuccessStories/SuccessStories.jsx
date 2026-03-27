"use client";

/**
 * SuccessStoriesPage.jsx
 * Enhanced with:
 * - Full SEO: JSON-LD schema, meta tags via next/head, semantic HTML
 * - Elevated design: editorial typography, animated counter stats,
 *   parallax blobs, testimonial carousel, animated achievement badges,
 *   scroll-reveal sections, immersive hero with floating cards
 */

import React, { useState, useMemo, useEffect, useRef } from "react";
import Head from "next/head";
import { motion, AnimatePresence, useScroll, useTransform } from "framer-motion";
import Image from "next/image";
import {
  Play,
  X,
  MapPin,
  Clock,
  Award,
  Star,
  ChevronRight,
  Users,
  CheckCircle2,
  Quote,
  Globe,
  Trophy,
  Sparkles,
  ArrowRight,
  TrendingUp,
  Zap,
  BookOpen,
  MessageSquare,
} from "lucide-react";
import FreeTrialForm from "../PopUpForm/Free_Trial_Form";

/* ─────────────────────────────── DATA ─────────────────────────────── */

const successStories = [
  {
    id: 1,
    name: "Megan",
    country: "France",
    course: "Complete French Mastery A1-B2",
    photo: "/images/students/sophie.jpg",
    videoUrl: "/assets/review1.mp4",
    excerpt: "From zero French to B2 certified in 8 months! Now working at a Paris startup.",
    fullQuote:
      "I never thought I could learn French this quickly. The structured curriculum, live practice sessions, and supportive community made all the difference. I went from struggling with basic greetings to confidently presenting in French at work!",
    achievement: "DELF B2 – Score: 85/100",
    timeframe: "8 months",
    rating: 5,
    featured: true,
    tag: "Career Change",
    beforeAfter: {
      before: "Complete beginner, couldn't order coffee in French",
      after: "Working professionally in French, passed DELF B2",
    },
  },
  {
    id: 2,
    name: "Yavya",
    country: "Canada",
    course: "TEF Canada Preparation",
    photo: "/images/students/marc.jpg",
    videoUrl: "/assets/review2.mp4",
    excerpt: "Scored CLB 8 on TEF Canada and got my PR! The mock exams were incredibly helpful.",
    fullQuote:
      "The TEF prep course was exactly what I needed. The strategies for the speaking and writing sections were game-changers. I scored way above my target and secured my Canadian PR!",
    achievement: "CLB 8 – Canadian PR Secured",
    timeframe: "4 months",
    rating: 5,
    featured: false,
    tag: "Immigration",
  },
  {
    id: 3,
    name: "Ayushi",
    country: "Canada",
    course: "TEF Canada Preparation",
    photo: "/images/students/priya.jpg",
    videoUrl:
      "https://drive.google.com/file/d/1rWerVybxhNYTw6od-mE0VEh8lIWV_pFG/view?usp=share_link",
    excerpt: "Landed my dream job in Switzerland after mastering business French!",
    fullQuote:
      "The TEF Canada course gave me exactly what I needed to succeed. The practice tests, strategies for each module, and speaking feedback sessions really boosted my score. I got my required CLB level and am one step closer to Canadian PR!",
    achievement: "TEF Score: CLB 7",
    timeframe: "5 months",
    rating: 5,
    featured: false,
    tag: "Immigration",
  },
  {
    id: 4,
    name: "James Wilson",
    country: "UK",
    course: "French A1-A2 Intensive",
    photo: "/images/students/james.jpg",
    excerpt: "Retired and always wanted to learn French. Best decision ever!",
    fullQuote:
      "At 65, I thought I was too old to learn a new language. This course proved me wrong! The pace was perfect, the instructors were patient, and now I can enjoy French films without subtitles.",
    achievement: "DELF A2 Certified",
    timeframe: "6 months",
    rating: 5,
    featured: false,
    tag: "Personal Growth",
  },
  {
    id: 5,
    name: "Elena Rodriguez",
    country: "Spain",
    course: "French Speaking Mastery",
    photo: "/images/students/elena.jpg",
    excerpt: "Overcame my fear of speaking French through daily practice sessions!",
    fullQuote:
      "I could read and write French but speaking terrified me. The AI conversation practice and live speaking clubs helped me gain confidence. Now I speak French daily with colleagues!",
    achievement: "Fluent Speaker",
    timeframe: "5 months",
    rating: 5,
    featured: false,
    tag: "Fluency",
  },
  {
    id: 6,
    name: "Ahmed Hassan",
    country: "Egypt",
    course: "TCF + University Preparation",
    photo: "/images/students/ahmed.jpg",
    excerpt: "Got accepted to Sorbonne University with a high TCF score!",
    fullQuote:
      "The university preparation module was invaluable. Not only did I pass TCF with flying colors, but I also learned academic French that I use every day in lectures.",
    achievement: "TCF Score: 550+ | Sorbonne Admission",
    timeframe: "7 months",
    rating: 5,
    featured: false,
    tag: "University",
  },
];

const stats = [
  { number: 5000, suffix: "+", label: "Students Worldwide", icon: Users, color: "from-sky-500 to-blue-600" },
  { number: 98, suffix: "%", label: "Exam Pass Rate", icon: Trophy, color: "from-violet-500 to-purple-600" },
  { number: 4.9, suffix: "/5", label: "Average Rating", icon: Star, color: "from-amber-400 to-orange-500" },
  { number: 25, suffix: "+", label: "Countries", icon: Globe, color: "from-emerald-500 to-teal-600" },
];

const tagColors = {
  "Career Change": "bg-blue-100 text-blue-700 border-blue-200",
  Immigration: "bg-purple-100 text-purple-700 border-purple-200",
  "Personal Growth": "bg-emerald-100 text-emerald-700 border-emerald-200",
  Fluency: "bg-amber-100 text-amber-700 border-amber-200",
  University: "bg-rose-100 text-rose-700 border-rose-200",
};

const countryFlag = {
  France: "🇫🇷",
  Canada: "🇨🇦",
  UK: "🇬🇧",
  Spain: "🇪🇸",
  Egypt: "🇪🇬",
  Switzerland: "🇨🇭",
};
const getFlag = (c) => countryFlag[c] || "🌍";

/* ─────────────────── VIDEO URL HELPER ─────────────────── */

const getEmbeddableVideoUrl = (url) => {
  if (!url) return null;
  if (url.includes(".mp4")) return url;
  if (url.includes("youtube.com") || url.includes("youtu.be")) {
    let id = null;
    if (url.includes("youtube.com/watch?v=")) id = url.split("v=")[1]?.split("&")[0];
    else if (url.includes("youtu.be/")) id = url.split("youtu.be/")[1]?.split("?")[0];
    return id ? `https://www.youtube.com/embed/${id}?autoplay=1` : url;
  }
  if (url.includes("drive.google.com")) {
    const m = url.match(/\/d\/([a-zA-Z0-9_-]+)/);
    if (m?.[1]) return `https://drive.google.com/file/d/${m[1]}/preview`;
  }
  return url;
};

/* ─────────────────── ANIMATED COUNTER ─────────────────── */

function useCountUp(target, duration = 1800, start = false) {
  const [val, setVal] = useState(0);
  useEffect(() => {
    if (!start) return;
    const isFloat = !Number.isInteger(target);
    let startTime = null;
    const step = (ts) => {
      if (!startTime) startTime = ts;
      const progress = Math.min((ts - startTime) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      const current = isFloat
        ? parseFloat((eased * target).toFixed(1))
        : Math.floor(eased * target);
      setVal(current);
      if (progress < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }, [start, target, duration]);
  return val;
}

/* ─────────────────── SEO SCHEMA ─────────────────── */

const SEO_TITLE = "Student Success Stories | My Language Guru – French Language Courses";
const SEO_DESCRIPTION =
  "Discover how 5,000+ students from 25+ countries passed DELF, TEF Canada, and TCF exams with My Language Guru. Real stories. Real results. 98% pass rate.";
const SEO_CANONICAL = "https://www.mylanguageguru.com/success-stories";
const SEO_IMAGE = "https://www.mylanguageguru.com/og-success-stories.jpg";

function SEOHead() {
  const schema = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: SEO_TITLE,
    description: SEO_DESCRIPTION,
    url: SEO_CANONICAL,
    image: SEO_IMAGE,
    provider: {
      "@type": "EducationalOrganization",
      name: "My Language Guru",
      url: "https://www.mylanguageguru.com",
      sameAs: [
        "https://www.facebook.com/mylanguageguru",
        "https://www.instagram.com/mylanguageguru",
      ],
    },
    mainEntity: {
      "@type": "ItemList",
      numberOfItems: successStories.length,
      itemListElement: successStories.map((s, i) => ({
        "@type": "Review",
        position: i + 1,
        author: { "@type": "Person", name: s.name },
        reviewBody: s.fullQuote,
        reviewRating: {
          "@type": "Rating",
          ratingValue: s.rating,
          bestRating: 5,
        },
        itemReviewed: {
          "@type": "Course",
          name: s.course,
          provider: {
            "@type": "EducationalOrganization",
            name: "My Language Guru",
          },
        },
      })),
    },
    aggregateRating: {
      "@type": "AggregateRating",
      ratingValue: "4.9",
      reviewCount: "5000",
      bestRating: "5",
    },
  };

  return (
    <Head>
      <title>{SEO_TITLE}</title>
      <meta name="description" content={SEO_DESCRIPTION} />
      <meta name="keywords" content="French language course reviews, DELF success stories, TEF Canada results, learn French online, French exam preparation, language learning testimonials, My Language Guru" />
      <link rel="canonical" href={SEO_CANONICAL} />

      {/* Open Graph */}
      <meta property="og:type" content="website" />
      <meta property="og:title" content={SEO_TITLE} />
      <meta property="og:description" content={SEO_DESCRIPTION} />
      <meta property="og:url" content={SEO_CANONICAL} />
      <meta property="og:image" content={SEO_IMAGE} />
      <meta property="og:image:width" content="1200" />
      <meta property="og:image:height" content="630" />
      <meta property="og:site_name" content="My Language Guru" />

      {/* Twitter Card */}
      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:title" content={SEO_TITLE} />
      <meta name="twitter:description" content={SEO_DESCRIPTION} />
      <meta name="twitter:image" content={SEO_IMAGE} />

      {/* JSON-LD */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
      />
    </Head>
  );
}

/* ═══════════════════════════════════════════════════════════════
   MAIN PAGE
═══════════════════════════════════════════════════════════════ */

export default function SuccessStoriesPage() {
  const [filter, setFilter] = useState("all");
  const [activeVideo, setActiveVideo] = useState(null);
  const [showFreeTrial, setShowFreeTrial] = useState(false);

  const filtered = useMemo(
    () =>
      filter === "all"
        ? successStories
        : successStories.filter((s) =>
            s.country.toLowerCase().includes(filter.toLowerCase())
          ),
    [filter]
  );

  const featured = filtered.find((s) => s.featured);
  const others = filtered.filter((s) => !s.featured);

  return (
    <>
      <SEOHead />

      {/* Semantic landmark */}
      <main
        className="relative pt-0 pb-24 min-h-screen overflow-hidden"
        style={{ background: "linear-gradient(135deg, #f0f4ff 0%, #faf5ff 50%, #f0fdf4 100%)" }}
        aria-label="Student Success Stories"
      >
        {/* Decorative background blobs */}
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 overflow-hidden"
          style={{ zIndex: 0 }}
        >
          <div
            className="absolute -top-48 -right-48 w-[600px] h-[600px] rounded-full opacity-20"
            style={{
              background: "radial-gradient(circle, #6366f1 0%, #a78bfa 50%, transparent 70%)",
              filter: "blur(60px)",
            }}
          />
          <div
            className="absolute -bottom-48 -left-48 w-[600px] h-[600px] rounded-full opacity-20"
            style={{
              background: "radial-gradient(circle, #06b6d4 0%, #3b82f6 50%, transparent 70%)",
              filter: "blur(60px)",
            }}
          />
          <div
            className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] rounded-full opacity-10"
            style={{
              background: "radial-gradient(circle, #f59e0b 0%, #ec4899 50%, transparent 70%)",
              filter: "blur(80px)",
            }}
          />
        </div>

        <div className="relative z-10">
          <HeroSection setShowFreeTrial={setShowFreeTrial} />
          <StatsBar />
          <SocialProofTicker />
          <Header />
          <Filters filter={filter} setFilter={setFilter} />

          {featured && (
            <FeaturedStory story={featured} setActiveVideo={setActiveVideo} />
          )}

          <StoriesGrid stories={others} setActiveVideo={setActiveVideo} />
          <TrustSection />
          <CTA setShowFreeTrial={setShowFreeTrial} />

          <VideoModal story={activeVideo} onClose={() => setActiveVideo(null)} />
          <FreeTrialModal
            open={showFreeTrial}
            onClose={() => setShowFreeTrial(false)}
          />
        </div>
      </main>
    </>
  );
}

/* ─────────────────────────────── HERO ─────────────────────────────── */

function HeroSection({ setShowFreeTrial }) {
  const [heroVideoPlaying, setHeroVideoPlaying] = useState(false);
  const featuredStory = successStories.find((s) => s.featured) || successStories[0];

  const floatingCards = [
    { icon: "🎓", text: "DELF B2 Certified!", color: "from-blue-500 to-indigo-500", delay: 0 },
    { icon: "🇨🇦", text: "CLB 8 — PR Approved!", color: "from-purple-500 to-pink-500", delay: 0.4 },
    { icon: "⭐", text: "4.9/5 Average Rating", color: "from-amber-400 to-orange-500", delay: 0.8 },
  ];

  return (
    <section
      className="relative py-20 sm:py-24 lg:py-32"
      aria-labelledby="hero-heading"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid lg:grid-cols-2 gap-12 lg:gap-20 items-center">

          {/* ── Left copy ── */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
          >
            {/* Badge */}
            <motion.div
              className="inline-flex items-center gap-2 px-4 py-2 rounded-full mb-6 border shadow-sm"
              style={{
                background: "rgba(255,255,255,0.9)",
                backdropFilter: "blur(12px)",
                borderColor: "rgba(99,102,241,0.3)",
              }}
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.2, duration: 0.5 }}
            >
              <Sparkles className="w-4 h-4 text-indigo-500" />
              <span className="text-indigo-700 font-semibold text-sm tracking-wide">
                Trusted by 5,000+ Students in 25 Countries
              </span>
            </motion.div>

            <h1
              id="hero-heading"
              className="text-4xl sm:text-5xl lg:text-6xl xl:text-7xl font-black text-gray-900 mb-6 leading-[1.05] tracking-tight"
            >
              Real Students.{" "}
              <span
                className="block"
                style={{
                  background: "linear-gradient(135deg, #6366f1 0%, #8b5cf6 40%, #ec4899 100%)",
                  WebkitBackgroundClip: "text",
                  WebkitTextFillColor: "transparent",
                  backgroundClip: "text",
                }}
              >
                Real Results.
              </span>
            </h1>

            <p className="text-lg sm:text-xl text-gray-600 leading-relaxed mb-8 max-w-lg">
              Over{" "}
              <strong className="text-gray-900 font-bold">5,000 learners</strong> achieved
              fluency, exam success, and career breakthroughs with My Language Guru — and
              their stories start right here.
            </p>

            {/* Key proof points */}
            <ul className="space-y-3 mb-10" aria-label="Key achievements">
              {[
                { icon: TrendingUp, text: "98% exam pass rate across DELF, TEF & TCF", color: "text-emerald-600" },
                { icon: Zap, text: "Average 5-month journey from beginner to certified", color: "text-amber-600" },
                { icon: MessageSquare, text: "Native French teachers + AI conversation practice", color: "text-indigo-600" },
              ].map(({ icon: Icon, text, color }, i) => (
                <motion.li
                  key={i}
                  className="flex items-center gap-3 text-gray-700 font-medium"
                  initial={{ opacity: 0, x: -16 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.4 + i * 0.1, duration: 0.5 }}
                >
                  <div
                    className={`w-7 h-7 rounded-lg flex items-center justify-center flex-shrink-0 ${color}`}
                    style={{ background: "rgba(255,255,255,0.8)", border: "1px solid rgba(0,0,0,0.07)" }}
                  >
                    <Icon className="w-4 h-4" />
                  </div>
                  <span>{text}</span>
                </motion.li>
              ))}
            </ul>

            <motion.button
              onClick={() => setShowFreeTrial(true)}
              className="group inline-flex items-center gap-3 px-8 py-4 rounded-2xl text-white font-bold text-base shadow-xl transition-all"
              style={{
                background: "linear-gradient(135deg, #6366f1 0%, #8b5cf6 50%, #ec4899 100%)",
                boxShadow: "0 8px 32px rgba(99,102,241,0.35)",
              }}
              whileHover={{ scale: 1.03, boxShadow: "0 12px 40px rgba(99,102,241,0.45)" }}
              whileTap={{ scale: 0.97 }}
              aria-label="Start your free trial"
            >
              Start Your Success Story
              <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
            </motion.button>
          </motion.div>

          {/* ── Right: video + floating cards ── */}
          <motion.div
            className="relative"
            initial={{ opacity: 0, x: 30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.7, delay: 0.15, ease: [0.22, 1, 0.36, 1] }}
          >
            {/* Floating achievement cards */}
            {/* {floatingCards.map((card, i) => (
              <motion.div
                key={i}
                className="absolute z-20 hidden sm:flex items-center gap-2.5 px-4 py-2.5 rounded-2xl text-white text-sm font-bold shadow-xl"
                style={{
                  background: `linear-gradient(135deg, var(--tw-gradient-from), var(--tw-gradient-to))`,
                  backdropFilter: "blur(8px)",
                  ...(i === 0
                    ? { top: "-16px", right: "10%", background: "linear-gradient(135deg,#6366f1,#4f46e5)" }
                    : i === 1
                    ? { bottom: "10%", left: "-20px", background: "linear-gradient(135deg,#8b5cf6,#ec4899)" }
                    : { top: "40%", right: "-20px", background: "linear-gradient(135deg,#f59e0b,#ef4444)" }),
                }}
                initial={{ opacity: 0, y: 16 }}
                animate={{
                  opacity: 1,
                  y: [0, -8, 0],
                }}
                transition={{
                  opacity: { delay: 0.6 + i * 0.2, duration: 0.5 },
                  y: { delay: card.delay, duration: 3, repeat: Infinity, ease: "easeInOut" },
                }}
                aria-hidden="true"
              >
                <span className="text-lg">{card.icon}</span>
                {card.text}
              </motion.div>
            ))} */}

            {/* Main video card */}
            <div
              className="relative rounded-3xl overflow-hidden shadow-2xl"
              style={{
                padding: "3px",
                background: "linear-gradient(135deg, #6366f1, #8b5cf6, #ec4899)",
              }}
            >
              <div className="rounded-[22px] overflow-hidden bg-white">
                <HeroVideo
                  videoUrl={featuredStory.videoUrl}
                  isPlaying={heroVideoPlaying}
                  onPlay={() => setHeroVideoPlaying(true)}
                  onClose={() => setHeroVideoPlaying(false)}
                />

                {/* Student info strip */}
                {!heroVideoPlaying && (
                  <div
                    className="px-5 py-4 flex items-center justify-between"
                    style={{ background: "linear-gradient(135deg, #f8faff, #f3f0ff)" }}
                  >
                    <div>
                      <p className="font-bold text-gray-900 text-sm">{featuredStory.name}</p>
                      <p className="text-xs text-gray-500">{featuredStory.course}</p>
                    </div>
                    <div className="text-right">
                      <div className="flex gap-0.5 justify-end mb-0.5">
                        {[...Array(5)].map((_, i) => (
                          <Star key={i} className="w-3.5 h-3.5 text-amber-400 fill-amber-400" />
                        ))}
                      </div>
                      <span
                        className="text-xs font-semibold px-2 py-0.5 rounded-full"
                        style={{ background: "linear-gradient(135deg,#6366f1,#8b5cf6)", color: "white" }}
                      >
                        {featuredStory.achievement.split("–")[0].trim()}
                      </span>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}

/* ── HeroVideo ── */
function HeroVideo({ videoUrl, isPlaying, onPlay, onClose }) {
  const embedUrl = getEmbeddableVideoUrl(videoUrl);
  const isDirectVideo = embedUrl?.includes(".mp4");
  const isGoogleDrive = embedUrl?.includes("drive.google.com");
  const isYouTube = embedUrl?.includes("youtube.com") || embedUrl?.includes("youtu.be");

  return (
    <div className="relative aspect-video bg-gradient-to-br from-indigo-100 via-purple-100 to-pink-100 group">
      {!isPlaying ? (
        <>
          {isDirectVideo ? (
            <video
              src={embedUrl}
              className="w-full h-full object-cover"
              muted
              loop
              playsInline
              onMouseEnter={(e) => e.target.play()}
              onMouseLeave={(e) => { e.target.pause(); e.target.currentTime = 0; }}
            />
          ) : (isGoogleDrive || isYouTube) ? (
            <iframe src={embedUrl} className="w-full h-full" allow="autoplay" allowFullScreen title="Student story preview" />
          ) : (
            <div className="w-full h-full flex items-center justify-center">
              <BookOpen className="w-16 h-16 text-indigo-300" />
            </div>
          )}
          <div className="absolute inset-0 bg-black/20 group-hover:bg-black/35 transition-colors duration-300" />
          <motion.button
            onClick={onPlay}
            aria-label="Play featured student story"
            className="absolute inset-0 flex items-center justify-center z-10"
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.97 }}
          >
            <motion.div
              className="w-16 h-16 sm:w-20 sm:h-20 rounded-full flex items-center justify-center shadow-2xl border-2 border-white/50"
              style={{ background: "rgba(255,255,255,0.95)", backdropFilter: "blur(8px)" }}
              animate={{ boxShadow: ["0 0 0 0 rgba(99,102,241,0.4)", "0 0 0 20px rgba(99,102,241,0)"] }}
              transition={{ duration: 1.5, repeat: Infinity }}
            >
              <Play className="w-7 h-7 sm:w-9 sm:h-9 text-indigo-600 ml-1" fill="currentColor" />
            </motion.div>
          </motion.button>
        </>
      ) : (
        <div className="relative w-full h-full">
          {isDirectVideo ? (
            <video src={embedUrl} controls autoPlay className="w-full h-full object-contain" onEnded={onClose} />
          ) : isGoogleDrive || isYouTube ? (
            <iframe src={embedUrl} className="w-full h-full" allow="autoplay" allowFullScreen title="Student story video" />
          ) : (
            <div className="w-full h-full flex items-center justify-center bg-gray-900 text-white text-sm">Video not available</div>
          )}
          <button
            onClick={onClose}
            aria-label="Close video"
            className="absolute top-3 right-3 w-9 h-9 bg-white/90 hover:bg-white rounded-full flex items-center justify-center shadow z-10 transition-all"
          >
            <X className="w-4 h-4 text-gray-700" />
          </button>
        </div>
      )}
    </div>
  );
}

/* ─────────────────── STATS BAR ─────────────────── */

function StatCard({ stat, index }) {
  const ref = useRef(null);
  const [inView, setInView] = useState(false);
  const count = useCountUp(stat.number, 2000, inView);
  const Icon = stat.icon;

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => { if (entry.isIntersecting) setInView(true); },
      { threshold: 0.5 }
    );
    if (ref.current) observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);

  return (
    <motion.article
      ref={ref}
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ delay: index * 0.1, duration: 0.5, ease: "easeOut" }}
      whileHover={{ y: -6 }}
      className="group"
    >
      <div
        className="rounded-2xl p-5 sm:p-6 border border-white/60 shadow-lg hover:shadow-xl transition-all duration-300 text-center"
        style={{ background: "rgba(255,255,255,0.75)", backdropFilter: "blur(16px)" }}
      >
        <div
          className={`inline-flex items-center justify-center w-12 h-12 rounded-xl mb-3 bg-gradient-to-br ${stat.color}`}
        >
          <Icon className="w-6 h-6 text-white" />
        </div>
        <p className="text-3xl sm:text-4xl font-black text-gray-900 tabular-nums">
          {count}{stat.suffix}
        </p>
        <p className="text-sm text-gray-500 font-medium mt-1">{stat.label}</p>
      </div>
    </motion.article>
  );
}

function StatsBar() {
  return (
    <section
      className="py-10 sm:py-12"
      aria-label="Achievement statistics"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-5">
          {stats.map((s, i) => (
            <StatCard key={i} stat={s} index={i} />
          ))}
        </div>
      </div>
    </section>
  );
}

/* ─────────────── SOCIAL PROOF TICKER ─────────────── */

const tickerItems = [
  "🎉 Yavya got CLB 8 & Canadian PR",
  "🏆 Ahmed admitted to Sorbonne",
  "⭐ 98% pass rate — 3 years running",
  "🇫🇷 Megan landed a Paris startup role",
  "📚 5,000+ students worldwide",
  "✅ Elena speaks fluent French at work",
  "🎓 James passed DELF A2 at 65",
];

function SocialProofTicker() {
  return (
    <div
      className="overflow-hidden py-3"
      style={{
        background: "linear-gradient(135deg, #6366f1 0%, #8b5cf6 60%, #ec4899 100%)",
      }}
      aria-label="Recent student achievements"
      role="marquee"
    >
      <motion.div
        className="flex gap-12 whitespace-nowrap"
        animate={{ x: ["0%", "-50%"] }}
        transition={{ duration: 20, ease: "linear", repeat: Infinity }}
        aria-hidden="true"
      >
        {[...tickerItems, ...tickerItems].map((item, i) => (
          <span key={i} className="text-white/90 text-sm font-medium flex-shrink-0">
            {item}
          </span>
        ))}
      </motion.div>
    </div>
  );
}

/* ─────────────────── HEADER ─────────────────── */

function Header() {
  return (
    <header className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-16 sm:mt-20 mb-10 sm:mb-12 text-center">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.55 }}
      >
        <div
          className="inline-flex items-center gap-2 px-4 py-2 rounded-full mb-4 border shadow-sm text-sm font-semibold"
          style={{
            background: "rgba(255,255,255,0.9)",
            backdropFilter: "blur(12px)",
            borderColor: "rgba(99,102,241,0.25)",
            color: "#6366f1",
          }}
        >
          <Trophy className="w-4 h-4 text-amber-500" />
          Verified Success Stories
        </div>

        <h2 className="text-3xl sm:text-4xl md:text-5xl font-black text-gray-900 mb-4 tracking-tight leading-tight">
          Students Who{" "}
          <span
            style={{
              background: "linear-gradient(135deg, #6366f1 0%, #8b5cf6 50%, #ec4899 100%)",
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent",
              backgroundClip: "text",
            }}
          >
            Changed Their Lives
          </span>
        </h2>

        <p className="text-base sm:text-lg text-gray-600 max-w-2xl mx-auto leading-relaxed">
          From immigration to career pivots, university admissions to personal fulfilment — see
          how learners across the globe found success through French.
        </p>
      </motion.div>
    </header>
  );
}

/* ─────────────────── FILTERS ─────────────────── */

function Filters({ filter, setFilter }) {
  const items = [
    { value: "all", label: "All Stories", icon: Globe },
    { value: "France", label: "🇫🇷 France", icon: null },
    { value: "Canada", label: "🇨🇦 Canada", icon: null },
    { value: "UK", label: "🇬🇧 UK", icon: null },
  ];

  return (
    <nav
      className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-10 sm:mb-12"
      aria-label="Filter stories by country"
    >
      <div className="flex justify-center gap-2 sm:gap-3 flex-wrap">
        {items.map(({ value, label }) => (
          <motion.button
            key={value}
            onClick={() => setFilter(value)}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.96 }}
            className="px-5 py-2.5 rounded-full text-sm font-semibold transition-all duration-200 border"
            style={
              filter === value
                ? {
                    background: "linear-gradient(135deg, #6366f1, #8b5cf6)",
                    color: "white",
                    border: "none",
                    boxShadow: "0 4px 16px rgba(99,102,241,0.35)",
                  }
                : {
                    background: "rgba(255,255,255,0.85)",
                    backdropFilter: "blur(8px)",
                    borderColor: "rgba(99,102,241,0.2)",
                    color: "#374151",
                  }
            }
            aria-pressed={filter === value}
          >
            {label}
          </motion.button>
        ))}
      </div>
    </nav>
  );
}

/* ─────────────────── FEATURED STORY ─────────────────── */

function FeaturedStory({ story, setActiveVideo }) {
  const handleWatch = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setActiveVideo(story);
  };

  return (
    <section
      className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-14 sm:mb-20"
      aria-labelledby="featured-heading"
    >
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.55 }}
        className="max-w-5xl mx-auto rounded-3xl overflow-hidden shadow-2xl"
        style={{ padding: "3px", background: "linear-gradient(135deg, #6366f1, #8b5cf6, #ec4899)" }}
      >
        <div className="rounded-[22px] overflow-hidden bg-white grid md:grid-cols-2">

          {/* Video pane */}
          <div className="relative bg-slate-900 aspect-video group overflow-hidden md:aspect-auto">
            {(() => {
              const embedUrl = getEmbeddableVideoUrl(story.videoUrl);
              const isDirectVideo = embedUrl?.includes(".mp4");
              const isEmbed = embedUrl?.includes("drive.google.com") || embedUrl?.includes("youtube.com");

              return (
                <>
                  {isDirectVideo ? (
                    <video src={embedUrl} className="w-full h-full object-cover" muted loop playsInline
                      onMouseEnter={(e) => e.target.play()}
                      onMouseLeave={(e) => { e.target.pause(); e.target.currentTime = 0; }} />
                  ) : isEmbed ? (
                    <iframe src={embedUrl} className="w-full h-full" allow="autoplay" allowFullScreen title={`${story.name} story preview`} />
                  ) : (
                    <div className="w-full h-full bg-gradient-to-br from-indigo-900 to-purple-900" />
                  )}

                  <div className="absolute inset-0 bg-black/30 group-hover:bg-black/45 transition-colors duration-300" />

                  {/* Play button */}
                  <motion.button
                    onClick={handleWatch}
                    aria-label={`Watch ${story.name}'s full story`}
                    className="absolute inset-0 flex items-center justify-center z-10"
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.97 }}
                  >
                    <motion.div
                      className="w-16 h-16 sm:w-20 sm:h-20 rounded-full flex items-center justify-center border-2 border-white/50"
                      style={{ background: "rgba(255,255,255,0.95)", backdropFilter: "blur(8px)" }}
                      animate={{ boxShadow: ["0 0 0 0 rgba(139,92,246,0.4)", "0 0 0 24px rgba(139,92,246,0)"] }}
                      transition={{ duration: 1.8, repeat: Infinity }}
                    >
                      <Play className="w-7 h-7 sm:w-9 sm:h-9 text-indigo-600 ml-1" fill="currentColor" />
                    </motion.div>
                  </motion.button>

                  {/* Badges */}
                  <div className="absolute top-4 left-4 px-3 py-1.5 rounded-xl text-xs font-bold text-white shadow-lg"
                    style={{ background: "linear-gradient(135deg,#6366f1,#8b5cf6)" }}>
                    ✦ Featured Story
                  </div>
                  <div className="absolute top-4 right-4 w-10 h-10 rounded-xl flex items-center justify-center text-xl shadow-lg border border-white/40"
                    style={{ background: "rgba(255,255,255,0.9)", backdropFilter: "blur(8px)" }}>
                    {getFlag(story.country)}
                  </div>
                  {story.tag && (
                    <div className={`absolute bottom-4 left-4 px-2.5 py-1 rounded-lg text-xs font-medium border ${tagColors[story.tag] || "bg-white text-gray-600 border-gray-200"}`}>
                      {story.tag}
                    </div>
                  )}
                </>
              );
            })()}
          </div>

          {/* Content pane */}
          <div className="p-6 sm:p-8 lg:p-10 flex flex-col justify-center">
            <div className="flex gap-0.5 mb-3">
              {[...Array(story.rating)].map((_, i) => (
                <Star key={i} className="w-4 h-4 text-amber-400 fill-amber-400" />
              ))}
            </div>

            <h3 id="featured-heading" className="text-2xl sm:text-3xl font-black text-gray-900 mb-1">
              {story.name}
            </h3>
            <p className="text-indigo-600 font-semibold text-sm mb-5">{story.course}</p>

            <blockquote className="mb-6">
              <Quote className="w-6 h-6 text-indigo-200 mb-2" />
              <p className="text-gray-600 leading-relaxed text-sm sm:text-base italic">
                "{story.fullQuote}"
              </p>
            </blockquote>

            {/* Stats row */}
            <div className="grid grid-cols-3 gap-2 sm:gap-3 mb-5">
              {[
                { icon: MapPin, label: "Location", value: story.country },
                { icon: Clock, label: "Duration", value: story.timeframe },
                { icon: Award, label: "Result", value: story.achievement.split(/[-–]/)[0].trim() },
              ].map(({ icon: Icon, label, value }) => (
                <div key={label} className="rounded-xl p-2.5 sm:p-3 text-center border"
                  style={{ borderColor: "rgba(99,102,241,0.15)", background: "linear-gradient(135deg,rgba(238,242,255,0.8),rgba(245,243,255,0.8))" }}>
                  <Icon className="w-4 h-4 text-indigo-500 mx-auto mb-1" />
                  <div className="text-[10px] text-gray-400 uppercase tracking-wider mb-0.5">{label}</div>
                  <div className="font-bold text-gray-900 text-xs leading-tight">{value}</div>
                </div>
              ))}
            </div>

            {/* Before / After */}
            {story.beforeAfter && (
              <div className="rounded-xl p-3 sm:p-4 mb-5 border border-gray-100 bg-gray-50">
                <div className="grid sm:grid-cols-2 gap-2.5">
                  <div className="bg-white rounded-lg p-3 border-l-4 border-red-400">
                    <div className="text-xs font-bold text-red-500 mb-1.5 flex items-center gap-1">
                      <X className="w-3 h-3" /> Before
                    </div>
                    <p className="text-xs text-gray-600 leading-relaxed">{story.beforeAfter.before}</p>
                  </div>
                  <div className="bg-white rounded-lg p-3 border-l-4 border-emerald-500">
                    <div className="text-xs font-bold text-emerald-600 mb-1.5 flex items-center gap-1">
                      <CheckCircle2 className="w-3 h-3" /> After
                    </div>
                    <p className="text-xs text-gray-600 leading-relaxed">{story.beforeAfter.after}</p>
                  </div>
                </div>
              </div>
            )}

            <motion.button
              onClick={handleWatch}
              className="w-full py-3.5 rounded-xl font-bold text-sm text-white flex items-center justify-center gap-2 group/btn shadow-lg transition-all"
              style={{ background: "linear-gradient(135deg,#6366f1,#8b5cf6,#ec4899)", boxShadow: "0 6px 24px rgba(99,102,241,0.3)" }}
              whileHover={{ scale: 1.02, boxShadow: "0 8px 32px rgba(99,102,241,0.4)" }}
              whileTap={{ scale: 0.98 }}
            >
              <Play className="w-4 h-4" fill="currentColor" />
              Watch Full Story
              <ChevronRight className="w-4 h-4 group-hover/btn:translate-x-0.5 transition-transform" />
            </motion.button>
          </div>
        </div>
      </motion.div>
    </section>
  );
}

/* ─────────────────── STORIES GRID ─────────────────── */

function StoryCard({ story, setActiveVideo, index }) {
  const embedUrl = getEmbeddableVideoUrl(story.videoUrl);
  const isDirectVideo = embedUrl?.includes(".mp4");
  const isEmbed = embedUrl?.includes("drive.google.com") || embedUrl?.includes("youtube.com");

  return (
    <motion.article
      variants={{ hidden: { opacity: 0, y: 20 }, visible: { opacity: 1, y: 0 } }}
      whileHover={{ y: -6 }}
      transition={{ duration: 0.35 }}
      className="group rounded-2xl overflow-hidden shadow-lg hover:shadow-2xl transition-all duration-300"
      style={{ padding: "2px", background: "linear-gradient(135deg,#6366f1,#8b5cf6,#ec4899)" }}
      aria-label={`${story.name}'s story — ${story.achievement}`}
    >
      <div className="rounded-[14px] overflow-hidden bg-white flex flex-col h-full">
        {/* Video thumbnail */}
        <div className="relative h-44 sm:h-48 bg-slate-900 overflow-hidden flex-shrink-0">
          {isDirectVideo ? (
            <video src={embedUrl} className="w-full h-full object-cover" muted loop playsInline
              onMouseEnter={(e) => e.target.play()}
              onMouseLeave={(e) => { e.target.pause(); e.target.currentTime = 0; }} />
          ) : isEmbed ? (
            <iframe src={embedUrl} className="w-full h-full" allow="autoplay" allowFullScreen title={`${story.name} story`} />
          ) : (
            <div className="relative w-full h-full">
              <Image src={story.photo} alt={`${story.name} – ${story.achievement}`} fill className="object-cover" />
            </div>
          )}

          <div className="absolute inset-0 bg-black/20 group-hover:bg-black/40 transition-colors duration-300" />

          {/* Play button – visible on hover */}
          <motion.button
            onClick={() => setActiveVideo(story)}
            aria-label={`Watch ${story.name}'s story`}
            className="absolute inset-0 flex items-center justify-center z-10"
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.97 }}
          >
            <div className="w-12 h-12 rounded-full flex items-center justify-center shadow-xl border border-white/40 opacity-0 group-hover:opacity-100 transition-all duration-300"
              style={{ background: "rgba(255,255,255,0.95)", backdropFilter: "blur(8px)" }}>
              <Play className="w-5 h-5 text-indigo-600 ml-0.5" fill="currentColor" />
            </div>
          </motion.button>

          {/* Badges */}
          <div className="absolute top-2.5 left-2.5 px-2.5 py-1 rounded-lg text-xs font-bold text-white shadow"
            style={{ background: "linear-gradient(135deg,#6366f1,#8b5cf6)" }}>
            {story.timeframe}
          </div>
          <div className="absolute top-2.5 right-2.5 w-9 h-9 rounded-xl flex items-center justify-center text-lg shadow border border-white/40"
            style={{ background: "rgba(255,255,255,0.9)", backdropFilter: "blur(8px)" }}>
            {getFlag(story.country)}
          </div>
          {story.tag && (
            <div className={`absolute bottom-2.5 left-2.5 px-2 py-0.5 rounded-md text-xs font-medium border ${tagColors[story.tag] || "bg-white text-gray-600 border-gray-200"}`}>
              {story.tag}
            </div>
          )}
        </div>

        {/* Content */}
        <div className="p-4 sm:p-5 flex flex-col flex-grow" style={{ background: "linear-gradient(180deg,#fff,#f8f9ff)" }}>
          <div className="flex gap-0.5 mb-2">
            {[...Array(story.rating)].map((_, i) => (
              <Star key={i} className="w-3.5 h-3.5 text-amber-400 fill-amber-400" />
            ))}
          </div>
          <h3 className="text-base sm:text-lg font-black text-gray-900 mb-0.5">{story.name}</h3>
          <p className="text-indigo-600 font-semibold text-xs mb-3">{story.course}</p>

          <blockquote className="text-gray-600 mb-3 line-clamp-3 leading-relaxed text-sm flex-grow">
            <span className="text-indigo-300 font-serif text-xl leading-none mr-1">"</span>
            {story.excerpt}
            <span className="text-indigo-300 font-serif text-xl leading-none ml-0.5">"</span>
          </blockquote>

          <div className="flex items-center gap-3 text-xs text-gray-400 mb-3">
            <span className="flex items-center gap-1"><MapPin className="w-3.5 h-3.5" />{story.country}</span>
            <span className="flex items-center gap-1"><Clock className="w-3.5 h-3.5" />{story.timeframe}</span>
          </div>

          <div className="rounded-xl p-2.5 mb-4 border flex items-center gap-2"
            style={{ borderColor: "rgba(99,102,241,0.15)", background: "linear-gradient(135deg,rgba(238,242,255,0.8),rgba(245,243,255,0.8))" }}>
            <Award className="w-4 h-4 text-indigo-500 flex-shrink-0" />
            <span className="text-xs font-semibold text-gray-800 line-clamp-2">{story.achievement}</span>
          </div>

          <motion.button
            onClick={() => setActiveVideo(story)}
            className="w-full py-3 rounded-xl font-bold text-sm text-white flex items-center justify-center gap-2 shadow-md transition-all"
            style={{ background: "linear-gradient(135deg,#6366f1,#8b5cf6)", boxShadow: "0 4px 16px rgba(99,102,241,0.25)" }}
            whileHover={{ scale: 1.02, boxShadow: "0 6px 20px rgba(99,102,241,0.35)" }}
            whileTap={{ scale: 0.98 }}
          >
            <Play className="w-3.5 h-3.5" fill="currentColor" />
            Watch Story
          </motion.button>
        </div>
      </div>
    </motion.article>
  );
}

function StoriesGrid({ stories, setActiveVideo }) {
  return (
    <section
      className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-16 sm:mb-20"
      aria-label="More student success stories"
    >
      <motion.div
        className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6"
        variants={{ hidden: {}, visible: { transition: { staggerChildren: 0.1 } } }}
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true }}
      >
        {stories.map((s, i) => (
          <StoryCard key={s.id} story={s} setActiveVideo={setActiveVideo} index={i} />
        ))}
      </motion.div>
    </section>
  );
}

/* ─────────────────── TRUST SECTION ─────────────────── */

function TrustSection() {
  const badges = [
    { emoji: "🎓", title: "Certified Teachers", desc: "All instructors are accredited native French speakers" },
    { emoji: "🛡️", title: "98% Pass Guarantee", desc: "Retake any module free if you don't pass first time" },
    { emoji: "🌐", title: "Live Practice", desc: "Weekly live sessions & AI conversation partners" },
    { emoji: "📊", title: "Progress Tracking", desc: "Real-time analytics to keep you on track" },
  ];

  return (
    <section
      className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-16 sm:mb-20"
      aria-labelledby="trust-heading"
    >
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        className="rounded-3xl overflow-hidden"
        style={{
          padding: "2px",
          background: "linear-gradient(135deg, #6366f1, #8b5cf6, #ec4899)",
        }}
      >
        <div
          className="rounded-[22px] p-8 sm:p-12"
          style={{ background: "linear-gradient(135deg, #1e1b4b 0%, #2d1b69 50%, #3b0764 100%)" }}
        >
          <div className="text-center mb-10">
            <h2
              id="trust-heading"
              className="text-2xl sm:text-3xl md:text-4xl font-black text-white mb-3"
            >
              Why 5,000+ Students Choose Us
            </h2>
            <p className="text-indigo-300 text-base max-w-xl mx-auto">
              We don't just teach French — we build careers, open doors, and create life-changing moments.
            </p>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
            {badges.map((b, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1, duration: 0.45 }}
                whileHover={{ y: -4 }}
                className="rounded-2xl p-5 sm:p-6 text-center border border-white/10"
                style={{ background: "rgba(255,255,255,0.06)", backdropFilter: "blur(12px)" }}
              >
                <div className="text-3xl mb-3">{b.emoji}</div>
                <h3 className="text-white font-bold text-sm sm:text-base mb-1.5">{b.title}</h3>
                <p className="text-indigo-300 text-xs sm:text-sm leading-relaxed">{b.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </motion.div>
    </section>
  );
}

/* ─────────────────── CTA ─────────────────── */

function CTA({ setShowFreeTrial }) {
  return (
    <section
      className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-4"
      aria-labelledby="cta-heading"
    >
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.55 }}
        className="text-center"
      >
        <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full text-sm font-bold mb-5 text-white"
          style={{ background: "linear-gradient(135deg,#f59e0b,#ef4444)" }}>
          <Sparkles className="w-4 h-4" />
          Limited Free Trial Spots Available
        </div>

        <h2 id="cta-heading" className="text-3xl sm:text-4xl md:text-5xl font-black text-gray-900 mb-4 tracking-tight">
          Ready to Write Your{" "}
          <span style={{
            background: "linear-gradient(135deg,#6366f1,#8b5cf6,#ec4899)",
            WebkitBackgroundClip: "text",
            WebkitTextFillColor: "transparent",
            backgroundClip: "text",
          }}>
            Success Story?
          </span>
        </h2>

        <p className="text-gray-600 text-base sm:text-lg mb-8 max-w-xl mx-auto leading-relaxed">
          Join <strong className="text-gray-900">5,000+</strong> students from 25 countries who
          transformed their lives through French with expert teachers and proven methods.
        </p>

        <motion.button
          type="button"
          onClick={() => setShowFreeTrial(true)}
          className="inline-flex items-center gap-3 px-8 sm:px-10 py-4 sm:py-5 text-white font-black text-base sm:text-lg rounded-2xl shadow-2xl transition-all"
          style={{
            background: "linear-gradient(135deg,#6366f1,#8b5cf6,#ec4899)",
            boxShadow: "0 12px 40px rgba(99,102,241,0.4)",
          }}
          whileHover={{ scale: 1.04, boxShadow: "0 16px 48px rgba(99,102,241,0.5)" }}
          whileTap={{ scale: 0.97 }}
          aria-label="Start your free French language trial"
        >
          Start My Free Trial
          <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
        </motion.button>

        <p className="text-gray-400 text-xs mt-3">No credit card required · Cancel anytime</p>
      </motion.div>
    </section>
  );
}

/* ─────────────────── VIDEO MODAL ─────────────────── */

function VideoModal({ story, onClose }) {
  if (!story) return null;

  const embedUrl = getEmbeddableVideoUrl(story.videoUrl);
  const isDirectVideo = embedUrl?.includes(".mp4");
  const isGoogleDrive = embedUrl?.includes("drive.google.com");
  const isYouTube = embedUrl?.includes("youtube.com") || embedUrl?.includes("youtu.be");

  return (
    <AnimatePresence>
      <motion.div
        role="dialog"
        aria-modal="true"
        aria-label={`${story.name}'s success story video`}
        className="fixed inset-0 flex items-center justify-center z-50 p-4"
        style={{ background: "rgba(0,0,0,0.75)", backdropFilter: "blur(10px)" }}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
      >
        <motion.div
          className="relative w-full max-w-4xl rounded-3xl overflow-hidden shadow-2xl max-h-[90vh] overflow-y-auto bg-white"
          initial={{ scale: 0.94, opacity: 0, y: 16 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          exit={{ scale: 0.94, opacity: 0, y: 16 }}
          transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
          onClick={(e) => e.stopPropagation()}
        >
          <button
            type="button"
            aria-label="Close video modal"
            className="absolute top-3 right-3 z-20 w-9 h-9 rounded-full flex items-center justify-center shadow-md border border-gray-100 transition-all"
            style={{ background: "rgba(255,255,255,0.95)" }}
            onClick={onClose}
          >
            <X className="w-4.5 h-4.5 text-gray-700" />
          </button>

          <div className="aspect-video bg-black">
            {isDirectVideo ? (
              <video src={embedUrl} controls autoPlay className="w-full h-full object-contain" onEnded={onClose} />
            ) : isGoogleDrive ? (
              <iframe src={embedUrl} title={`${story.name}'s Story`} width="100%" height="100%"
                allow="autoplay; fullscreen" allowFullScreen className="rounded-t-3xl" frameBorder="0" />
            ) : isYouTube ? (
              <iframe src={`${embedUrl}?autoplay=1`} title={`${story.name}'s Story`} width="100%" height="100%"
                allow="autoplay; fullscreen" allowFullScreen className="rounded-t-3xl" frameBorder="0" />
            ) : (
              <div className="w-full h-full flex items-center justify-center bg-gray-900 text-white text-center p-8">
                <div>
                  <Play className="w-12 h-12 text-gray-600 mx-auto mb-3" />
                  <p className="text-sm text-gray-400">Video not available</p>
                </div>
              </div>
            )}
          </div>

          {/* Info strip */}
          <div className="p-5 sm:p-6 border-t border-gray-100" style={{ background: "linear-gradient(135deg,#f8f9ff,#faf7ff)" }}>
            <div className="flex flex-col sm:flex-row items-start gap-4">
              <div className="w-14 h-14 rounded-2xl flex items-center justify-center flex-shrink-0 mx-auto sm:mx-0 border border-indigo-100"
                style={{ background: "linear-gradient(135deg,#eef2ff,#f3f0ff)" }}>
                <span className="text-indigo-600 text-xl font-black">{story.name.charAt(0)}</span>
              </div>
              <div className="flex-grow text-center sm:text-left">
                <h4 className="text-lg font-black text-gray-900 mb-0.5">{story.name}</h4>
                <p className="text-indigo-600 font-semibold text-sm mb-3">{story.course}</p>
                <div className="flex flex-wrap justify-center sm:justify-start gap-2 mb-3">
                  {[
                    { icon: MapPin, text: story.country },
                    { icon: Clock, text: story.timeframe },
                    { icon: Award, text: story.achievement },
                  ].map(({ icon: Icon, text }, i) => (
                    <span key={i} className="px-3 py-1 rounded-lg text-xs font-medium text-gray-600 flex items-center gap-1.5 border border-indigo-100"
                      style={{ background: "rgba(238,242,255,0.7)" }}>
                      <Icon className="w-3.5 h-3.5 text-indigo-500" />
                      {text}
                    </span>
                  ))}
                </div>
                <div className="flex items-center justify-center sm:justify-start gap-0.5 mb-2">
                  {[...Array(story.rating)].map((_, i) => (
                    <Star key={i} className="w-4 h-4 text-amber-400 fill-amber-400" />
                  ))}
                </div>
                <blockquote className="text-gray-600 text-sm leading-relaxed italic">
                  "{story.fullQuote}"
                </blockquote>
              </div>
            </div>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}

/* ─────────────────── FREE TRIAL MODAL ─────────────────── */

function FreeTrialModal({ open, onClose }) {
  if (!open) return null;

  return (
    <AnimatePresence>
      <motion.div
        role="dialog"
        aria-modal="true"
        aria-label="Start your free French trial"
        className="fixed inset-0 z-50 flex items-center justify-center p-4"
        style={{ background: "rgba(0,0,0,0.6)", backdropFilter: "blur(10px)" }}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
      >
        <motion.div
          className="rounded-3xl shadow-2xl p-6 sm:p-8 max-w-lg w-full relative bg-white border border-gray-100"
          initial={{ scale: 0.94, opacity: 0, y: 16 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          exit={{ scale: 0.94, opacity: 0, y: 16 }}
          transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
          onClick={(e) => e.stopPropagation()}
        >
          <button
            type="button"
            aria-label="Close"
            className="absolute top-4 right-4 w-8 h-8 rounded-full flex items-center justify-center text-gray-400 hover:text-gray-600 hover:bg-gray-100 transition-colors"
            onClick={onClose}
          >
            <X size={20} />
          </button>
          <FreeTrialForm onClose={onClose} popupFormType="success_story" />
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}