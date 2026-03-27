"use client";

import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Image from "next/image";
import {
  Globe,
  BookOpen,
  Award,
  Coins,
  CheckCircle,
  TrendingUp,
  Users,
  MessageCircle,
  Target,
  Zap,
  ChevronRight,
  ChevronDown,
  ArrowRight,
  Trophy,
  Sparkles,
  X,
  Star,
  Gift,
  Briefcase,
  Heart,
  Share2,
  DollarSign,
  Calendar,
  Shield,
  Rocket
} from "lucide-react";
import BrandAmbassadorsForm from "../PopUpForm/Brand_Ambassadors_Form";

// MLG Brand Color System
const theme = {
  primary: "from-blue-600 via-indigo-600 to-purple-600",
  secondary: "from-purple-600 to-pink-600",
  bgLight: "from-gray-50 via-blue-50 to-purple-50",
  bgPurple: "from-purple-50 via-indigo-50 to-blue-50",
};

// Enhanced Ambassadors Data with more details
const ambassadors = [
  {
    name: "Priya Sharma",
    university: "Delhi University",
    country: "India",
    flag: "🇮🇳",
    image: "https://api.dicebear.com/7.x/avataaars/svg?seed=Priya",
    referrals: 45,
    tier: "Elite"
  },
  {
    name: "James Wilson",
    university: "Oxford University",
    country: "UK",
    flag: "🇬🇧",
    image: "https://api.dicebear.com/7.x/avataaars/svg?seed=James",
    referrals: 32,
    tier: "Pro"
  },
  {
    name: "Maria Garcia",
    university: "Barcelona University",
    country: "Spain",
    flag: "🇪🇸",
    image: "https://api.dicebear.com/7.x/avataaars/svg?seed=Maria",
    referrals: 28,
    tier: "Pro"
  },
  {
    name: "Yuki Tanaka",
    university: "Tokyo University",
    country: "Japan",
    flag: "🇯🇵",
    image: "https://api.dicebear.com/7.x/avataaars/svg?seed=Yuki",
    referrals: 52,
    tier: "Elite"
  },
  {
    name: "Sarah Ahmed",
    university: "American University",
    country: "UAE",
    flag: "🇦🇪",
    image: "https://api.dicebear.com/7.x/avataaars/svg?seed=Sarah",
    referrals: 19,
    tier: "Starter"
  },
  {
    name: "Lucas Silva",
    university: "São Paulo University",
    country: "Brazil",
    flag: "🇧🇷",
    image: "https://api.dicebear.com/7.x/avataaars/svg?seed=Lucas",
    referrals: 38,
    tier: "Pro"
  }
];

const GradientText = ({ children }) => (
  <span className={`bg-gradient-to-r ${theme.primary} bg-clip-text text-transparent font-bold`}>
    {children}
  </span>
);

const Button = ({ children, href, variant = "primary", icon: Icon, onClick, className = "" }) => {
  const baseClassName = `inline-flex items-center gap-2 px-6 sm:px-8 py-3 sm:py-4 rounded-full font-semibold transition-all cursor-pointer text-sm sm:text-base ${
    variant === "primary"
      ? `bg-gradient-to-r ${theme.primary} text-white shadow-lg hover:shadow-xl hover:-translate-y-0.5 active:scale-95`
      : "bg-white text-indigo-600 border-2 border-indigo-600 hover:bg-indigo-50 active:scale-95"
  } ${className}`;

  if (onClick) {
    return (
      <button onClick={onClick} className={baseClassName} type="button">
        {children}
        {Icon && <Icon className="w-5 h-5" />}
      </button>
    );
  }

  return (
    <a
      href={href}
      target={href?.startsWith("http") ? "_blank" : undefined}
      rel={href?.startsWith("http") ? "noopener noreferrer" : undefined}
      className={baseClassName}
    >
      {children}
      {Icon && <Icon className="w-5 h-5" />}
    </a>
  );
};

// Professional Hero Section with Left/Right Cards
const HeroAbout = ({ onApplyClick }) => (
  <section className={`relative min-h-screen flex items-center justify-center overflow-hidden bg-gradient-to-br ${theme.primary}`}>
    {/* Animated Background */}
    <div className="absolute inset-0 opacity-10">
      <div className="absolute inset-0" style={{
        backgroundImage: `radial-gradient(circle at 2px 2px, white 1px, transparent 0)`,
        backgroundSize: '40px 40px'
      }} />
    </div>

    {/* Floating Orbs */}
    <div className="absolute top-20 left-10 w-72 h-72 bg-blue-400/20 rounded-full blur-3xl animate-pulse"></div>
    <div className="absolute bottom-20 right-10 w-96 h-96 bg-purple-400/20 rounded-full blur-3xl animate-pulse delay-1000"></div>

    <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-20">
      {/* Badge */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="text-center mb-8"
      >
        <div className="inline-flex items-center gap-2 bg-white/20 backdrop-blur-md px-5 py-2.5 rounded-full border border-white/30">
          <Sparkles className="w-4 h-4 text-yellow-300" />
          <span className="text-white font-medium text-sm sm:text-base">Open for Students & Creators Worldwide</span>
        </div>
      </motion.div>

      {/* Main Title */}
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.6, delay: 0.1 }}
        className="text-center mb-12"
      >
        <h1 className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-bold text-white mb-6 leading-tight px-4">
          Become an MLG<br className="hidden sm:block" /> <span className="bg-gradient-to-r from-yellow-300 to-yellow-100 bg-clip-text text-transparent">Ambassador</span>
        </h1>
        <p className="text-lg sm:text-xl md:text-2xl text-white/90 mb-8 max-w-3xl mx-auto leading-relaxed px-4">
          Join our global community. Earn rewards, build your brand, and help people worldwide learn languages.
        </p>
        <div className="flex flex-col sm:flex-row gap-4 justify-center items-center px-4">
          <Button onClick={onApplyClick} className="w-full sm:w-auto">
            Apply Now - It's Free
            <Rocket className="w-5 h-5" />
          </Button>
          <Button 
            href="https://wa.me/+919910911940?text=Hi!%20I'm%20interested%20in%20the%20MLG%20Ambassador%20Program"
            variant="secondary"
            icon={MessageCircle}
            className="w-full sm:w-auto"
          >
            WhatsApp Us
          </Button>
        </div>
      </motion.div>

      {/* Left/Right Cards Layout */}
      <div className="grid lg:grid-cols-2 gap-6 lg:gap-8 max-w-6xl mx-auto mt-16">
        {/* LEFT CARD - Benefits & Features */}
        <motion.div
          initial={{ opacity: 0, x: -50 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.3, duration: 0.6 }}
          className="bg-white/10 backdrop-blur-xl rounded-3xl p-6 sm:p-8 border border-white/20 shadow-2xl"
        >
          <div className="flex items-center gap-3 mb-6">
            <div className="w-12 h-12 bg-gradient-to-br from-yellow-400 to-orange-500 rounded-xl flex items-center justify-center">
              <Star className="w-6 h-6 text-white" />
            </div>
            <h3 className="text-2xl sm:text-3xl font-bold text-white">Why Join Us?</h3>
          </div>
          
          <div className="space-y-4">
            {[
              { icon: Coins, text: "Earn ₹300-500+ per enrollment", color: "from-green-400 to-emerald-500" },
              { icon: Award, text: "Get official MLG certification", color: "from-blue-400 to-indigo-500" },
              { icon: TrendingUp, text: "Build your personal brand", color: "from-purple-400 to-pink-500" },
              { icon: Gift, text: "Exclusive perks & bonuses", color: "from-yellow-400 to-orange-500" },
            ].map((item, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.4 + i * 0.1 }}
                className="flex items-center gap-4 p-3 rounded-xl bg-white/5 hover:bg-white/10 transition-all"
              >
                <div className={`w-10 h-10 bg-gradient-to-br ${item.color} rounded-lg flex items-center justify-center flex-shrink-0`}>
                  <item.icon className="w-5 h-5 text-white" />
                </div>
                <p className="text-white font-medium text-sm sm:text-base">{item.text}</p>
              </motion.div>
            ))}
          </div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.8 }}
            className="mt-6 pt-6 border-t border-white/20"
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-white/70 text-sm">Monthly Potential</p>
                <p className="text-3xl font-bold text-white">₹9,000+</p>
              </div>
              <Trophy className="w-12 h-12 text-yellow-300" />
            </div>
          </motion.div>
        </motion.div>

        {/* RIGHT CARD - Stats & Impact */}
        <motion.div
          initial={{ opacity: 0, x: 50 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.4, duration: 0.6 }}
          className="bg-white/10 backdrop-blur-xl rounded-3xl p-6 sm:p-8 border border-white/20 shadow-2xl"
        >
          <div className="flex items-center gap-3 mb-6">
            <div className="w-12 h-12 bg-gradient-to-br from-blue-400 to-purple-500 rounded-xl flex items-center justify-center">
              <Globe className="w-6 h-6 text-white" />
            </div>
            <h3 className="text-2xl sm:text-3xl font-bold text-white">Our Impact</h3>
          </div>

          <div className="grid grid-cols-2 gap-4 mb-6">
            {[
              { value: "5000+", label: "Learners", icon: Users },
              { value: "30+", label: "Ambassadors", icon: Heart },
              { value: "25+", label: "Languages", icon: Globe },
              { value: "98%", label: "Satisfaction", icon: Star },
            ].map((stat, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.5 + i * 0.1 }}
                className="bg-white/5 rounded-xl p-4 text-center hover:bg-white/10 transition-all"
              >
                <stat.icon className="w-6 h-6 text-white/80 mx-auto mb-2" />
                <div className="text-2xl sm:text-3xl font-bold text-white mb-1">{stat.value}</div>
                <div className="text-white/70 text-xs sm:text-sm">{stat.label}</div>
              </motion.div>
            ))}
          </div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.9 }}
            className="bg-gradient-to-r from-yellow-400/20 to-orange-500/20 rounded-xl p-4 border border-yellow-300/30"
          >
            <div className="flex items-center gap-3">
              <Zap className="w-6 h-6 text-yellow-300" />
              <div>
                <p className="text-white font-semibold text-sm">Fast Track Application</p>
                <p className="text-white/80 text-xs">Get approved within 3 days</p>
              </div>
            </div>
          </motion.div>
        </motion.div>
      </div>
    </div>
  </section>
);

// Tree-like Ambassador Network Visualization
const AmbassadorTree = () => {
  const [hoveredIndex, setHoveredIndex] = useState(null);

  return (
    <section className="py-20 bg-white relative overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-b from-transparent via-blue-50/30 to-transparent"></div>
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="text-center mb-16">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="inline-flex items-center gap-2 bg-gradient-to-r from-blue-100 to-purple-100 px-4 py-2 rounded-full mb-6"
          >
            <Users className="w-5 h-5 text-indigo-600" />
            <span className="text-indigo-700 font-semibold">Global Ambassador Network</span>
          </motion.div>
          
          <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold mb-4 text-gray-900">
            Join Our Growing <GradientText>Community</GradientText>
          </h2>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto">
            Connect with ambassadors from around the world and grow together
          </p>
        </div>

        {/* Tree Visualization */}
        <div className="relative">
          {/* Central Hub (MLG) */}
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            className="relative mx-auto w-32 h-32 mb-12 z-20"
          >
            <div className="absolute inset-0 bg-gradient-to-br from-blue-600 via-indigo-600 to-purple-600 rounded-full shadow-2xl flex items-center justify-center">
              <div className="text-center">
                <Globe className="w-12 h-12 text-white mx-auto mb-1" />
                <span className="text-white font-bold text-xs">MLG</span>
              </div>
            </div>
            {/* Pulse Animation */}
            <div className="absolute inset-0 bg-gradient-to-br from-blue-600 to-purple-600 rounded-full animate-ping opacity-20"></div>
          </motion.div>

          {/* Tree Branches - Ambassador Cards */}
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4 sm:gap-6 relative">
            {/* Connection Lines (SVG) */}
            <svg className="absolute inset-0 w-full h-full pointer-events-none z-10" style={{ minHeight: '400px' }}>
              {ambassadors.map((_, i) => {
                const angle = (i * 360) / ambassadors.length;
                const radius = 150;
                const centerX = 50;
                const centerY = 50;
                const x = centerX + (radius * Math.cos((angle - 90) * Math.PI / 180));
                const y = centerY + (radius * Math.sin((angle - 90) * Math.PI / 180));
                
                return (
                  <motion.line
                    key={i}
                    initial={{ pathLength: 0 }}
                    whileInView={{ pathLength: 1 }}
                    viewport={{ once: true }}
                    transition={{ duration: 1, delay: i * 0.1 }}
                    x1={`${centerX}%`}
                    y1={`${centerY}%`}
                    x2={`${x}%`}
                    y2={`${y}%`}
                    stroke="url(#gradient)"
                    strokeWidth="2"
                    strokeDasharray="5,5"
                    opacity="0.3"
                  />
                );
              })}
              <defs>
                <linearGradient id="gradient" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#3b82f6" />
                  <stop offset="100%" stopColor="#8b5cf6" />
                </linearGradient>
              </defs>
            </svg>

            {ambassadors.map((ambassador, i) => {
              const tierColors = {
                Elite: "from-yellow-400 to-orange-500",
                Pro: "from-blue-400 to-indigo-500",
                Starter: "from-green-400 to-emerald-500"
              };

              return (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, scale: 0.8, y: 50 }}
                  whileInView={{ opacity: 1, scale: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.15, type: "spring", stiffness: 100 }}
                  onMouseEnter={() => setHoveredIndex(i)}
                  onMouseLeave={() => setHoveredIndex(null)}
                  className="relative z-20"
                >
                  <motion.div
                    whileHover={{ scale: 1.05, y: -5 }}
                    className={`bg-white rounded-2xl p-4 sm:p-5 border-2 ${
                      hoveredIndex === i 
                        ? 'border-indigo-500 shadow-xl' 
                        : 'border-gray-200'
                    } transition-all cursor-pointer relative overflow-hidden group`}
                  >
                    {/* Tier Badge */}
                    <div className={`absolute top-2 right-2 bg-gradient-to-r ${tierColors[ambassador.tier]} text-white text-xs font-bold px-2 py-1 rounded-full z-10`}>
                      {ambassador.tier}
                    </div>

                    {/* Flag */}
                    <div className="text-4xl mb-3 text-center">{ambassador.flag}</div>
                    
                    {/* Avatar */}
                    <div className="w-20 h-20 rounded-full mx-auto mb-3 overflow-hidden bg-gradient-to-br from-blue-100 to-purple-100 border-4 border-white shadow-lg group-hover:border-indigo-300 transition-all">
                      <img 
                        src={ambassador.image} 
                        alt={ambassador.name} 
                        className="w-full h-full object-cover" 
                      />
                    </div>
                    
                    {/* Info */}
                    <div className="text-center">
                      <p className="font-bold text-sm sm:text-base text-gray-900 mb-1">{ambassador.name}</p>
                      <p className="text-xs text-gray-500 mb-2">{ambassador.country}</p>
                      <div className="flex items-center justify-center gap-1 text-xs text-indigo-600">
                        <Users className="w-3 h-3" />
                        <span className="font-semibold">{ambassador.referrals} referrals</span>
                      </div>
                    </div>

                    {/* Hover Effect */}
                    <div className={`absolute inset-0 bg-gradient-to-br ${theme.primary} opacity-0 group-hover:opacity-5 transition-opacity rounded-2xl`}></div>
                  </motion.div>
                </motion.div>
              );
            })}
          </div>
        </div>

        {/* Join CTA */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mt-12"
        >
          <p className="text-gray-600 mb-4">Be the next branch in our growing tree</p>
          <div className="inline-flex items-center gap-2 bg-gradient-to-r from-blue-600 to-purple-600 text-white px-6 py-3 rounded-full font-semibold shadow-lg">
            <Sparkles className="w-5 h-5" />
            <span>Join 30+ Active Ambassadors</span>
          </div>
        </motion.div>
      </div>
    </section>
  );
};

// Stats Section
const Stats = () => {
  const stats = [
    { value: "5000+", label: "Active Learners", icon: Users, color: "from-blue-500 to-indigo-600" },
    { value: "25+", label: "Languages", icon: Globe, color: "from-purple-500 to-pink-600" },
    { value: "30+", label: "Ambassadors", icon: Heart, color: "from-pink-500 to-rose-600" },
    { value: "98%", label: "Satisfaction", icon: Star, color: "from-yellow-500 to-orange-600" }
  ];

  return (
    <section className="py-16 bg-gradient-to-br from-gray-50 to-blue-50">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6 sm:gap-8">
          {stats.map((stat, i) => (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
              className="text-center bg-white rounded-2xl p-6 shadow-lg hover:shadow-xl transition-shadow"
            >
              <div className={`w-12 h-12 bg-gradient-to-br ${stat.color} rounded-xl flex items-center justify-center mx-auto mb-4`}>
                <stat.icon className="w-6 h-6 text-white" />
              </div>
              <div className={`text-3xl sm:text-4xl md:text-5xl font-bold bg-gradient-to-r ${theme.primary} bg-clip-text text-transparent mb-2`}>
                {stat.value}
              </div>
              <div className="text-gray-600 text-sm sm:text-base font-medium">{stat.label}</div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};

// Benefits Section
const Benefits = () => {
  const benefits = [
    { 
      title: "Earn Commissions", 
      desc: "₹300-500+ per enrollment with monthly payouts", 
      icon: DollarSign,
      color: "from-green-500 to-emerald-600"
    },
    { 
      title: "Get Certified", 
      desc: "Official MLG certification to boost your resume", 
      icon: Award,
      color: "from-blue-500 to-indigo-600"
    },
    { 
      title: "Build Your Brand", 
      desc: "Grow as a recognized community leader", 
      icon: TrendingUp,
      color: "from-purple-500 to-pink-600"
    },
    { 
      title: "Exclusive Perks", 
      desc: "Free courses, early access, and special events", 
      icon: Gift,
      color: "from-yellow-500 to-orange-600"
    },
    { 
      title: "Recognition", 
      desc: "Featured as top performer in our community", 
      icon: Trophy,
      color: "from-rose-500 to-pink-600"
    },
    { 
      title: "Flexible Work", 
      desc: "Work on your own schedule, anywhere", 
      icon: Calendar,
      color: "from-indigo-500 to-blue-600"
    }
  ];

  return (
    <section className={`py-20 bg-gradient-to-br ${theme.bgLight}`}>
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold mb-4 text-gray-900">
            Why <GradientText>Join?</GradientText>
          </h2>
          <p className="text-lg sm:text-xl text-gray-600">
            Unlock rewards, recognition, and endless opportunities
          </p>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {benefits.map((benefit, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
              className="bg-white rounded-2xl p-6 border border-indigo-100 hover:shadow-xl transition-all group"
            >
              <div className={`w-14 h-14 bg-gradient-to-br ${benefit.color} rounded-xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform`}>
                <benefit.icon className="w-7 h-7 text-white" />
              </div>
              <h3 className="text-xl font-bold mb-2 text-gray-900">{benefit.title}</h3>
              <p className="text-gray-600 text-sm sm:text-base">{benefit.desc}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};

// How It Works
const HowItWorks = () => {
  const steps = [
    { title: "Apply Online", desc: "2-minute application", icon: Rocket },
    { title: "Get Resources", desc: "Toolkit & referral links", icon: Briefcase },
    { title: "Share", desc: "Promote to your network", icon: Share2 },
    { title: "Earn", desc: "Get paid per enrollment", icon: Coins },
    { title: "Unlock Bonuses", desc: "Hit milestones for perks", icon: Gift }
  ];

  return (
    <section className="py-20 bg-white">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold mb-4 text-gray-900">
            How It <GradientText>Works</GradientText>
          </h2>
          <p className="text-lg sm:text-xl text-gray-600">5 simple steps to start earning</p>
        </div>

        <div className="flex flex-col md:flex-row justify-between items-center gap-6 md:gap-4">
          {steps.map((step, i) => (
            <React.Fragment key={i}>
              <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                className="flex-1 text-center max-w-[200px]"
              >
                <div className={`w-20 h-20 bg-gradient-to-br ${theme.primary} rounded-2xl flex items-center justify-center text-white shadow-lg mx-auto mb-4 group-hover:scale-110 transition-transform`}>
                  <step.icon className="w-10 h-10" />
                </div>
                <div className="text-sm font-semibold text-indigo-600 mb-1">Step {i + 1}</div>
                <h3 className="font-bold text-lg mb-2 text-gray-900">{step.title}</h3>
                <p className="text-sm text-gray-600">{step.desc}</p>
              </motion.div>
              {i < steps.length - 1 && (
                <ArrowRight className="hidden md:block text-indigo-300 w-8 h-8 flex-shrink-0" />
              )}
            </React.Fragment>
          ))}
        </div>
      </div>
    </section>
  );
};

// Earnings Section
const Earnings = () => {
  const tiers = [
    { name: "Starter", rate: "₹300", referrals: "1-5 referrals", color: "from-green-500 to-emerald-600", icon: Rocket },
    { name: "Pro", rate: "₹400", referrals: "6-15 referrals", color: "from-blue-500 to-indigo-600", icon: TrendingUp },
    { name: "Elite", rate: "₹500+", referrals: "16+ referrals", color: "from-purple-500 to-pink-600", icon: Trophy }
  ];

  return (
    <section className={`py-20 bg-gradient-to-br ${theme.bgPurple}`}>
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold mb-4 text-gray-900">
            <GradientText>Earnings</GradientText> & Rewards
          </h2>
          <p className="text-lg sm:text-xl text-gray-600">Unlimited earning potential</p>
        </div>

        <div className="grid md:grid-cols-3 gap-6 mb-12">
          {tiers.map((tier, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
              className={`bg-white rounded-2xl p-8 text-center relative overflow-hidden ${
                i === 2 ? 'border-4 border-indigo-500 shadow-2xl md:scale-105' : 'border border-indigo-100 shadow-lg'
              }`}
            >
              {i === 2 && (
                <div className={`absolute top-4 right-4 bg-gradient-to-r ${theme.primary} text-white px-3 py-1 rounded-full text-xs font-semibold`}>
                  Most Popular
                </div>
              )}
              <div className={`w-16 h-16 bg-gradient-to-br ${tier.color} rounded-xl flex items-center justify-center mx-auto mb-4`}>
                <tier.icon className="w-8 h-8 text-white" />
              </div>
              <h3 className="text-2xl font-bold mb-4 text-gray-900">{tier.name}</h3>
              <div className={`text-5xl font-bold bg-gradient-to-r ${tier.color} bg-clip-text text-transparent mb-2`}>
                {tier.rate}
              </div>
              <p className="text-gray-600 mb-4">per enrollment</p>
              <p className="text-sm text-gray-500">{tier.referrals}</p>
            </motion.div>
          ))}
        </div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className={`bg-gradient-to-br ${theme.primary} rounded-3xl p-8 sm:p-12 text-white text-center shadow-2xl`}
        >
          <Trophy className="w-16 h-16 mx-auto mb-6" />
          <h3 className="text-2xl sm:text-3xl font-bold mb-4">Potential Monthly Income</h3>
          <div className="text-5xl sm:text-6xl font-bold mb-6">₹9,000+</div>
          <p className="text-lg sm:text-xl mb-8 opacity-90">
            Refer 20 learners monthly and unlock Elite bonuses
          </p>
          <div className="flex flex-wrap justify-center gap-3 sm:gap-4 text-sm">
            <span className="bg-white/20 px-4 sm:px-6 py-2 rounded-full backdrop-blur-sm">10 Referrals: Gift Pack</span>
            <span className="bg-white/20 px-4 sm:px-6 py-2 rounded-full backdrop-blur-sm">20 Referrals: Amazon Voucher</span>
            <span className="bg-white/20 px-4 sm:px-6 py-2 rounded-full backdrop-blur-sm">Top 5: Hall of Fame</span>
          </div>
        </motion.div>
      </div>
    </section>
  );
};

// FAQ Section
const FAQ = () => {
  const [openIndex, setOpenIndex] = useState(null);
  
  const faqs = [
    { q: "How do I apply?", a: "Click 'Apply Now' and fill the simple form. We'll review within 3 days." },
    { q: "Who can join?", a: "Anyone 16+, active on social media or in their community, passionate about languages." },
    { q: "How much can I earn?", a: "Unlimited! Earn ₹300-500+ per enrollment with bonuses as you grow." },
    { q: "When do I get paid?", a: "Monthly via UPI/Bank Transfer. Bonuses and gifts delivered to your address." },
    { q: "Is there any fee?", a: "No! The program is 100% free to join." },
    { q: "Can I quit anytime?", a: "Yes, participation is flexible with no obligations." }
  ];

  return (
    <section className="py-20 bg-white">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold mb-4 text-gray-900">
            <GradientText>FAQs</GradientText>
          </h2>
          <p className="text-lg sm:text-xl text-gray-600">Got questions? We've got answers</p>
        </div>

        <div className="space-y-4">
          {faqs.map((faq, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 10 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="bg-white rounded-2xl border-2 border-indigo-100 overflow-hidden hover:border-indigo-300 transition-colors"
            >
              <button
                onClick={() => setOpenIndex(openIndex === i ? null : i)}
                className="w-full px-6 py-5 flex items-center justify-between text-left hover:bg-gray-50 transition-colors"
              >
                <span className="font-semibold text-base sm:text-lg text-gray-900 pr-4">{faq.q}</span>
                <ChevronDown className={`w-5 h-5 text-indigo-600 transition-transform flex-shrink-0 ${openIndex === i ? 'rotate-180' : ''}`} />
              </button>
              <AnimatePresence>
                {openIndex === i && (
                  <motion.div
                    initial={{ height: 0 }}
                    animate={{ height: "auto" }}
                    exit={{ height: 0 }}
                    className="overflow-hidden"
                  >
                    <div className="px-6 pb-5 text-gray-600 border-t border-gray-100 pt-4">
                      {faq.a}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};

// Final CTA
const FinalCTA = ({ onApplyClick }) => (
  <section className={`py-20 bg-gradient-to-br ${theme.primary} relative overflow-hidden`}>
    <div className="absolute inset-0 opacity-10">
      <div className="absolute inset-0" style={{
        backgroundImage: `radial-gradient(circle at 2px 2px, white 1px, transparent 0)`,
        backgroundSize: '40px 40px'
      }} />
    </div>
    
    <div className="relative z-10 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center text-white">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
      >
        <h2 className="text-3xl sm:text-4xl md:text-6xl font-bold mb-6">
          Ready to Start Your Journey?
        </h2>
        <p className="text-lg sm:text-xl md:text-2xl mb-10 opacity-90">
          Join 30+ ambassadors earning while making an impact
        </p>
        
        <div className="flex flex-col sm:flex-row gap-4 justify-center mb-8">
          <Button onClick={onApplyClick} variant="secondary" className="w-full sm:w-auto">
            Apply Now - It's Free
            <Rocket className="w-5 h-5" />
          </Button>
          <a
            href="https://wa.me/919540555948?text=Hi!%20I'm%20interested%20in%20the%20MLG%20Ambassador%20Program"
            className="inline-flex items-center justify-center gap-2 px-6 sm:px-8 py-3 sm:py-4 rounded-full font-semibold bg-white/20 backdrop-blur-sm border-2 border-white hover:bg-white/30 transition-all text-sm sm:text-base w-full sm:w-auto"
          >
            <MessageCircle className="w-5 h-5" />
            WhatsApp Support
          </a>
        </div>

        <div className="flex flex-wrap justify-center gap-4 sm:gap-6 text-sm sm:text-base opacity-80">
          <span className="flex items-center gap-2">
            <CheckCircle className="w-4 h-4" />
            No Hidden Costs
          </span>
          <span className="flex items-center gap-2">
            <CheckCircle className="w-4 h-4" />
            Monthly Payouts
          </span>
          <span className="flex items-center gap-2">
            <CheckCircle className="w-4 h-4" />
            Free Certificate
          </span>
          <span className="flex items-center gap-2">
            <CheckCircle className="w-4 h-4" />
            Flexible Timing
          </span>
        </div>
      </motion.div>
    </div>
  </section>
);

export default function AmbassadorProgram() {
  const [showFormPopup, setShowFormPopup] = useState(false);

  return (
    <div className="min-h-screen bg-white">
      <HeroAbout onApplyClick={() => setShowFormPopup(true)} />
      <Stats />
      <AmbassadorTree />
      <Benefits />
      <HowItWorks />
      <Earnings />
      <FAQ />
      <FinalCTA onApplyClick={() => setShowFormPopup(true)} />

      {/* Brand Ambassadors Form Popup */}
      <AnimatePresence>
        {showFormPopup && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4"
            onClick={(e) => {
              if (e.target === e.currentTarget) {
                setShowFormPopup(false);
              }
            }}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              transition={{ type: "spring", damping: 25, stiffness: 300 }}
              className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full relative overflow-hidden max-h-[90vh] overflow-y-auto"
              onClick={(e) => e.stopPropagation()}
            >
              <button
                aria-label="Close"
                className="absolute top-4 right-4 z-10 w-8 h-8 flex items-center justify-center rounded-full bg-gray-100 hover:bg-gray-200 text-gray-600 hover:text-gray-800 transition-colors"
                onClick={() => setShowFormPopup(false)}
              >
                <X size={20} />
              </button>
              <div className="p-6 md:p-8">
                <BrandAmbassadorsForm />
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
