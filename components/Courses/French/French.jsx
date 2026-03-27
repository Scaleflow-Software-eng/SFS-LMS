"use client";
import React, { useState, useEffect, useRef } from "react";
import {
  X,
  ChevronLeft,
  ChevronRight,
  Play,
  Check,
  BookOpen,
  Video,
  Headphones,
  MessageCircle,
  Award,
  Users,
  Zap,
  Globe,
  Star,
  Clock,
  Target,
  TrendingUp,
  FileText,
  Calendar
} from "lucide-react";

// VIDEOS (unchanged sample set can remain)
const frenchVideos = [
  {
    id: 1,
    title: "French A1 Complete Course Preview",
    thumbnail: "/assets/lesson.png",
    url: "https://www.youtube.com/embed/ScMzIvxBSi4",
    duration: "12:45"
  },
  {
    id: 2,
    title: "French Pronunciation Masterclass",
    thumbnail: "/assets/expertlearningimg.jpg",
    url: "https://www.youtube.com/embed/ScMzIvxBSi4",
    duration: "15:30"
  },
  {
    id: 3,
    title: "Real French Conversations",
    thumbnail: "/assets/selflearningimg.jpg",
    url: "https://www.youtube.com/embed/ScMzIvxBSi4",
    duration: "10:20"
  }
];

// TESTIMONIALS (kept to add trust, we'll use them in one section)
const testimonials = [
  {
    id: 1,
    name: "Priya Sharma",
    feedback:
      "I started as a beginner, now I hold full conversations with native speakers. The lessons and live classes made all the difference.",
    avatar: "/assets/profilepic.jpeg",
    result: "DELF A2 → B2 in 10 months",
    location: "Delhi"
  },
  {
    id: 2,
    name: "Rahul Verma",
    feedback:
      "Speaking French from day one was a gamechanger. The progression to C1 felt natural, and the platform kept me on track.",
    avatar: "/assets/malefaculty.png",
    result: "DELF B2 Passed",
    location: "Mumbai"
  },
  {
    id: 3,
    name: "Anjali Patel",
    feedback:
      "No other course explains grammar so simply. Ideal for Indian students—great community, recordings, and practical speaking.",
    avatar: "/assets/femalefaculty.png",
    result: "Working in Paris",
    location: "Pune"
  }
];

// Key Benefits
const keyBenefits = [
  {
    icon: Star,
    text: "Clear A1–C1 progression"
  },
  {
    icon: MessageCircle,
    text: "Focus on real-life speaking & listening"
  },
  {
    icon: BookOpen,
    text: "Simple grammar explained practically"
  },
  {
    icon: Award,
    text: "Ideal for DELF/DALF, work, travel, & life"
  }
];

// Grammar Curriculum data
const grammarCurriculum = [
  {
    level: "A1 – Beginner Grammar",
    color: "text-green-600",
    details: [
      "Alphabet & pronunciation rules",
      "Gender of nouns (masculine / feminine)",
      "Definite & indefinite articles (le, la, un, une)",
      "Subject pronouns (je, tu, il, elle…)",
      "Present tense: être, avoir, regular -ER verbs",
      "Basic negation (ne…pas)",
      "Simple questions (intonation, est-ce que)",
      "Adjectives: agreement & position",
      "Prepositions of place (à, dans, sur)",
      "Numbers, dates, and time expressions"
    ]
  },
  {
    level: "A2 – Elementary Grammar",
    color: "text-green-600",
    details: [
      "Passé composé (regular & common irregular verbs)",
      "Near future (aller + infinitive)",
      "Imperfect tense (introduction)",
      "Direct & indirect object pronouns",
      "Reflexive verbs",
      "Comparatives & superlatives",
      "Adverbs of frequency",
      "Possessive & demonstrative adjectives",
      "Question words (qui, que, où, pourquoi…)",
      "Connectors (et, mais, parce que)"
    ]
  },
  {
    level: "B1 – Intermediate Grammar",
    color: "text-blue-700",
    details: [
      "Imperfect vs passé composé",
      "Future tense (futur simple)",
      "Conditional tense (requests & hypotheses)",
      "Relative pronouns (qui, que, dont, où)",
      "Object pronouns order",
      "Passive voice (introduction)",
      "Cause, consequence & purpose",
      "Reported speech (basic)",
      "Past participle agreement",
      "Complex negation (ne…jamais, ne…plus)"
    ]
  },
  {
    level: "B2 – Upper Intermediate Grammar",
    color: "text-blue-700",
    details: [
      "Subjunctive (common structures)",
      "Advanced conditional",
      "Passive voice (advanced use)",
      "Complex sentence structures",
      "Advanced connectors",
      "Doubt, necessity & emotion",
      "Indirect speech (advanced)",
      "Gerund & present participle",
      "Stylistic variation and flow"
    ]
  },
  {
    level: "C1 – Advanced Grammar",
    color: "text-red-600",
    details: [
      "Advanced subjunctive & stylistics",
      "Complex hypotheticals",
      "Advanced relative clauses",
      "Nominalization & formal use",
      "Verb moods & tense nuances",
      "Register adaptation (formal/informal)",
      "Sentence restructuring & emphasis",
      "Precision in agreement/syntax",
      "Advanced discourse markers",
      "Stylistic refinement"
    ]
  }
];

// LEVEL STRUCTURE
const levelStructure = [
  {
    level: "A1 – Beginner",
    items: [
      "Learn pronunciation and sentence structure",
      "Introduce yourself and hold basic conversations",
      "Build your foundational vocabulary",
      "Speak from your very first lesson"
    ]
  },
  {
    level: "A2 – Elementary",
    items: [
      "Talk about routines and personal experiences",
      "Improve listening and sentence flow",
      "Expand vocabulary for daily life",
      "Gain confidence in real conversations"
    ]
  },
  {
    level: "B1 – Intermediate",
    items: [
      "Express opinions and explain ideas clearly",
      "Understand long conversations and texts",
      "Speak fluently and naturally",
      "Strengthen grammar and comprehension"
    ]
  },
  {
    level: "B2 – Upper Intermediate",
    items: [
      "Communicate confidently with natives",
      "Express complex ideas and arguments",
      "Understand natural spoken French",
      "Prepare for academic & professional use"
    ]
  }
];

// LMS Features
const lmsFeatures = [
  "Access all lessons in one platform—no confusion",
  "Track your progress level by level",
  "Learn anytime, anywhere, flexibly",
  "Review lessons and exercises anytime",
  "Stay consistent with structured learning paths"
];

// WHO IS THIS FOR
const whoFor = [
  "Complete beginners",
  "People restarting French",
  "DELF A1–C1 exam aspirants",
  "Professionals, expats, jobseekers",
  "Anyone wanting practical French—not just theory"
];

// OUTCOMES
const outcomes = [
  "Speak confidently in everyday situations",
  "Understand spoken French at a natural pace",
  "Read and write at an independent level",
  "Use French for real-life needs, work, or travel"
];

// LIVE COURSE COMPARISON TABLE
const liveCoursesTable = [
  {
    feature: "CEFR-aligned curriculum",
    us: "✔ Structured A1–C1 progression",
    them: "❌ Often unstructured"
  },
  {
    feature: "Small group classes",
    us: "✔ Personalized attention",
    them: "❌ Large groups"
  },
  {
    feature: "Speaking-first methodology",
    us: "✔ Active participation",
    them: "⚠ Limited speaking"
  },
  {
    feature: "Certified & trained instructors",
    us: "✔ DELF/CEFR-focused",
    them: "⚠ Inconsistent quality"
  },
  {
    feature: "Integrated LMS",
    us: "✔ Full live+LMS support",
    them: "❌ Live only"
  },
  {
    feature: "Grammar explained clearly",
    us: "✔ Practical & contextual",
    them: "❌ Overly theoretical"
  },
  {
    feature: "Exam preparation (DELF)",
    us: "✔ Included in lessons",
    them: "⚠ Optional or extra"
  },
  {
    feature: "Class recordings",
    us: "✔ Always available",
    them: "❌ Often not provided"
  },
  {
    feature: "Progress tracking",
    us: "✔ Level-wise",
    them: "❌ Rarely tracked"
  },
  {
    feature: "Fixed learning path",
    us: "✔ Clear start & end",
    them: "❌ Open-ended"
  },
  {
    feature: "Value for money",
    us: "✔ Long-term results",
    them: "❌ Pay per session"
  }
];

// FAQ – MIXED AND SAMPLED
const faqs = [
  {
    question: "Do I need prior French knowledge?",
    answer:
      "No. The A1 module starts from zero—no experience required! You’ll learn pronunciation, basic vocabulary, and common situations from scratch."
  },
  {
    question: "Does this course feature live classes?",
    answer:
      "Yes, you learn through expert-led live classes (small groups), plus you get our full online learning platform (LMS) for self-paced study, practice, and revision."
  },
  {
    question: "Is this course suitable for DELF/DALF/CEFR exams?",
    answer:
      "Absolutely. The curriculum follows CEFR levels A1–C1, and builds all skills needed for DELF/DALF. You get dedicated exam modules and trainer support."
  },
  {
    question: "How is the platform different from others?",
    answer:
      "We combine speaking-focused live classes with a structured, all-in-one LMS—no switching platforms, everything in one place, including class recordings and progress tracking."
  },
  {
    question: "Who teaches the live sessions?",
    answer:
      "All live sessions are run by certified French tutors with experience teaching Indian students. All instructors are trained for CEFR- and DELF-based teaching."
  },
  {
    question: "What if I miss a class?",
    answer:
      "No worries! Every class is recorded and added to your LMS profile so you can review or catch up anytime."
  },
  {
    question: "Who is this program for?",
    answer:
      "Beginners, restarters, students, professionals... anyone wanting to learn French communicatively, not just from books."
  },
  {
    question: "How are grammar explanations handled?",
    answer:
      "All grammar is taught step-by-step with clear, real-world examples, not just rules. You’ll practice as you speak, not just memorize."
  }
];

// ---- Popup Form Handler ----
const usePopupForm = () => {
  const [open, setOpen] = useState(false);
  return {
    open,
    show: () => setOpen(true),
    hide: () => setOpen(false),
    setOpen
  };
};

// Main Component
const French = () => {
  const [activeVideo, setActiveVideo] = useState(null);
  const [faqOpenIndex, setFaqOpenIndex] = useState(null);
  const [carouselIndex, setCarouselIndex] = useState(0);
  const popupForm = usePopupForm();
  const carouselRef = useRef();

  useEffect(() => {
    const interval = setInterval(() => {
      setCarouselIndex((prev) => (prev + 1) % testimonials.length);
    }, 5000);
    return () => clearInterval(interval);
  }, []);

  const handlePrev = () =>
    setCarouselIndex((prev) => (prev - 1 + testimonials.length) % testimonials.length);
  const handleNext = () =>
    setCarouselIndex((prev) => (prev + 1) % testimonials.length);

  // --- POPUP FORM (minimal)
  const popupFormElement = popupForm.open && (
    <div
      className="fixed inset-0 flex items-center justify-center bg-black/70 z-50"
      onClick={popupForm.hide}
    >
      <div
        className="bg-white p-8 rounded-xl shadow-xl max-w-sm w-full relative"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          onClick={popupForm.hide}
          className="absolute right-3 top-3 text-gray-400 hover:text-gray-600"
        >
          <X size={22} />
        </button>
        <h3 className="text-xl font-bold mb-4 text-blue-700">
          Start Learning French
        </h3>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            popupForm.hide();
            alert("Thank you! We'll get in touch soon.");
          }}
          className="space-y-5"
        >
          <input
            type="text"
            required
            placeholder="Your name"
            className="w-full px-4 py-3 border border-gray-300 rounded-md focus:outline-blue-400"
          />
          <input
            type="email"
            required
            placeholder="Your email"
            className="w-full px-4 py-3 border border-gray-300 rounded-md focus:outline-blue-400"
          />
          <button
            type="submit"
            className="w-full py-3 px-5 bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-bold rounded-md hover:scale-105 transition"
          >
            Start Learning French
          </button>
        </form>
        <div className="mt-5 text-sm text-gray-500 text-center">
          • Real communication • Dedicated Speaking since Day 1
        </div>
      </div>
    </div>
  );

  return (
    <main className="bg-gray-50 relative">
      {/* HERO SECTION */}
      <section className="relative w-full bg-gradient-to-br from-blue-700 via-indigo-700 to-purple-800 text-white overflow-hidden py-0">
        <div className="absolute inset-0 opacity-15 pointer-events-none z-0">
          <div className="absolute top-24 left-14 w-72 h-72 bg-white rounded-full blur-3xl"></div>
          <div className="absolute bottom-20 right-14 w-80 h-80 bg-pink-400 rounded-full blur-3xl"></div>
        </div>
        <div className="relative z-10 flex flex-col-reverse md:flex-row items-center max-w-6xl mx-auto px-6 pt-16 pb-10 md:pt-28 md:pb-24">
          {/* Left - Main Hero Content */}
          <div className="w-full md:w-2/3 text-center md:text-left flex flex-col items-center md:items-start">
            <div className="flex items-center justify-center md:justify-start text-xl md:text-2xl gap-2 mb-4">
              <span className="text-3xl md:text-4xl">🇫🇷</span>
              <span className="font-bold tracking-wider">
                French A1–C1 <span className="font-normal text-indigo-200">| Crack DELF / DALF</span>
              </span>
            </div>
            <h1 className="text-4xl lg:text-5xl font-extrabold mb-4 leading-tight">
              French A1–C1: <span className="text-yellow-300">Build Real Fluency</span>
            </h1>
            <h2 className="text-2xl md:text-3xl text-indigo-200 font-bold mb-4">
              Live Classes + LMS Platform for Indian Learners
            </h2>
            <p className="text-lg md:text-2xl mb-7 text-blue-100 max-w-xl">
              Start from zero. Progress to confident French with a proven method, expert teachers, and everything in one powerful platform.
            </p>
            <ul className="flex flex-wrap gap-3 mb-8 justify-center md:justify-start">
              <li className="flex items-center gap-2 bg-blue-900/40 rounded-full px-5 py-2 font-semibold text-white">
                <Users className="w-5 h-5" /> 5,000+ Indian students
              </li>
              <li className="flex items-center gap-2 bg-blue-900/30 rounded-full px-5 py-2 font-semibold text-white">
                <Award className="w-5 h-5" /> 90% DELF exam success
              </li>
              <li className="flex items-center gap-2 bg-blue-900/20 rounded-full px-5 py-2 font-semibold text-white">
                <Star className="w-5 h-5" /> 4.9/5 Learner rating
              </li>
            </ul>
            <button
              onClick={popupForm.show}
              className="px-10 py-4 bg-gradient-to-r from-blue-500 to-indigo-600 rounded-2xl text-white font-bold text-lg shadow-xl hover:scale-105 transition flex items-center gap-2 mb-3"
            >
              <Zap className="w-5 h-5" />
              Start Learning French
            </button>
            <div className="text-blue-200 font-medium tracking-wide text-base">
              • Real communication • Dedicated Speaking since Day 1
            </div>
          </div>
          {/* Right - Hero Visual/Mockup/Illustration */}
          <div className="flex justify-center md:justify-end w-full md:w-1/2 mb-8 md:mb-0">
            <div className="rounded-3xl overflow-hidden shadow-2xl border-4 border-blue-200 bg-white bg-opacity-5 backdrop-blur-xl max-w-sm w-full">
              <img
                src="/assets/french-hero-illustration.png"
                alt="Visual illustration: French learning"
                className="w-full h-auto object-contain"
                style={{ minHeight: 240, background: 'linear-gradient(115deg,#fff5,#dbeafe66)' }}
                onError={e => (e.target.style.display = "none")}
              />
            </div>
          </div>
        </div>
      </section>

      {/* KEY BENEFITS SECTION */}
      <section className="py-16 bg-white">
        <div className="max-w-4xl mx-auto px-6">
          <h2 className="text-3xl md:text-4xl font-bold text-center mb-8">
            Why Learn French A1–C1 with My Language Guru?
          </h2>
          <div className="grid md:grid-cols-2 gap-6">
            {keyBenefits.map((item, i) => (
              <div
                className="flex items-start gap-4 bg-gradient-to-br from-blue-50 to-white rounded-xl px-6 py-5 border border-blue-100 shadow-sm"
                key={i}
              >
                <div className="bg-blue-100 text-blue-600 p-2 rounded-lg mt-1">
                  <item.icon className="w-6 h-6" />
                </div>
                <div className="text-lg font-semibold">{item.text}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* GRAMMAR CURRICULUM SECTION */}
      <section className="py-20 bg-gradient-to-br from-indigo-50 to-white">
        <div className="max-w-6xl mx-auto px-6">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-2">
              <span className="text-blue-600">🇫🇷 French Grammar Curriculum</span>{" "}
              <span className="font-light">A1–C1</span>
            </h2>
            <p className="text-md md:text-lg text-gray-700 max-w-2xl mx-auto">
              Each level gives you practical grammar—explained with clarity, built into your speaking and writing practice.
            </p>
          </div>
          <div className="space-y-7">
            {grammarCurriculum.map((item, idx) => (
              <div key={idx} className="p-7 rounded-2xl bg-white shadow-lg border-l-8 border-blue-100">
                <h3 className={`text-xl font-bold mb-3 ${item.color}`}>{item.level}</h3>
                <ul className="list-disc ml-6 grid grid-cols-1 md:grid-cols-2 gap-y-1 text-gray-700 text-base">
                  {item.details.map((pt, j) => (
                    <li key={j}>{pt}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
          <div className="max-w-2xl mx-auto mt-10">
            <div className="bg-blue-50 border-l-4 border-green-400 rounded-lg p-6 text-gray-900 text-base md:text-lg">
              <Check className="inline-block text-green-500 mr-2" />
              <span className="font-bold">What This Means for You: </span>
              <ul className="mt-2 ml-5 list-disc space-y-1">
                <li>Truly understand how French <strong>works</strong> — not just rules</li>
                <li>Build accuracy <strong>and</strong> fluency side by side</li>
                <li>Speak and write confidently, level by level</li>
                <li>Be fully prepared for DELF exams from A1 to C1</li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* LEVEL STRUCTURE */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-14">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">
              Level by Level – Your French Journey
            </h2>
            <p className="text-lg text-gray-600">
              Each block unlocks real-life skills plus French confidence.
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-7">
            {levelStructure.map((level, idx) => (
              <div
                className="bg-gradient-to-br from-indigo-50 to-white rounded-xl shadow-md p-7 border-t-4 border-blue-200"
                key={idx}
              >
                <h3 className="font-bold text-blue-700 text-xl mb-3">{level.level}</h3>
                <ul className="ml-4 list-disc text-base space-y-1 text-gray-800">
                  {level.items.map((pt, i) => <li key={i}>{pt}</li>)}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* LMS (LEARNING PLATFORM) SECTION */}
      <section className="py-20 bg-gradient-to-br from-blue-50 via-white to-indigo-100">
        <div className="max-w-4xl mx-auto px-6">
          <div className="flex flex-col md:flex-row items-center gap-10">
            <div className="md:w-2/3">
              <h2 className="text-3xl md:text-4xl font-bold mb-3 text-blue-800">
                Learn on the My Language Guru Learning Platform
              </h2>
              <p className="mb-5 text-gray-700 text-lg">
                All A1–C1 lessons and resources delivered through our intuitive LMS — designed for effective, simple, flexible learning. No external tools, no confusion!
              </p>
              <ul className="list-disc ml-6 space-y-2 text-base text-gray-900 font-medium">
                {lmsFeatures.map((f, idx) => (
                  <li key={idx}>{f}</li>
                ))}
              </ul>
            </div>
            <div className="md:w-1/3 flex justify-center">
              <img
                alt="MyLanguageGuru LMS"
                src="/assets/lms-dashboard.png"
                className="shadow-xl rounded-2xl border-4 border-blue-100 w-60"
                style={{ minHeight: 180 }}
                onError={e => (e.target.style.display = "none")}
              />
            </div>
          </div>
        </div>
      </section>

      {/* WHO IS THIS FOR */}
      <section className="py-14 bg-white">
        <div className="max-w-3xl mx-auto px-6 text-center">
          <h2 className="text-2xl md:text-3xl font-bold mb-4">
            Is This French Program for You?
          </h2>
          <ul className="flex flex-col md:flex-row gap-5 justify-center mt-6 text-base md:text-lg">
            {whoFor.map((el, idx) => (
              <li
                key={idx}
                className="flex items-center gap-2 px-5 py-3 bg-blue-50 border border-blue-200 rounded-full mx-auto font-semibold"
              >
                <Check className="w-5 h-5 text-green-500" /> {el}
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* OUTCOME / TRANSFORMATION */}
      <section className="py-14 bg-gradient-to-br from-indigo-50 to-blue-50">
        <div className="max-w-4xl mx-auto px-6">
          <h2 className="font-bold text-2xl md:text-3xl mb-2 text-center">
            By the end of French A1–C1, you will be able to:
          </h2>
          <ul className="mt-6 mb-5 text-center space-y-3 text-lg">
            {outcomes.map((item, i) => (
              <li
                key={i}
                className="inline-flex items-center gap-2 px-5 py-2.5 bg-green-100 rounded-full text-green-700 mx-1 font-semibold"
              >
                <Star className="w-5 h-5 text-yellow-400" />
                {item}
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* VIDEO PREVIEWS */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-6">
          <h2 className="text-3xl md:text-4xl font-bold text-center text-gray-900 mb-3">
            Preview a Lesson
          </h2>
          <p className="text-center text-gray-600 mb-10">
            Watch a free sample lesson and see how we teach.
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
            {frenchVideos.map((video) => (
              <div
                key={video.id}
                className="relative group rounded-2xl overflow-hidden shadow-xl bg-blue-50 hover:shadow-2xl transition hover:-translate-y-2 cursor-pointer"
                onClick={() => setActiveVideo(video.url)}
              >
                <div className="relative h-56 flex justify-center items-center bg-gradient-to-br from-blue-200 to-indigo-200">
                  {/* Now just show the thumbnail if wanted */}
                  <Play className="text-blue-600 w-14 h-14 opacity-90 bg-white rounded-full p-3 shadow absolute z-20 left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 group-hover:scale-110 transition" fill="currentColor" />
                  <div className="absolute right-3 top-3 px-2 py-1 bg-black/70 rounded-md text-white text-xs">
                    {video.duration}
                  </div>
                </div>
                <div className="p-5 bg-white">
                  <h4 className="text-gray-800 font-semibold mb-2">{video.title}</h4>
                  <button className="w-full px-4 py-2 rounded-lg bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-medium shadow-md hover:scale-105 transition">
                    Watch Free Preview
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* TESTIMONIALS */}
      <section className="py-20 bg-gradient-to-br from-indigo-50 to-blue-100">
        <div className="max-w-6xl mx-auto px-6">
          <h2 className="text-3xl md:text-4xl font-bold text-center text-gray-900 mb-4">Hear From Our Learners</h2>
          <p className="text-center text-gray-600 mb-8">
            Join thousands of Indian students who achieved real French fluency!
          </p>
          <div className="relative overflow-hidden rounded-xl">
            <div
              className="flex transition-transform duration-700 ease-in-out"
              style={{ transform: `translateX(-${carouselIndex * 100}%)` }}
              ref={carouselRef}
            >
              {testimonials.map((t, i) => (
                <div key={t.id} className="min-w-full px-2 md:px-4">
                  <div className="bg-white p-10 rounded-2xl shadow-xl">
                    <div className="flex flex-col md:flex-row items-center gap-7">
                      <div className="w-20 h-20 bg-gradient-to-tr from-blue-200 to-purple-300 rounded-full flex items-center justify-center text-3xl font-bold text-blue-700">
                        {t.name.charAt(0)}
                      </div>
                      <div className="flex-grow text-center md:text-left">
                        <div className="flex justify-center md:justify-start text-yellow-400 mb-1">
                          {[...Array(5)].map((_, i) => (
                            <Star key={i} className="w-5 h-5" fill="currentColor" />
                          ))}
                        </div>
                        <p className="italic text-gray-700 text-md md:text-lg mb-3">"{t.feedback}"</p>
                        <div className="text-blue-800 font-semibold">{t.result}</div>
                        <div className="text-gray-500 text-sm">{t.location}</div>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
            <button
              className="absolute top-1/2 left-4 -translate-y-1/2 bg-white rounded-full p-2 shadow-xl hover:bg-gray-50 transition z-10"
              onClick={handlePrev}
            >
              <ChevronLeft className="w-6 h-6 text-blue-700" />
            </button>
            <button
              className="absolute top-1/2 right-4 -translate-y-1/2 bg-white rounded-full p-2 shadow-xl hover:bg-gray-50 transition z-10"
              onClick={handleNext}
            >
              <ChevronRight className="w-6 h-6 text-blue-700" />
            </button>
          </div>
        </div>
      </section>

      {/* ENROLL CTA SECTION */}
      <section className="py-20 bg-gradient-to-br from-blue-800 via-indigo-800 to-blue-900 text-white">
        <div className="max-w-3xl mx-auto px-6 text-center">
          <h2 className="text-3xl md:text-4xl font-extrabold mb-3">
            Start Your French Learning Journey Today
          </h2>
          <p className="text-lg md:text-xl mb-6 max-w-xl mx-auto text-blue-100">
            Learn French A1–C1 with a clear structure, real conversation, and full access to the MyLanguageGuru platform. Live classes + everything in one place.
          </p>
          <button
            onClick={popupForm.show}
            className="px-12 py-4 rounded-xl bg-gradient-to-r from-green-500 to-teal-600 font-bold text-white text-lg shadow-xl hover:scale-105 transition flex gap-2 items-center mx-auto"
          >
            <Zap className="w-5 h-5" />
            Enroll Now
          </button>
          <div className="mt-4 text-blue-300 font-medium tracking-wide">
            <span>• Instant platform access • Real communication focus • Level-wise structure</span>
          </div>
        </div>
      </section>

      {/* LIVE COURSES VS OTHERS – COMPARISON TABLE */}
      <section className="py-20 bg-white">
        <div className="max-w-5xl mx-auto px-6">
          <h2 className="font-bold text-2xl md:text-3xl mb-3 text-center">
            Why Choose My Language Guru Live Courses?
          </h2>
          <p className="text-center mb-8 text-gray-600 text-lg">
            <span className="font-semibold text-green-600">My Language Guru Live Classes</span> vs Other French Courses
          </p>
          <div className="overflow-x-auto">
            <table className="min-w-full bg-white border rounded-xl shadow">
              <thead>
                <tr className="bg-gradient-to-r from-blue-100 to-blue-50">
                  <th className="py-3 px-3 text-blue-700 font-bold text-left">Feature</th>
                  <th className="py-3 px-3 text-green-700 font-bold text-center">
                    My Language Guru
                  </th>
                  <th className="py-3 px-3 text-red-700 font-bold text-center">Other Courses</th>
                </tr>
              </thead>
              <tbody>
                {liveCoursesTable.map((row, idx) => (
                  <tr
                    key={idx}
                    className={idx % 2 === 0 ? "bg-blue-50" : "bg-white"}
                  >
                    <td className="py-2 px-2 text-gray-800">{row.feature}</td>
                    <td className="py-2 px-2 text-center">{row.us}</td>
                    <td className="py-2 px-2 text-center">{row.them}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="mt-8 bg-green-100 rounded-xl px-6 py-6 text-green-900 font-bold shadow text-lg text-center">
            <div>
              What Makes Our Live Courses Different?
              <ul className="list-disc ml-5 mt-3 text-left font-medium text-green-800">
                <li>Live classes combined with platform resources</li>
                <li>Structured learning—not random conversation</li>
                <li>Guaranteed speaking practice every session</li>
                <li>Clear objectives and progress at each level</li>
                <li>Miss a class? Watch recordings—never fall behind</li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* FAQ SECTION */}
      <section className="py-20 bg-gradient-to-br from-indigo-50 to-white max-w-5xl mx-auto px-6">
        <h2 className="text-3xl md:text-4xl font-bold text-center text-gray-900 mb-6">
          Frequently Asked Questions
        </h2>
        <div className="space-y-5">
          {faqs.map((faq, idx) => (
            <div
              key={idx}
              className="bg-white rounded-xl shadow-md overflow-hidden cursor-pointer border-2 border-transparent hover:border-blue-200 transition"
              onClick={() => setFaqOpenIndex(faqOpenIndex === idx ? null : idx)}
            >
              <div className="flex justify-between items-center p-6 pl-8">
                <h4 className="font-bold text-gray-900 text-lg pr-4">
                  {faq.question}
                </h4>
                <span
                  className="text-blue-600 text-2xl font-bold flex-shrink-0 transition-transform"
                  style={{
                    transform: faqOpenIndex === idx ? "rotate(45deg)" : "rotate(0deg)"
                  }}
                >
                  +
                </span>
              </div>
              {faqOpenIndex === idx && (
                <div className="px-8 pb-6">
                  <p className="text-gray-700 leading-relaxed">{faq.answer}</p>
                </div>
              )}
            </div>
          ))}
        </div>
      </section>

      {/* FINAL TRUST BLOCK */}
      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-6">
          <div className="grid md:grid-cols-3 gap-8 text-center">
            <div className="p-6">
              <div className="w-16 h-16 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-full flex items-center justify-center mx-auto mb-4">
                <Users className="w-8 h-8 text-white" />
              </div>
              <h3 className="text-2xl font-bold text-gray-900 mb-2">5,000+</h3>
              <p className="text-gray-600">Learners enrolled</p>
            </div>
            <div className="p-6">
              <div className="w-16 h-16 bg-gradient-to-br from-green-500 to-teal-600 rounded-full flex items-center justify-center mx-auto mb-4">
                <Award className="w-8 h-8 text-white" />
              </div>
              <h3 className="text-2xl font-bold text-gray-900 mb-2">90%</h3>
              <p className="text-gray-600">DELF Exam Success Rate</p>
            </div>
            <div className="p-6">
              <div className="w-16 h-16 bg-gradient-to-br from-purple-500 to-pink-600 rounded-full flex items-center justify-center mx-auto mb-4">
                <Star className="w-8 h-8 text-white" />
              </div>
              <h3 className="text-2xl font-bold text-gray-900 mb-2">4.9/5</h3>
              <p className="text-gray-600">Average learner rating</p>
            </div>
          </div>
        </div>
      </section>

      {/* VIDEO MODAL */}
      {activeVideo && (
        <div
          className="fixed inset-0 bg-black/90 flex items-center justify-center z-50 p-4"
          onClick={() => setActiveVideo(null)}
        >
          <div
            className="relative w-full max-w-5xl bg-white rounded-2xl overflow-hidden shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              className="absolute top-4 right-4 z-10 bg-white rounded-full p-2 shadow-lg hover:bg-gray-100 transition"
              onClick={() => setActiveVideo(null)}
            >
              <X size={24} className="text-gray-700" />
            </button>
            <div className="aspect-video">
              <iframe
                src={activeVideo}
                title="Video Preview"
                width="100%"
                height="100%"
                className="rounded-2xl"
                allowFullScreen
              />
            </div>
          </div>
        </div>
      )}

      {/* POPUP FORM */}
      {popupFormElement}

      {/* Sticky Bottom CTA */}
      <div className="fixed bottom-6 right-6 z-40 hidden lg:block">
        <button
          onClick={popupForm.show}
          className="px-8 py-4 rounded-full bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-bold shadow-2xl hover:scale-105 transition-all flex items-center gap-2"
        >
          <Zap className="w-5 h-5" />
          Start Learning French
        </button>
      </div>

      {/* Mobile Sticky CTA */}
      <div className="fixed bottom-0 left-0 right-0 z-40 lg:hidden bg-white border-t-2 border-gray-200 shadow-2xl p-4">
        <button
          onClick={popupForm.show}
          className="w-full px-6 py-4 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-bold shadow-lg flex items-center justify-center gap-2"
        >
          <Zap className="w-5 h-5" />
          Start Learning French
        </button>
      </div>
    </main>
  );
};

export default French;