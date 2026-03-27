"use client";
import React, { useState, useEffect, useRef } from "react";
import {
  X, ChevronLeft, ChevronRight, Play, Check, BookOpen, Video,
  Headphones, MessageCircle, Award, Users, Zap, Download, Globe,
  Star, Clock, Target, TrendingUp, FileText, Mic, Calendar
} from "lucide-react";

/* ─── DATA ──────────────────────────────────────────────────────── */
const GermanVideos = [
  { id: 1, title: "German A1 Complete Course Preview", url: "https://www.youtube.com/embed/ScMzIvxBSi4", duration: "12:45", tag: "Beginner" },
  { id: 2, title: "German Pronunciation Masterclass", url: "https://www.youtube.com/embed/ScMzIvxBSi4", duration: "15:30", tag: "Pronunciation" },
  { id: 3, title: "Real German Conversations", url: "https://www.youtube.com/embed/ScMzIvxBSi4", duration: "10:20", tag: "Speaking" },
];

const freeResources = [
  { icon: BookOpen, title: "Grammar Guide", description: "Complete A1–B1 grammar reference PDF", meta: "2.5 MB · 15,234 downloads" },
  { icon: Headphones, title: "Pronunciation Pack", description: "50 essential sounds with native speakers", meta: "45 MB · 12,847 downloads" },
  { icon: FileText, title: "Vocabulary Cards", description: "1000+ most common German words", meta: "1.8 MB · 18,956 downloads" },
  { icon: Video, title: "Starter Lessons", description: "5 video lessons to get you started", meta: "Video Series · 9,432 downloads" },
];

const testimonials = [
  { id: 1, name: "Priya Sharma", feedback: "I cleared my TEF Canada with CLB 7 in all sections! The speaking practice sessions were incredibly helpful.", result: "TEF Canada — CLB 7", location: "Mumbai" },
  { id: 2, name: "Rahul Verma", feedback: "From zero knowledge to B2 in 8 months. Now working in Berlin! Best investment I ever made.", result: "DELF B2 Certified", location: "Bangalore" },
  { id: 3, name: "Anjali Patel", feedback: "Perfect for working professionals. I studied 1 hour daily and achieved my goals within a year.", result: "TCF 450+", location: "Delhi" },
];

const courseModules = [
  { icon: Video, title: "200+ HD Video Lessons", description: "Comprehensive A1–C1 content with native German instructors covering grammar, vocabulary & real-world scenarios." },
  { icon: Headphones, title: "Exclusive Podcast Series", description: "Weekly authentic conversations, cultural insights, and pronunciation drills for immersive listening practice." },
  { icon: BookOpen, title: "50+ Interactive eBooks", description: "Downloadable workbooks, verb guides, idiom collections, and cultural reference materials." },
  { icon: MessageCircle, title: "AI Speaking Partner", description: "Practice conversations 24/7 with an AI that corrects pronunciation, grammar, and provides instant feedback." },
  { icon: Users, title: "Private Community", description: "Join 5,000+ active learners for daily practice, language exchange, study groups, and peer support." },
  { icon: Globe, title: "Virtual Immersion", description: "Live virtual classrooms simulating real German environments — cafés, markets, offices, social situations." },
  { icon: Award, title: "Complete Exam Prep", description: "Specialized modules for DELF, DALF, TCF, and TEF with 20+ full-length mock tests and expert feedback." },
  { icon: Zap, title: "4000+ Practice Exercises", description: "Interactive quizzes, speaking prompts, writing tasks, and gamified challenges with instant AI grading." },
];

const bonuses = [
  { title: "100 German Short Stories", description: "Graded reading materials with audio narration and comprehension quizzes", tag: "A1–C1" },
  { title: "Business German Masterclass", description: "Professional vocabulary, email templates, presentation skills, and interview prep", tag: "Career" },
  { title: "Weekly Live Coaching", description: "Group coaching with expert instructors every week for personalized guidance", tag: "Live" },
  { title: "German for Travel Module", description: "Essential phrases, cultural etiquette, and survival German for travelers", tag: "Travel" },
  { title: "Lifetime Access + Updates", description: "All future content, course improvements, and new modules included forever", tag: "Forever" },
];

const faqs = [
  { question: "What levels does this course cover?", answer: "Our program covers all CEFR levels from complete beginner (A1) to advanced (C1). This includes general German, exam preparation (DELF/DALF/TCF/TEF), business German, and conversational modules." },
  { question: "Is this suitable for complete beginners?", answer: "Absolutely! 60% of our students start with zero German knowledge. We begin with the basics — alphabet, pronunciation, simple greetings — and gradually build your skills systematically." },
  { question: "How long will it take to become fluent?", answer: "With consistent practice (1–2 hours daily), most students reach conversational fluency (B1) in 6–9 months. Complete beginners typically achieve B2 level in 12–18 months." },
  { question: "Will I get a certificate?", answer: "Yes! You receive a course completion certificate for each level. Our exam prep modules also prepare you for official certifications like DELF, DALF, TCF, and TEF Canada." },
  { question: "Are there live classes or just recorded videos?", answer: "Both! You get 200+ recorded video lessons available 24/7, PLUS weekly live group coaching sessions with native German instructors for doubt clearing and speaking practice." },
  { question: "Is there a refund policy?", answer: "Yes! We offer a 30-day money-back guarantee. If you're not completely satisfied with the course quality, request a full refund within 30 days — no questions asked." },
];

/* ─── COMPONENT ─────────────────────────────────────────────────── */
const German = () => {
  const [activeVideo, setActiveVideo] = useState(null);
  const [faqOpenIndex, setFaqOpenIndex] = useState(null);
  const [carouselIndex, setCarouselIndex] = useState(0);
  const [email, setEmail] = useState("");
  const [downloadSuccess, setDownloadSuccess] = useState(false);

  useEffect(() => {
    const interval = setInterval(() => {
      setCarouselIndex(prev => (prev + 1) % testimonials.length);
    }, 5000);
    return () => clearInterval(interval);
  }, []);

  const handlePrev = () => setCarouselIndex(prev => (prev - 1 + testimonials.length) % testimonials.length);
  const handleNext = () => setCarouselIndex(prev => (prev + 1) % testimonials.length);

  const handleDownload = (e) => {
    e.preventDefault();
    if (email) {
      setDownloadSuccess(true);
      setTimeout(() => setDownloadSuccess(false), 5000);
      setEmail("");
    }
  };

  return (
    <main style={{ fontFamily: "'DM Mono', monospace", background: "#0C0C0E", color: "#F0EDE6" }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Fraunces:ital,wght@0,300;0,600;0,700;0,900;1,300;1,700&family=DM+Mono:wght@300;400;500&display=swap');

        :root {
          --amber: #E8A020;
          --amber-dim: rgba(230, 216, 191, 0.92);
          --cream: #F0EDE6;
          --ink: #0C0C0E;
          --ink2: #161619;
          --ink3: #1E1E22;
          --muted: rgba(240,237,230,0.45);
          --border: rgba(240,237,230,0.08);
          --border-amber: rgba(232,160,32,0.25);
        }

        .display { font-family: 'Fraunces', serif; }
        .mono { font-family: 'DM Mono', monospace; }

        /* Hero noise overlay */
        .noise::after {
          content: '';
          position: absolute;
          inset: 0;
          background-image: url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noise'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noise)' opacity='0.04'/%3E%3C/svg%3E");
          pointer-events: none;
          opacity: 0.6;
        }

        /* Amber glow blob */
        .hero-glow {
          position: absolute;
          width: 600px; height: 600px;
          background: radial-gradient(circle, rgba(191, 183, 169, 0.15) 0%, transparent 70%);
          border-radius: 50%;
          top: -100px; right: -100px;
          pointer-events: none;
        }
        .hero-glow-2 {
          position: absolute;
          width: 400px; height: 400px;
          background: radial-gradient(circle, rgba(232,160,32,0.08) 0%, transparent 70%);
          border-radius: 50%;
          bottom: -80px; left: 5%;
          pointer-events: none;
        }

        /* Diagonal rule */
        .diagonal-rule {
          position: absolute;
          bottom: 0; left: 0; right: 0;
          height: 80px;
          background: #0C0C0E;
          clip-path: polygon(0 100%, 100% 0, 100% 100%);
        }

        /* Stat ticker line */
        .stat-bar { border-top: 1px solid var(--border-amber); border-bottom: 1px solid var(--border-amber); }

        /* Card hover lift */
        .card-lift { transition: transform 0.25s ease, box-shadow 0.25s ease, border-color 0.25s ease; }
        .card-lift:hover { transform: translateY(-4px); box-shadow: 0 20px 50px rgba(0,0,0,0.5); border-color: var(--amber) !important; }

        /* Amber underline link */
        .amber-link { color: var(--amber); text-decoration: none; position: relative; }
        .amber-link::after { content: ''; position: absolute; left: 0; bottom: -2px; width: 100%; height: 1px; background: var(--amber); transform: scaleX(0); transform-origin: left; transition: transform 0.2s; }
        .amber-link:hover::after { transform: scaleX(1); }

        /* FAQ transition */
        .faq-body { overflow: hidden; transition: max-height 0.35s ease, opacity 0.25s ease; max-height: 0; opacity: 0; }
        .faq-body.open { max-height: 300px; opacity: 1; }

        /* Module grid stagger animation */
        @keyframes slideUp { from { opacity: 0; transform: translateY(24px); } to { opacity: 1; transform: translateY(0); } }

        /* Carousel dot */
        .dot { width: 6px; height: 6px; border-radius: 50%; background: var(--muted); transition: all 0.3s; cursor: pointer; }
        .dot.active { background: var(--amber); width: 20px; border-radius: 3px; }

        /* Section label */
        .section-label { font-size: 10px; letter-spacing: 0.2em; text-transform: uppercase; color: var(--amber); font-family: 'DM Mono', monospace; }

        /* Video thumb gradient */
        .vid-thumb { background: linear-gradient(135deg, #1A1A20 0%, #252530 100%); }

        /* CTA button */
        .btn-amber {
          background: var(--amber);
          color: #0C0C0E;
          font-weight: 600;
          font-family: 'DM Mono', monospace;
          letter-spacing: 0.04em;
          transition: all 0.2s ease;
          border: none;
          cursor: pointer;
        }
        .btn-amber:hover { background: #D4920E; transform: translateY(-1px); box-shadow: 0 8px 30px rgba(232,160,32,0.35); }

        .btn-outline {
          background: transparent;
          color: var(--cream);
          border: 1px solid var(--border-amber);
          font-family: 'DM Mono', monospace;
          letter-spacing: 0.04em;
          transition: all 0.2s ease;
          cursor: pointer;
        }
        .btn-outline:hover { border-color: var(--amber); color: var(--amber); background: var(--amber-dim); }

        /* Strikethrough line */
        .strike { text-decoration: line-through; opacity: 0.4; }

        /* Marker text */
        .marker { position: relative; display: inline-block; }
        .marker::before {
          content: '';
          position: absolute;
          bottom: 2px; left: -4px; right: -4px;
          height: 30%;
          background: rgba(232,160,32,0.2);
          z-index: -1;
        }

        /* Bonus tag */
        .bonus-tag {
          font-size: 9px;
          letter-spacing: 0.15em;
          text-transform: uppercase;
          padding: 2px 8px;
          border: 1px solid var(--border-amber);
          border-radius: 2px;
          color: var(--amber);
          font-family: 'DM Mono', monospace;
        }

        /* Grid lines background */
        .grid-lines {
          background-image:
            linear-gradient(var(--border) 1px, transparent 1px),
            linear-gradient(90deg, var(--border) 1px, transparent 1px);
          background-size: 80px 80px;
        }

        /* Trust icons */
        .trust-row { border-top: 1px solid var(--border); }
      `}</style>

      {/* ── HERO ───────────────────────────────────────────────────── */}
      <section className="noise relative overflow-hidden grid-lines" style={{ background: "#0C0C0E", paddingTop: "100px", paddingBottom: "120px" }}>
        <div className="hero-glow" />
        <div className="hero-glow-2" />

        <div style={{ maxWidth: 1200, margin: "0 auto", padding: "0 32px", position: "relative", zIndex: 1 }}>
          {/* Top label */}
          <div className="section-label" style={{ marginBottom: 24 }}>
            ★ Rated 4.9/5 by 5,000+ students across India
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 80, alignItems: "center" }}>
            {/* Left */}
            <div>
              <h1 className="display" style={{ fontSize: "clamp(52px, 6vw, 80px)", fontWeight: 900, lineHeight: 1.0, letterSpacing: "-0.02em", marginBottom: 28, color: "#F0EDE6" }}>
                Master<br />
                <span style={{ color: "#E8A020", fontStyle: "italic" }}>German</span><br />
                A1 to C1.
              </h1>

              <p className="mono" style={{ fontSize: 15, lineHeight: 1.8, color: "var(--muted)", marginBottom: 40, maxWidth: 440 }}>
                Complete online German course with live classes, AI practice partner, exam preparation (DELF / TCF / TEF), and lifetime access. Built for Indian learners.
              </p>

              {/* Highlights */}
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "10px 24px", marginBottom: 40 }}>
                {[
                  "A1 → C1 structured path",
                  "Self-paced learning",
                  "Certification included",
                  "Live doubt clearing",
                  "90% exam success rate",
                  "Offline access",
                ].map((t, i) => (
                  <div key={i} className="mono" style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 12, color: "var(--muted)" }}>
                    <span style={{ color: "#E8A020", fontSize: 10 }}>◆</span>
                    {t}
                  </div>
                ))}
              </div>

              {/* CTA row */}
              <div style={{ display: "flex", gap: 12, flexWrap: "wrap", marginBottom: 32 }}>
                <button className="btn-amber" style={{ padding: "14px 32px", borderRadius: 6, fontSize: 13 }}>
                  Enroll Now →
                </button>
                <button
                  className="btn-outline"
                  style={{ padding: "14px 24px", borderRadius: 6, fontSize: 13, display: "flex", alignItems: "center", gap: 8 }}
                  onClick={() => document.getElementById("free-resources")?.scrollIntoView({ behavior: "smooth" })}
                >
                  <Download size={14} /> Free Resources
                </button>
              </div>

              {/* Trust strip */}
              <div style={{ display: "flex", gap: 24, flexWrap: "wrap" }}>
                {["30-Day Money Back", "Lifetime Access", "Certificate Included"].map((t, i) => (
                  <div key={i} className="mono" style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 11, color: "var(--muted)" }}>
                    <Check size={12} style={{ color: "#E8A020" }} /> {t}
                  </div>
                ))}
              </div>
            </div>

            {/* Right — stats panel */}
            <div style={{ position: "relative" }}>
              {/* Offset decorative box */}
              <div style={{ position: "absolute", inset: "-12px", border: "1px solid var(--border-amber)", borderRadius: 16, pointerEvents: "none" }} />
              <div style={{ background: "#161619", borderRadius: 12, border: "1px solid var(--border)", padding: 36, position: "relative" }}>
                <div className="section-label" style={{ marginBottom: 20 }}>Course at a glance</div>

                {[
                  ["Video Lessons", "200+"],
                  ["Practice Exercises", "4,000+"],
                  ["Course Duration", "12 months"],
                  ["Live Sessions / Month", "4"],
                  ["Students Enrolled", "5,000+"],
                ].map(([label, val], i) => (
                  <div key={i} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "14px 0", borderBottom: "1px solid var(--border)" }}>
                    <span className="mono" style={{ fontSize: 12, color: "var(--muted)" }}>{label}</span>
                    <span className="display" style={{ fontSize: 22, fontWeight: 700, color: "#F0EDE6" }}>{val}</span>
                  </div>
                ))}

                {/* Amber CTA box */}
                <div style={{ marginTop: 24, background: "#E8A020", borderRadius: 8, padding: "20px 24px", color: "#0C0C0E" }}>
                  <div className="mono" style={{ fontSize: 10, letterSpacing: "0.15em", marginBottom: 4, opacity: 0.7 }}>LIMITED TIME OFFER</div>
                  <div className="display" style={{ fontSize: 40, fontWeight: 900, lineHeight: 1 }}>Enroll Now</div>
                  <div className="mono" style={{ fontSize: 11, marginTop: 6, opacity: 0.7 }}>Offer ends soon — secure your spot</div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="diagonal-rule" />
      </section>

      {/* ── STATS TICKER ─────────────────────────────────────────────── */}
      <section className="stat-bar" style={{ background: "#111114", padding: "20px 32px" }}>
        <div style={{ maxWidth: 1200, margin: "0 auto", display: "grid", gridTemplateColumns: "repeat(4, 1fr)", textAlign: "center" }}>
          {[["5,000+", "Active Learners"], ["4.9/5", "Student Rating"], ["200+", "HD Lessons"], ["90%", "Exam Pass Rate"]].map(([n, l], i) => (
            <div key={i} style={{ borderRight: i < 3 ? "1px solid var(--border)" : "none", padding: "8px 0" }}>
              <div className="display" style={{ fontSize: 28, fontWeight: 700, color: "#E8A020" }}>{n}</div>
              <div className="mono" style={{ fontSize: 10, color: "var(--muted)", letterSpacing: "0.1em", textTransform: "uppercase" }}>{l}</div>
            </div>
          ))}
        </div>
      </section>

      {/* ── FREE RESOURCES ───────────────────────────────────────────── */}
      <section id="free-resources" style={{ background: "#0E0E11", padding: "100px 32px" }}>
        <div style={{ maxWidth: 1200, margin: "0 auto" }}>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 80, alignItems: "start" }}>
            {/* Left text */}
            <div>
              <div className="section-label" style={{ marginBottom: 16 }}>100% free · no credit card</div>
              <h2 className="display" style={{ fontSize: "clamp(36px, 4vw, 56px)", fontWeight: 700, lineHeight: 1.1, letterSpacing: "-0.02em", marginBottom: 20 }}>
                Free German<br />
                <span style={{ fontStyle: "italic", color: "#E8A020" }}>Starter Pack</span>
              </h2>
              <p className="mono" style={{ fontSize: 13, color: "var(--muted)", lineHeight: 1.8, marginBottom: 32, maxWidth: 380 }}>
                Download our complete German starter pack. Grammar guides, pronunciation audio, vocabulary cards, and 5 video lessons — worth ₹5,000, yours for free.
              </p>

              <form onSubmit={handleDownload}>
                <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                  <input
                    type="email"
                    value={email}
                    onChange={e => setEmail(e.target.value)}
                    placeholder="your@email.com"
                    required
                    className="mono"
                    style={{
                      background: "#161619",
                      border: "1px solid var(--border)",
                      borderRadius: 6,
                      padding: "14px 18px",
                      color: "#F0EDE6",
                      fontSize: 13,
                      outline: "none",
                      width: "100%",
                    }}
                  />
                  <button type="submit" className="btn-amber" style={{ padding: "14px 24px", borderRadius: 6, fontSize: 13, display: "flex", alignItems: "center", justifyContent: "center", gap: 8 }}>
                    <Download size={14} /> Download Free Resources
                  </button>
                </div>
                {downloadSuccess && (
                  <div className="mono" style={{ marginTop: 12, padding: "10px 16px", background: "rgba(74,222,128,0.08)", border: "1px solid rgba(74,222,128,0.2)", borderRadius: 6, fontSize: 12, color: "#4ADE80" }}>
                    ✓ Resources sent to your email! Check your inbox.
                  </div>
                )}
              </form>
            </div>

            {/* Right resource cards */}
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
              {freeResources.map((r, i) => (
                <div key={i} className="card-lift" style={{ background: "#161619", border: "1px solid var(--border)", borderRadius: 10, padding: 20 }}>
                  <div style={{ width: 36, height: 36, background: "var(--amber-dim)", borderRadius: 8, display: "flex", alignItems: "center", justifyContent: "center", marginBottom: 14 }}>
                    <r.icon size={16} style={{ color: "#E8A020" }} />
                  </div>
                  <div className="display" style={{ fontSize: 15, fontWeight: 600, marginBottom: 6 }}>{r.title}</div>
                  <p className="mono" style={{ fontSize: 11, color: "var(--muted)", lineHeight: 1.6, marginBottom: 10 }}>{r.description}</p>
                  <div className="mono" style={{ fontSize: 10, color: "var(--muted)", opacity: 0.6 }}>{r.meta}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ── COURSE MODULES ───────────────────────────────────────────── */}
      <section style={{ background: "#0C0C0E", padding: "100px 32px", borderTop: "1px solid var(--border)" }}>
        <div style={{ maxWidth: 1200, margin: "0 auto" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", marginBottom: 60, flexWrap: "wrap", gap: 20 }}>
            <div>
              <div className="section-label" style={{ marginBottom: 12 }}>What's inside</div>
              <h2 className="display" style={{ fontSize: "clamp(36px, 4vw, 56px)", fontWeight: 700, lineHeight: 1.0, letterSpacing: "-0.02em" }}>
                Complete German<br /><span style={{ fontStyle: "italic", color: "#E8A020" }}>Learning System</span>
              </h2>
            </div>
            <div className="mono" style={{ fontSize: 12, color: "var(--muted)", textAlign: "right", maxWidth: 260, lineHeight: 1.7 }}>
              Everything you need to master German in one structured, self-paced program.
            </div>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 16 }}>
            {courseModules.map((m, i) => (
              <div key={i} className="card-lift" style={{ background: "#13131A", border: "1px solid var(--border)", borderRadius: 12, padding: "24px 20px" }}>
                <div style={{ width: 40, height: 40, background: "var(--amber-dim)", borderRadius: 8, display: "flex", alignItems: "center", justifyContent: "center", marginBottom: 16 }}>
                  <m.icon size={18} style={{ color: "#E8A020" }} />
                </div>
                <div className="display" style={{ fontSize: 15, fontWeight: 600, marginBottom: 8, lineHeight: 1.3 }}>{m.title}</div>
                <p className="mono" style={{ fontSize: 11, color: "var(--muted)", lineHeight: 1.7 }}>{m.description}</p>
              </div>
            ))}
          </div>

          {/* Bonuses */}
          <div style={{ marginTop: 48, background: "#13131A", border: "1px solid var(--border-amber)", borderRadius: 16, padding: 40 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 16, marginBottom: 32 }}>
              <div className="section-label">Limited time bonuses</div>
              <div style={{ flex: 1, height: 1, background: "var(--border-amber)" }} />
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
              {bonuses.map((b, i) => (
                <div key={i} style={{ display: "flex", gap: 16, alignItems: "flex-start", padding: 16, background: "#0C0C0E", borderRadius: 10, border: "1px solid var(--border)" }}>
                  <Check size={14} style={{ color: "#E8A020", flexShrink: 0, marginTop: 3 }} />
                  <div>
                    <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 4 }}>
                      <span className="display" style={{ fontSize: 14, fontWeight: 600 }}>{b.title}</span>
                      <span className="bonus-tag">{b.tag}</span>
                    </div>
                    <p className="mono" style={{ fontSize: 11, color: "var(--muted)", lineHeight: 1.6 }}>{b.description}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ── VIDEO PREVIEWS ───────────────────────────────────────────── */}
      <section style={{ background: "#0E0E11", padding: "100px 32px", borderTop: "1px solid var(--border)" }}>
        <div style={{ maxWidth: 1200, margin: "0 auto" }}>
          <div className="section-label" style={{ marginBottom: 16 }}>Watch before you buy</div>
          <h2 className="display" style={{ fontSize: "clamp(36px, 4vw, 52px)", fontWeight: 700, letterSpacing: "-0.02em", marginBottom: 48 }}>
            Preview Our Lessons
          </h2>

          <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 20 }}>
            {GermanVideos.map(video => (
              <div
                key={video.id}
                className="card-lift"
                style={{ background: "#161619", borderRadius: 12, overflow: "hidden", border: "1px solid var(--border)", cursor: "pointer" }}
                onClick={() => setActiveVideo(video.url)}
              >
                {/* Thumbnail area */}
                <div className="vid-thumb" style={{ position: "relative", paddingBottom: "56.25%", overflow: "hidden" }}>
                  <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", flexDirection: "column", gap: 12 }}>
                    <div style={{ width: 52, height: 52, background: "#E8A020", borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center" }}>
                      <Play size={20} style={{ color: "#0C0C0E", marginLeft: 3 }} fill="currentColor" />
                    </div>
                    <span className="mono" style={{ fontSize: 10, color: "var(--muted)" }}>{video.duration}</span>
                  </div>
                  <div style={{ position: "absolute", top: 12, left: 12 }}>
                    <span className="bonus-tag">{video.tag}</span>
                  </div>
                </div>
                <div style={{ padding: "16px 18px 20px" }}>
                  <div className="display" style={{ fontSize: 14, fontWeight: 600, marginBottom: 12 }}>{video.title}</div>
                  <button className="btn-outline mono" style={{ width: "100%", padding: "10px", borderRadius: 6, fontSize: 11, letterSpacing: "0.08em" }}>
                    Watch Free Preview
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── TESTIMONIALS ─────────────────────────────────────────────── */}
      <section style={{ background: "#0C0C0E", padding: "100px 32px", borderTop: "1px solid var(--border)" }}>
        <div style={{ maxWidth: 1200, margin: "0 auto" }}>
          <div className="section-label" style={{ marginBottom: 16 }}>Student stories</div>
          <h2 className="display" style={{ fontSize: "clamp(36px, 4vw, 52px)", fontWeight: 700, letterSpacing: "-0.02em", marginBottom: 56 }}>
            Success Stories
          </h2>

          <div style={{ position: "relative", overflow: "hidden", borderRadius: 16 }}>
            <div style={{ display: "flex", transition: "transform 0.6s cubic-bezier(0.4,0,0.2,1)", transform: `translateX(-${carouselIndex * 100}%)` }}>
              {testimonials.map((t, i) => (
                <div key={t.id} style={{ minWidth: "100%", padding: "0 2px" }}>
                  <div style={{ background: "#13131A", border: "1px solid var(--border)", borderRadius: 16, padding: "48px 56px", display: "grid", gridTemplateColumns: "auto 1fr", gap: 48, alignItems: "center" }}>
                    {/* Avatar */}
                    <div style={{ textAlign: "center" }}>
                      <div style={{ width: 72, height: 72, borderRadius: "50%", background: "var(--amber-dim)", border: "2px solid var(--border-amber)", display: "flex", alignItems: "center", justifyContent: "center", marginBottom: 12 }}>
                        <span className="display" style={{ fontSize: 28, fontWeight: 700, color: "#E8A020" }}>{t.name.charAt(0)}</span>
                      </div>
                      <div className="display" style={{ fontSize: 13, fontWeight: 600 }}>{t.name}</div>
                      <div className="mono" style={{ fontSize: 10, color: "var(--muted)", marginTop: 2 }}>{t.location}</div>
                    </div>

                    {/* Content */}
                    <div>
                      <div style={{ display: "flex", gap: 3, marginBottom: 20 }}>
                        {[...Array(5)].map((_, j) => <Star key={j} size={14} style={{ color: "#E8A020" }} fill="#E8A020" />)}
                      </div>
                      <p className="display" style={{ fontSize: "clamp(18px, 2vw, 26px)", fontStyle: "italic", fontWeight: 300, lineHeight: 1.5, marginBottom: 24, color: "#F0EDE6" }}>
                        "{t.feedback}"
                      </p>
                      <div className="mono" style={{ fontSize: 11, color: "#E8A020", letterSpacing: "0.1em" }}>
                        ◆ {t.result}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Controls */}
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginTop: 28 }}>
            <div style={{ display: "flex", gap: 8 }}>
              {testimonials.map((_, i) => (
                <div
                  key={i}
                  className={`dot ${i === carouselIndex ? "active" : ""}`}
                  onClick={() => setCarouselIndex(i)}
                />
              ))}
            </div>
            <div style={{ display: "flex", gap: 8 }}>
              <button className="btn-outline" style={{ width: 40, height: 40, borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center", padding: 0 }} onClick={handlePrev}>
                <ChevronLeft size={16} />
              </button>
              <button className="btn-outline" style={{ width: 40, height: 40, borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center", padding: 0 }} onClick={handleNext}>
                <ChevronRight size={16} />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* ── FAQ ──────────────────────────────────────────────────────── */}
      <section style={{ background: "#0E0E11", padding: "100px 32px", borderTop: "1px solid var(--border)" }}>
        <div style={{ maxWidth: 800, margin: "0 auto" }}>
          <div className="section-label" style={{ marginBottom: 16 }}>Got questions?</div>
          <h2 className="display" style={{ fontSize: "clamp(36px, 4vw, 52px)", fontWeight: 700, letterSpacing: "-0.02em", marginBottom: 48 }}>
            Frequently Asked
          </h2>

          <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
            {faqs.map((faq, idx) => (
              <div
                key={idx}
                style={{ background: faqOpenIndex === idx ? "#13131A" : "transparent", border: "1px solid", borderColor: faqOpenIndex === idx ? "var(--border-amber)" : "var(--border)", borderRadius: 8, overflow: "hidden", transition: "all 0.25s ease", cursor: "pointer" }}
                onClick={() => setFaqOpenIndex(faqOpenIndex === idx ? null : idx)}
              >
                <div style={{ padding: "18px 24px", display: "flex", justifyContent: "space-between", alignItems: "center", gap: 16 }}>
                  <span className="display" style={{ fontSize: 15, fontWeight: 600 }}>{faq.question}</span>
                  <span className="mono" style={{ color: "#E8A020", fontSize: 18, flexShrink: 0, transform: faqOpenIndex === idx ? "rotate(45deg)" : "none", transition: "transform 0.25s", lineHeight: 1 }}>+</span>
                </div>
                <div className={`faq-body ${faqOpenIndex === idx ? "open" : ""}`}>
                  <p className="mono" style={{ padding: "0 24px 20px", fontSize: 12, color: "var(--muted)", lineHeight: 1.8 }}>{faq.answer}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── PRICING / FINAL CTA ──────────────────────────────────────── */}
      <section style={{ background: "#0C0C0E", padding: "100px 32px", borderTop: "1px solid var(--border)" }}>
        <div style={{ maxWidth: 1000, margin: "0 auto" }}>
          <div style={{ textAlign: "center", marginBottom: 60 }}>
            <div className="section-label" style={{ marginBottom: 16 }}>Ready to begin?</div>
            <h2 className="display" style={{ fontSize: "clamp(42px, 5vw, 72px)", fontWeight: 900, letterSpacing: "-0.03em", lineHeight: 1.0 }}>
              Start Learning<br />
              <span style={{ color: "#E8A020", fontStyle: "italic" }}>German Today.</span>
            </h2>
            <p className="mono" style={{ fontSize: 13, color: "var(--muted)", marginTop: 20 }}>One-time investment. Lifetime of opportunities.</p>
          </div>

          <div style={{ background: "#13131A", border: "1px solid var(--border-amber)", borderRadius: 20, padding: 48 }}>
            <div style={{ display: "grid", gridTemplateColumns: "1fr auto", gap: 48, alignItems: "start" }}>
              {/* What you get */}
              <div>
                <div className="section-label" style={{ marginBottom: 20 }}>Everything included</div>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "10px 32px" }}>
                  {[
                    "200+ HD video lessons (A1–C1)",
                    "4,000+ interactive exercises",
                    "AI-powered speaking partner",
                    "Weekly live coaching sessions",
                    "Complete exam prep (DELF/TCF/TEF)",
                    "Private learning community",
                    "All bonuses included",
                    "Lifetime access + future updates",
                    "Course completion certificate",
                    "30-day money-back guarantee",
                  ].map((item, i) => (
                    <div key={i} className="mono" style={{ display: "flex", alignItems: "flex-start", gap: 8, fontSize: 12, color: "var(--muted)", lineHeight: 1.5 }}>
                      <Check size={12} style={{ color: "#E8A020", flexShrink: 0, marginTop: 2 }} />
                      {item}
                    </div>
                  ))}
                </div>
              </div>

              {/* Price box */}
              <div style={{ background: "#E8A020", borderRadius: 12, padding: "32px 28px", textAlign: "center", color: "#0C0C0E", minWidth: 240 }}>
                <div className="mono" style={{ fontSize: 9, letterSpacing: "0.2em", textTransform: "uppercase", opacity: 0.6, marginBottom: 8 }}>Limited Offer</div>
                <div className="display" style={{ fontSize: 52, fontWeight: 900, lineHeight: 1 }}>₹24,999</div>
                <div className="mono strike" style={{ fontSize: 12, marginTop: 6, marginBottom: 16 }}>₹1,35,000</div>
                <div className="mono" style={{ fontSize: 10, background: "rgba(0,0,0,0.15)", borderRadius: 4, padding: "4px 10px", display: "inline-block", marginBottom: 20 }}>
                  Save 81% · Offer ends soon
                </div>
                <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                  {["One-time payment", "No subscription", "30-day guarantee"].map((t, i) => (
                    <div key={i} className="mono" style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 11, justifyContent: "center" }}>
                      <Check size={11} /> {t}
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div style={{ marginTop: 40, display: "flex", gap: 12 }}>
              <button className="btn-amber" style={{ flex: 1, padding: "18px 32px", borderRadius: 8, fontSize: 14, letterSpacing: "0.04em" }}>
                Enroll Now & Start Learning Immediately →
              </button>
            </div>

            {/* Payment options */}
            <div style={{ marginTop: 24, display: "flex", gap: 10, flexWrap: "wrap", justifyContent: "center" }}>
              {["💳 Cards", "🏦 Net Banking", "📱 UPI / Wallets", "💰 EMI Available"].map((t, i) => (
                <span key={i} className="mono" style={{ padding: "6px 14px", background: "#0C0C0E", border: "1px solid var(--border)", borderRadius: 4, fontSize: 11, color: "var(--muted)" }}>
                  {t}
                </span>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ── TRUST FOOTER BAR ─────────────────────────────────────────── */}
      <section className="trust-row" style={{ background: "#0C0C0E", padding: "24px 32px" }}>
        <div style={{ maxWidth: 1200, margin: "0 auto", display: "flex", justifyContent: "center", gap: 48, flexWrap: "wrap" }}>
          {[
            [Users, "5,000+ Active Students"],
            [Award, "90% Exam Success Rate"],
            [Star, "4.9/5 Average Rating"],
          ].map(([Icon, label], i) => (
            <div key={i} className="mono" style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 12, color: "var(--muted)" }}>
              <Icon size={14} style={{ color: "#E8A020" }} /> {label}
            </div>
          ))}
        </div>
      </section>

      {/* ── VIDEO MODAL ──────────────────────────────────────────────── */}
      {activeVideo && (
        <div
          style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.95)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 9999, padding: 24 }}
          onClick={() => setActiveVideo(null)}
        >
          <div
            style={{ position: "relative", width: "100%", maxWidth: 900, background: "#161619", borderRadius: 16, overflow: "hidden", border: "1px solid var(--border)" }}
            onClick={e => e.stopPropagation()}
          >
            <button
              style={{ position: "absolute", top: 12, right: 12, zIndex: 10, background: "#0C0C0E", border: "1px solid var(--border)", borderRadius: "50%", width: 36, height: 36, display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer", color: "#F0EDE6" }}
              onClick={() => setActiveVideo(null)}
            >
              <X size={16} />
            </button>
            <div style={{ position: "relative", paddingBottom: "56.25%" }}>
              <iframe src={activeVideo} title="Video Preview" style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }} allowFullScreen />
            </div>
          </div>
        </div>
      )}
    </main>
  );
};

export default German;