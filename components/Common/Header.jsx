"use client";
import React, { useState, useEffect, useCallback, useRef } from "react";
import {
  Menu, X, ChevronDown, BookOpen, Video, Users, FileText,
  Award, Globe, GraduationCap,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import Image from "next/image";
import Link from "next/link";
import Book_Free_Consultation_Form from "../PopUpForm/Book_Free_Consultation_Form";

/* ─── tiny helpers ─────────────────────────────────────────────────── */
const GlassPanel = ({ children, className = "" }) => (
  <div className={`backdrop-blur-xl bg-white/70 border border-white/60 shadow-xl shadow-black/10 ${className}`}>
    {children}
  </div>
);

const NavLink = ({ href, children }) => (
  <Link href={href}>
    <span className="relative text-gray-700 hover:text-blue-600 font-medium text-[13px] xl:text-sm tracking-tight transition-colors duration-200 group cursor-pointer">
      {children}
      <span className="absolute -bottom-0.5 left-0 h-[1.5px] w-0 bg-blue-500 rounded-full group-hover:w-full transition-all duration-300" />
    </span>
  </Link>
);

/* ─── nav data ─────────────────────────────────────────────────────── */
const navItems = [
  { name: "About Us", href: "/about" },
  {
    name: "Our Courses",
    isCustomCoursesDropdown: true,
    sections: [
      {
        title: "Live French",
        icon: Award,
        color: "blue",
        items: [
          { name: "French Complete A1–C1", href: "/landingpages/french", badge: "Popular", bc: "bg-amber-100 text-amber-700" },
          { name: "TEF/TCF Preparation", href: "/landingpages/live/tef", badge: "Demand", bc: "bg-blue-100 text-blue-700" },
          { name: "French Speaking Club", href: "/landingpages/live/french-speaking-club" },
        ],
      },
      {
        title: "Live German",
        icon: Globe,
        color: "emerald",
        items: [
          { name: "German Complete A1–C1", href: "/landingpages/live/german-complete", badge: "Popular", bc: "bg-amber-100 text-amber-700" },
          { name: "TestDaF Preparation", href: "/landingpages/live/testdaf" },
          { name: "Goethe-Zertifikat", href: "/landingpages/live/goethe", badge: "Certified", bc: "bg-green-100 text-green-700" },
          { name: "Business German", href: "/landingpages/live/business-german" },
          { name: "Study in Germany", href: "/landingpages/live/study-in-germany" },
        ],
      },
      {
        title: "IELTS & More",
        icon: GraduationCap,
        color: "violet",
        items: [
          { name: "IELTS Academic", href: "/landingpages/live/ielts", badge: "Demand", bc: "bg-blue-100 text-blue-700" },
          { name: "IELTS General Training", href: "/courses/ilets" },
          { name: "Spanish A1–C1", href: "/courses/spanish" },
          { name: "Japanese N5–N1", href: "/courses/japanese" },
          { name: "Mandarin", href: "/landingpages/mandarian" },
          { name: "Corporate Training", href: "/courses/ilets" },
        ],
      },
    ],
  },
  {
    name: "Free Resources",
    isCustomResourcesDropdown: true,
    sections: [
      {
        title: "French",
        icon: BookOpen,
        items: [
          { name: "Grammar Guides", href: "/resources/french-grammar", badge: "Free", bc: "bg-green-100 text-green-700" },
          { name: "TEF/TCF Mock Tests", href: "/resources/tef-tcf-tests", badge: "Hot", bc: "bg-amber-100 text-amber-700" },
          { name: "DELF/DALF Practice", href: "/resources/delf-dalf-practice" },
          { name: "Vocabulary Lists", href: "/resources/french-vocabulary" },
          { name: "Pronunciation Guide", href: "/resources/french-pronunciation" },
        ],
      },
      {
        title: "German",
        icon: FileText,
        items: [
          { name: "Grammar Guides", href: "/landingpages/live/german-complete" },
          { name: "TestDaF Materials", href: "/landingpages/live/testdaf" },
          { name: "Goethe Practice", href: "/landingpages/live/goethe" },
          { name: "Business German Tools", href: "/landingpages/live/business-german" },
          { name: "Study in Germany Guide", href: "/landingpages/live/study-in-germany" },
        ],
      },
      {
        title: "IELTS & More",
        icon: Video,
        items: [
          { name: "IELTS Practice Tests", href: "/resources/ielts-tests", badge: "Updated", bc: "bg-blue-100 text-blue-700" },
          { name: "IELTS Writing Samples", href: "/resources/ielts-writing" },
          { name: "Spanish Materials", href: "/resources/spanish-materials" },
          { name: "Japanese Study Guides", href: "/courses/japanese" },
          { name: "Study Tips", href: "/resources/study-tips" },
        ],
      },
      {
        title: "Community",
        icon: Users,
        items: [
          { name: "Language Exchange Forum", href: "/resources/forum", badge: "Active", bc: "bg-purple-100 text-purple-700" },
          { name: "Study Group Finder", href: "/resources/study-groups" },
          { name: "Free Webinars", href: "/resources/webinars" },
          { name: "Level Assessment", href: "/resources/assessment" },
          { name: "Success Stories", href: "/successstories" },
        ],
      },
    ],
  },
  { name: "Success Stories", href: "/successstories" },
  { name: "Shop", href: "/shop" },
  { name: "Contact", href: "/contactus" },
  {
    name: "More",
    dropdown: [
      { name: "Corporate Programs", href: "/corporateprograms" },
      { name: "Brand Ambassadors", href: "/ambassadors" },
      { name: "Blog", href: "/blogs" },
      { name: "FAQs", href: "/faqs" },
      { name: "Privacy Policy", href: "/privacy-policies" },
      { name: "Terms of Service", href: "/terms-condition" },
    ],
  },
];

const colorMap = {
  blue:    { icon: "text-blue-500",    pill: "bg-blue-50 border-blue-100",    head: "text-blue-600"    },
  emerald: { icon: "text-emerald-500", pill: "bg-emerald-50 border-emerald-100", head: "text-emerald-600" },
  violet:  { icon: "text-violet-500",  pill: "bg-violet-50 border-violet-100",  head: "text-violet-600"  },
};

/* ─── MobileAccordion — self-contained, scrollable accordion item ─── */
function MobileAccordion({ item, onClose, onOpenConsult }) {
  const [open, setOpen] = useState(false);

  // For items that have sections (Courses / Resources)
  const hasSections = item.isCustomCoursesDropdown || item.isCustomResourcesDropdown;
  // For simple dropdown (More)
  const hasSimpleDropdown = !!item.dropdown && !hasSections;
  // Plain link
  if (!hasSections && !hasSimpleDropdown) {
    return (
      <Link href={item.href} onClick={onClose}>
        <div className="flex items-center px-4 py-3.5 rounded-2xl text-gray-800 font-semibold text-[15px] hover:bg-white/70 active:bg-white/90 transition-colors min-h-[52px]">
          {item.name}
        </div>
      </Link>
    );
  }

  return (
    <div className="rounded-2xl overflow-hidden">
      {/* Toggle row */}
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="flex w-full items-center justify-between px-4 py-3.5 text-gray-800 font-semibold text-[15px] hover:bg-white/70 active:bg-white/90 transition-colors min-h-[52px]"
      >
        <span>{item.name}</span>
        <motion.span animate={{ rotate: open ? 180 : 0 }} transition={{ duration: 0.2 }}>
          <ChevronDown className="w-4 h-4 text-gray-500 flex-shrink-0" />
        </motion.span>
      </button>

      {/* Expandable content */}
      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            key="content"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.25, ease: [0.4, 0, 0.2, 1] }}
            style={{ overflow: "hidden" }}
          >
            <div className="bg-white/50 px-2 pb-2 pt-1 space-y-0.5">
              {hasSections
                ? item.sections.map((sec, si) => (
                    <MobileSectionGroup
                      key={si}
                      sec={sec}
                      onClose={onClose}
                      onOpenConsult={onOpenConsult}
                    />
                  ))
                : item.dropdown.map((sub) => (
                    <Link key={sub.name} href={sub.href} onClick={onClose}>
                      <div className="flex items-center px-4 py-3 rounded-xl text-[14px] font-medium text-gray-700 hover:bg-blue-50 hover:text-blue-600 active:bg-blue-100 transition-colors min-h-[46px]">
                        {sub.name}
                      </div>
                    </Link>
                  ))
              }

              {/* Consultation CTA inside Courses & Resources dropdowns */}
              {hasSections && (
                <button
                  type="button"
                  onClick={() => { onOpenConsult(); onClose(); }}
                  className="w-full mt-2 py-3 rounded-xl bg-gradient-to-r from-blue-500 to-indigo-500 text-white text-sm font-semibold shadow-md shadow-blue-200 active:opacity-90 transition-opacity"
                >
                  Book Free Consultation →
                </button>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

/* ─── MobileSectionGroup — collapsible section within an accordion ── */
function MobileSectionGroup({ sec, onClose }) {
  const [open, setOpen] = useState(false);
  const SIcon = sec.icon;

  return (
    <div className="rounded-xl overflow-hidden">
      {/* Section header — tappable to expand */}
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="flex w-full items-center justify-between px-3 py-2.5 hover:bg-white/80 active:bg-white transition-colors rounded-xl min-h-[44px]"
      >
        <div className="flex items-center gap-2">
          <SIcon className="w-4 h-4 text-blue-500 flex-shrink-0" />
          <span className="text-[12px] font-bold uppercase tracking-wider text-blue-600">{sec.title}</span>
        </div>
        <motion.span animate={{ rotate: open ? 180 : 0 }} transition={{ duration: 0.18 }}>
          <ChevronDown className="w-3.5 h-3.5 text-gray-400 flex-shrink-0" />
        </motion.span>
      </button>

      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            key="sec"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2, ease: [0.4, 0, 0.2, 1] }}
            style={{ overflow: "hidden" }}
          >
            <div className="pl-2 pb-1 space-y-0.5">
              {sec.items.map((sub) => (
                <Link key={sub.name} href={sub.href} onClick={onClose}>
                  <div className="flex items-center justify-between px-3 py-3 rounded-xl text-[13.5px] font-medium text-gray-700 hover:bg-blue-50 hover:text-blue-600 active:bg-blue-100 transition-colors min-h-[46px]">
                    <span className="flex-1 leading-snug">{sub.name}</span>
                    {sub.badge && (
                      <span className={`text-[10px] px-2 py-0.5 rounded-full font-semibold flex-shrink-0 ml-2 ${sub.bc}`}>
                        {sub.badge}
                      </span>
                    )}
                  </div>
                </Link>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════════════ */
export default function Header() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [openDrop, setOpenDrop] = useState(null);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const mobileMenuRef = useRef(null);

  /* scroll shadow */
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  /* lock body scroll when mobile menu is open */
  useEffect(() => {
    if (mobileOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => { document.body.style.overflow = ""; };
  }, [mobileOpen]);

  /* close mobile on outside click */
  useEffect(() => {
    if (!mobileOpen) return;
    const handler = (e) => {
      if (mobileMenuRef.current && !mobileMenuRef.current.contains(e.target)) {
        setMobileOpen(false);
      }
    };
    // delay to avoid immediate close on the burger tap itself
    const t = setTimeout(() => document.addEventListener("mousedown", handler), 80);
    return () => { clearTimeout(t); document.removeEventListener("mousedown", handler); };
  }, [mobileOpen]);

  const closeMobile = useCallback(() => setMobileOpen(false), []);

  /* consultation portal */
  const ConsultForm = isFormOpen && typeof window !== "undefined"
    ? require("react-dom").createPortal(
        <Book_Free_Consultation_Form isOpen onClose={() => setIsFormOpen(false)} />,
        document.body
      )
    : null;

  /* ── dropdown panel variants ─────────────────────────────────────── */
  const dropVariants = {
    hidden: { opacity: 0, y: -10, scale: 0.98 },
    show:   { opacity: 1, y: 0,  scale: 1,    transition: { duration: 0.18, ease: "easeOut" } },
    exit:   { opacity: 0, y: -8, scale: 0.98, transition: { duration: 0.14 } },
  };

  return (
    <>
      {/* ── HEADER SHELL ─────────────────────────────────────────────── */}
      <header
        className={`fixed inset-x-0 top-0 z-50 transition-all duration-300 ${
          scrolled ? "py-0" : "py-1 sm:py-1.5"
        }`}
      >
        <div
          ref={mobileMenuRef}
          className={`mx-2 sm:mx-4 rounded-2xl border border-white/50 transition-all duration-300 ${
            scrolled
              ? "backdrop-blur-2xl bg-white/10 shadow-lg shadow-black/10"
              : "backdrop-blur-xl bg-white/65 shadow-md shadow-black/8"
          }`}
        >
          <nav className="max-w-[1320px] mx-auto px-3 sm:px-5 lg:px-6">
            {/* ── Top bar ─────────────────────────────────────────────── */}
            <div className="flex items-center justify-between h-14 sm:h-16">

              {/* Logo */}
              <Link href="/" className="flex-shrink-0 flex items-center" onClick={closeMobile}>
                <Image
                  src="/assets/LogoM.png"
                  alt="My Language Guru"
                  width={48} height={48}
                  className="w-10 h-10 sm:w-12 sm:h-12 object-contain"
                  priority
                />
                <span className="hidden sm:block ml-2 text-sm font-bold text-gray-800 leading-tight">
                  My Language<br />
                  <span className="text-blue-600">Guru</span>
                </span>
              </Link>

              {/* ── DESKTOP NAV ──────────────────────────────────────── */}
              <div className="hidden lg:flex items-center gap-1 xl:gap-1.5">
                {navItems.map((item) => {
                  if (item.isCustomCoursesDropdown) {
                    return (
                      <div
                        key={item.name}
                        className="relative"
                        onMouseEnter={() => setOpenDrop(item.name)}
                        onMouseLeave={() => setOpenDrop(null)}
                      >
                        <button className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-gray-700 hover:text-blue-600 hover:bg-blue-50/60 font-medium text-[13px] xl:text-sm transition-all">
                          {item.name}
                          <ChevronDown className={`w-3.5 h-3.5 transition-transform duration-200 ${openDrop === item.name ? "rotate-180" : ""}`} />
                        </button>

                        <AnimatePresence>
                          {openDrop === item.name && (
                            <motion.div
                              variants={dropVariants} initial="hidden" animate="show" exit="exit"
                              className="absolute left-1/2 -translate-x-1/2 top-[calc(100%+8px)] z-50 w-[760px] xl:w-[860px]"
                            >
                              <GlassPanel className="rounded-2xl overflow-hidden">
                                <div className="grid grid-cols-4 divide-x divide-white/60">
                                  {/* Promo column */}
                                  <div className="relative col-span-1 min-h-[320px] overflow-hidden">
                                    <Image src="/assets/ourCourses.png" alt="Courses" fill className="object-cover" />
                                    <div className="absolute inset-0 bg-gradient-to-t from-blue-900/90 via-blue-800/50 to-transparent" />
                                    <div className="relative z-10 h-full flex flex-col justify-between p-4">
                                      <div>
                                        <div className="w-8 h-8 rounded-xl bg-white/20 backdrop-blur flex items-center justify-center mb-3">
                                          <GraduationCap className="w-4 h-4 text-white" />
                                        </div>
                                        <h3 className="text-sm font-bold text-white leading-snug mb-1.5">Master Multiple Languages</h3>
                                        <p className="text-xs text-white/80 mb-3 leading-relaxed">Join 5000+ students in live, expert-led classes</p>
                                        <div className="space-y-1.5 mb-3">
                                          {["Expert Native Teachers", "Live Interactive Classes", "Certification Included"].map(f => (
                                            <div key={f} className="flex items-center gap-2 text-xs text-white">
                                              <span className="w-4 h-4 rounded-full bg-green-500 flex items-center justify-center text-[10px] font-bold flex-shrink-0">✓</span>
                                              {f}
                                            </div>
                                          ))}
                                        </div>
                                      </div>
                                      <button
                                        onClick={() => setIsFormOpen(true)}
                                        className="w-full py-2 rounded-xl bg-white text-blue-600 text-xs font-semibold hover:bg-blue-50 transition-colors text-center"
                                      >
                                        Book Free Consultation →
                                      </button>
                                    </div>
                                  </div>

                                  {/* Section columns */}
                                  {item.sections.map((sec, i) => {
                                    const c = colorMap[sec.color] || colorMap.blue;
                                    return (
                                      <div key={i} className="p-3.5 bg-white/40">
                                        <div className="flex items-center gap-1.5 mb-2.5">
                                          <sec.icon className={`w-3.5 h-3.5 ${c.icon} flex-shrink-0`} />
                                          <span className={`text-[11px] font-bold uppercase tracking-wider ${c.head}`}>{sec.title}</span>
                                        </div>
                                        <div className="space-y-0.5">
                                          {sec.items.map((sub) => (
                                            <Link key={sub.name} href={sub.href}>
                                              <div className="flex items-center justify-between gap-2 px-2 py-1.5 rounded-lg hover:bg-white/80 transition-all group cursor-pointer">
                                                <span className="text-xs font-medium text-gray-700 group-hover:text-blue-600 leading-tight">{sub.name}</span>
                                                {sub.badge && (
                                                  <span className={`text-[10px] px-1.5 py-0.5 rounded-full font-semibold flex-shrink-0 ${sub.bc}`}>{sub.badge}</span>
                                                )}
                                              </div>
                                            </Link>
                                          ))}
                                        </div>
                                      </div>
                                    );
                                  })}
                                </div>
                              </GlassPanel>
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </div>
                    );
                  }

                  if (item.isCustomResourcesDropdown) {
                    return (
                      <div
                        key={item.name}
                        className="relative"
                        onMouseEnter={() => setOpenDrop(item.name)}
                        onMouseLeave={() => setOpenDrop(null)}
                      >
                        <button className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-gray-700 hover:text-blue-600 hover:bg-blue-50/60 font-medium text-[13px] xl:text-sm transition-all">
                          {item.name}
                          <ChevronDown className={`w-3.5 h-3.5 transition-transform duration-200 ${openDrop === item.name ? "rotate-180" : ""}`} />
                        </button>

                        <AnimatePresence>
                          {openDrop === item.name && (
                            <motion.div
                              variants={dropVariants} initial="hidden" animate="show" exit="exit"
                              className="absolute left-1/2 -translate-x-1/2 top-[calc(100%+8px)] z-50 w-[880px] xl:w-[960px]"
                            >
                              <GlassPanel className="rounded-2xl overflow-hidden">
                                <div className="grid grid-cols-5 divide-x divide-white/60">
                                  {/* Promo */}
                                  <div className="relative col-span-1 min-h-[300px] overflow-hidden">
                                    <Image src="/assets/expertlearningimg.jpg" alt="Resources" fill className="object-cover" />
                                    <div className="absolute inset-0 bg-gradient-to-t from-violet-900/90 via-violet-800/50 to-transparent" />
                                    <div className="relative z-10 h-full flex flex-col justify-between p-4">
                                      <div>
                                        <div className="w-8 h-8 rounded-xl bg-white/20 backdrop-blur flex items-center justify-center mb-3">
                                          <BookOpen className="w-4 h-4 text-white" />
                                        </div>
                                        <h3 className="text-sm font-bold text-white mb-1.5">Free Learning Resources</h3>
                                        <p className="text-xs text-white/80 mb-3 leading-relaxed">1000+ materials, tests & tools — completely free</p>
                                        <div className="space-y-1.5 mb-3">
                                          {["1000+ Practice Questions", "Video Tutorials", "Active Community"].map(f => (
                                            <div key={f} className="flex items-center gap-2 text-xs text-white">
                                              <span className="w-4 h-4 rounded-full bg-yellow-400 flex items-center justify-center text-[10px] font-bold text-gray-800 flex-shrink-0">★</span>
                                              {f}
                                            </div>
                                          ))}
                                        </div>
                                      </div>
                                      <Link href="/resources">
                                        <div className="w-full py-2 rounded-xl bg-white text-violet-600 text-xs font-semibold hover:bg-violet-50 transition-colors text-center cursor-pointer">
                                          Explore All Resources →
                                        </div>
                                      </Link>
                                    </div>
                                  </div>

                                  {/* Sections */}
                                  {item.sections.map((sec, i) => (
                                    <div key={i} className="p-3.5 bg-white/40">
                                      <div className="flex items-center gap-1.5 mb-2.5">
                                        <sec.icon className="w-3.5 h-3.5 text-blue-500 flex-shrink-0" />
                                        <span className="text-[11px] font-bold uppercase tracking-wider text-blue-600">{sec.title}</span>
                                      </div>
                                      <div className="space-y-0.5">
                                        {sec.items.map((sub) => (
                                          <Link key={sub.name} href={sub.href}>
                                            <div className="flex items-center justify-between gap-2 px-2 py-1.5 rounded-lg hover:bg-white/80 transition-all group cursor-pointer">
                                              <span className="text-xs font-medium text-gray-700 group-hover:text-blue-600 leading-tight">{sub.name}</span>
                                              {sub.badge && (
                                                <span className={`text-[10px] px-1.5 py-0.5 rounded-full font-semibold flex-shrink-0 ${sub.bc}`}>{sub.badge}</span>
                                              )}
                                            </div>
                                          </Link>
                                        ))}
                                      </div>
                                    </div>
                                  ))}
                                </div>

                                {/* Bottom bar */}
                                <div className="border-t border-white/50 bg-gradient-to-r from-amber-50/80 to-orange-50/80 px-4 py-2.5 flex flex-wrap items-center justify-between gap-4">
                                  <div className="flex items-center gap-3">
                                    <div>
                                      <p className="text-xs font-bold text-gray-800">French Level Calculator</p>
                                      <p className="text-[11px] text-gray-500">Test your current level for free</p>
                                    </div>
                                    <Link href="/frenchcalculator">
                                      <span className="text-xs text-blue-600 font-semibold hover:underline cursor-pointer">Try Free →</span>
                                    </Link>
                                  </div>
                                  <div className="flex items-center gap-3 pl-4 border-l border-amber-200">
                                    <div>
                                      <p className="text-xs font-bold text-gray-800">Expert Consultation</p>
                                      <p className="text-[11px] text-gray-500">Get personalised advice</p>
                                    </div>
                                    <button
                                      onClick={() => setIsFormOpen(true)}
                                      className="px-3 py-1.5 rounded-lg bg-blue-600 text-white text-xs font-semibold hover:bg-blue-700 transition-colors whitespace-nowrap"
                                    >
                                      Book Free →
                                    </button>
                                  </div>
                                </div>
                              </GlassPanel>
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </div>
                    );
                  }

                  if (item.dropdown) {
                    return (
                      <div
                        key={item.name}
                        className="relative"
                        onMouseEnter={() => setOpenDrop(item.name)}
                        onMouseLeave={() => setOpenDrop(null)}
                      >
                        <button className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-gray-700 hover:text-blue-600 hover:bg-blue-50/60 font-medium text-[13px] xl:text-sm transition-all">
                          {item.name}
                          <ChevronDown className={`w-3.5 h-3.5 transition-transform duration-200 ${openDrop === item.name ? "rotate-180" : ""}`} />
                        </button>
                        <AnimatePresence>
                          {openDrop === item.name && (
                            <motion.div
                              variants={dropVariants} initial="hidden" animate="show" exit="exit"
                              className="absolute right-0 top-[calc(100%+8px)] z-50"
                            >
                              <GlassPanel className="rounded-xl py-1.5 min-w-[190px]">
                                {item.dropdown.map((sub) => (
                                  <Link key={sub.name} href={sub.href}>
                                    <div className="px-3.5 py-2 text-xs font-medium text-gray-700 hover:text-blue-600 hover:bg-blue-50/60 transition-all cursor-pointer rounded-lg mx-1">
                                      {sub.name}
                                    </div>
                                  </Link>
                                ))}
                              </GlassPanel>
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </div>
                    );
                  }

                  return (
                    <NavLink key={item.name} href={item.href}>
                      <span className="px-2.5 py-1.5 inline-block">{item.name}</span>
                    </NavLink>
                  );
                })}

                {/* CTA */}
                <Link href="/login">
                  <motion.button
                    whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}
                    className="ml-2 px-4 py-2 rounded-xl bg-gradient-to-r from-blue-500 to-indigo-500 hover:from-blue-600 hover:to-indigo-600 text-white text-xs xl:text-sm font-semibold shadow-md shadow-blue-200 transition-all"
                  >
                    Login
                  </motion.button>
                </Link>
              </div>

              {/* ── MOBILE burger ───────────────────────────────────── */}
              <button
                type="button"
                className="lg:hidden relative z-50 w-10 h-10 flex items-center justify-center rounded-xl hover:bg-white/60 active:bg-white/80 transition-colors"
                onClick={(e) => { e.stopPropagation(); setMobileOpen((v) => !v); }}
                aria-label="Toggle menu"
              >
                <AnimatePresence mode="wait" initial={false}>
                  {mobileOpen
                    ? <motion.div key="x" initial={{ rotate: -90, opacity: 0 }} animate={{ rotate: 0, opacity: 1 }} exit={{ rotate: 90, opacity: 0 }} transition={{ duration: 0.15 }}><X className="w-5 h-5 text-gray-700" /></motion.div>
                    : <motion.div key="m" initial={{ rotate: 90, opacity: 0 }} animate={{ rotate: 0, opacity: 1 }} exit={{ rotate: -90, opacity: 0 }} transition={{ duration: 0.15 }}><Menu className="w-5 h-5 text-gray-700" /></motion.div>
                  }
                </AnimatePresence>
              </button>
            </div>

            {/* ─────────────────────────────────────────────────────────
                MOBILE MENU
                Renders below the top bar, inside the same rounded card.
                Uses independent MobileAccordion components so each
                section manages its own open/closed state cleanly.
            ───────────────────────────────────────────────────────── */}
            <AnimatePresence>
              {mobileOpen && (
                <motion.div
                  key="mobile-menu"
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  exit={{ opacity: 0, height: 0 }}
                  transition={{ duration: 0.28, ease: [0.4, 0, 0.2, 1] }}
                  className="lg:hidden"
                  style={{ overflow: "hidden" }}
                >
                  {/* Scrollable inner container — takes up to 80vh so content is always reachable */}
                  <div
                    className="border-t border-white/40 mt-1"
                    style={{ maxHeight: "80vh", overflowY: "auto", WebkitOverflowScrolling: "touch" }}
                  >
                    <div className="px-2 py-3 space-y-1">
                      {navItems.map((item) => (
                        <MobileAccordion
                          key={item.name}
                          item={item}
                          onClose={closeMobile}
                          onOpenConsult={() => setIsFormOpen(true)}
                        />
                      ))}

                      {/* Login CTA */}
                      <div className="pt-2 pb-1 px-1">
                        <Link href="/login" onClick={closeMobile}>
                          <motion.div
                            whileTap={{ scale: 0.97 }}
                            className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-blue-500 to-indigo-500 text-white font-semibold text-[15px] shadow-lg shadow-blue-200/60 text-center min-h-[52px] flex items-center justify-center"
                          >
                            Login
                          </motion.div>
                        </Link>
                      </div>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </nav>
        </div>
      </header>

      {ConsultForm}
    </>
  );
}