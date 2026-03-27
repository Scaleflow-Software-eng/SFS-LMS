"use client";
import React from "react";
import Image from "next/image";
import { motion } from "framer-motion";
import { 
  Globe, 
  Users, 
  Award, 
  BookOpen, 
  Target, 
  Lightbulb, 
  Heart, 
  Rocket, 
  Shield, 
  TrendingUp,
  GraduationCap,
  Languages,
  CheckCircle,
  Star,
  ArrowRight,
  Sparkles,
  Zap,
  Trophy,
  Clock,
  MapPin,
  Quote,
  PlayCircle
} from "lucide-react";

const HeroSection = () => (
  <div className="relative h-[550px] md:h-[700px] w-full mb-32 overflow-hidden rounded-3xl shadow-2xl border-4 border-white/20">
    <Image
      src="/assets/global_reach.jpg"
      alt="Students connecting globally"
      fill
      className="object-cover brightness-[0.7]"
    />
    <div className="absolute inset-0 bg-gradient-to-b from-black/70 via-black/60 to-black/70"></div>
    
    {/* Animated Background Elements */}
    <motion.div 
      className="absolute inset-0"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 1 }}
    >
      <motion.div
        animate={{ 
          scale: [1, 1.2, 1],
          opacity: [0.3, 0.5, 0.3]
        }}
        transition={{ duration: 8, repeat: Infinity }}
        className="absolute top-20 right-20 w-64 h-64 bg-indigo-500/20 rounded-full blur-3xl"
      />
      <motion.div
        animate={{ 
          scale: [1, 1.3, 1],
          opacity: [0.3, 0.5, 0.3]
        }}
        transition={{ duration: 10, repeat: Infinity, delay: 2 }}
        className="absolute bottom-20 left-20 w-80 h-80 bg-purple-500/20 rounded-full blur-3xl"
      />
    </motion.div>

    <div className="absolute inset-0 flex flex-col items-center justify-center text-center px-6 z-10">
      <motion.div
        className="mb-8"
        initial={{ opacity: 0, scale: 0.8, rotate: -180 }}
        animate={{ opacity: 1, scale: 1, rotate: 0 }}
        transition={{ duration: 0.8, type: "spring" }}
      >
        <div className="relative">
          <div className="w-24 h-24 md:w-32 md:h-32 mx-auto rounded-3xl bg-gradient-to-br from-indigo-500 via-purple-600 to-pink-600 flex items-center justify-center shadow-2xl ring-4 ring-white/20">
            <Globe className="w-12 h-12 md:w-16 md:h-16 text-white" />
          </div>
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
            className="absolute inset-0 rounded-3xl border-4 border-white/30"
          />
        </div>
      </motion.div>
      
      <motion.h1
        className="text-5xl md:text-7xl lg:text-8xl font-extrabold text-white mb-8 tracking-tight drop-shadow-2xl"
        initial={{ opacity: 0, y: -30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, delay: 0.2 }}
      >
        About{" "}
        <span className="bg-gradient-to-r from-yellow-300 via-pink-300 to-purple-300 bg-clip-text text-transparent animate-pulse">
          My Language Guru
        </span>
      </motion.h1>
      
      <motion.p
        className="text-xl md:text-2xl lg:text-3xl text-gray-100 max-w-4xl leading-relaxed mb-12 font-light"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4, duration: 0.8 }}
      >
        Empowering individuals to connect with the world through language.
        <br />
        <span className="text-indigo-200 font-medium">We make learning engaging, accessible, and effective for everyone.</span>
      </motion.p>
      
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.6 }}
        className="flex flex-col sm:flex-row gap-4"
      >
        <motion.a
          href="/signup"
          className="group px-8 py-4 rounded-2xl bg-gradient-to-r from-indigo-500 via-purple-600 to-pink-600 hover:from-indigo-600 hover:via-purple-700 hover:to-pink-700 text-white font-bold text-lg shadow-2xl hover:shadow-indigo-500/50 transition-all flex items-center justify-center gap-3 relative overflow-hidden"
          whileHover={{ scale: 1.05, y: -2 }}
          whileTap={{ scale: 0.95 }}
        >
          <span className="relative z-10 flex items-center gap-2">
            <Sparkles className="w-5 h-5" />
            Join Us Today
          </span>
          <ArrowRight className="w-5 h-5 relative z-10 group-hover:translate-x-1 transition-transform" />
          <motion.div
            className="absolute inset-0 bg-gradient-to-r from-white/0 via-white/20 to-white/0"
            initial={{ x: "-100%" }}
            whileHover={{ x: "100%" }}
            transition={{ duration: 0.6 }}
          />
        </motion.a>
        
        {/* <motion.a
          href="/courses"
          className="px-8 py-4 rounded-2xl bg-white/10 backdrop-blur-md border-2 border-white/30 hover:bg-white/20 text-white font-bold text-lg shadow-xl hover:shadow-2xl transition-all flex items-center justify-center gap-3"
          whileHover={{ scale: 1.05, y: -2 }}
          whileTap={{ scale: 0.95 }}
        >
          <BookOpen className="w-5 h-5" />
          Explore Courses
        </motion.a> */}
      </motion.div>
    </div>
  </div>
);

const StatsSection = () => {
  const stats = [
    { number: "5K+", label: "Active Students", icon: Users, color: "from-blue-500 to-blue-600", delay: 0 },
    { number: "80+", label: "C2 Certified Tutors", icon: GraduationCap, color: "from-purple-500 to-purple-600", delay: 0.1 },
    { number: "12+", label: "Languages", icon: Languages, color: "from-indigo-500 to-indigo-600", delay: 0.2 },
    { number: "98%", label: "Success Rate", icon: TrendingUp, color: "from-green-500 to-emerald-600", delay: 0.3 },
  ];

  return (
    <motion.div
      className="mb-32"
      initial={{ opacity: 0 }}
      whileInView={{ opacity: 1 }}
      viewport={{ once: true }}
      transition={{ duration: 0.8 }}
    >
      <motion.div
        className="text-center mb-12"
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
      >
        <div className="inline-flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-indigo-100 to-purple-100 rounded-full mb-4">
          <Trophy className="w-5 h-5 text-indigo-600" />
          <span className="text-indigo-700 font-bold text-sm">Our Impact</span>
        </div>
        <h2 className="text-4xl md:text-5xl font-extrabold text-gray-900 mb-4">
          Numbers That <span className="bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">Speak</span>
        </h2>
      </motion.div>
      
      <div className="grid grid-cols-2 md:grid-cols-4 gap-6 md:gap-8">
        {stats.map((stat, index) => {
          const Icon = stat.icon;
          return (
            <motion.div
              key={index}
              className="group relative bg-white rounded-3xl p-8 shadow-xl border-2 border-gray-100 hover:border-indigo-200 hover:shadow-2xl transition-all overflow-hidden"
              initial={{ opacity: 0, y: 30, scale: 0.9 }}
              whileInView={{ opacity: 1, y: 0, scale: 1 }}
              viewport={{ once: true }}
              transition={{ delay: stat.delay, duration: 0.6, type: "spring" }}
              whileHover={{ scale: 1.05, y: -8 }}
            >
              <div className={`absolute top-0 right-0 w-32 h-32 bg-gradient-to-br ${stat.color} opacity-10 rounded-full blur-2xl group-hover:opacity-20 transition-opacity`}></div>
              
              <motion.div
                className={`relative w-16 h-16 rounded-2xl bg-gradient-to-br ${stat.color} flex items-center justify-center mb-6 shadow-lg group-hover:scale-110 group-hover:rotate-6 transition-transform`}
                whileHover={{ rotate: [0, -10, 10, -10, 0] }}
                transition={{ duration: 0.5 }}
              >
                <Icon className="w-8 h-8 text-white" />
              </motion.div>
              
              <motion.div
                className="text-4xl md:text-5xl font-extrabold text-gray-900 mb-2 bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 bg-clip-text text-transparent"
                initial={{ scale: 0 }}
                whileInView={{ scale: 1 }}
                viewport={{ once: true }}
                transition={{ delay: stat.delay + 0.2, type: "spring" }}
              >
                {stat.number}
              </motion.div>
              <div className="text-sm md:text-base text-gray-600 font-semibold">{stat.label}</div>
            </motion.div>
          );
        })}
      </div>
    </motion.div>
  );
};

const MissionVisionSection = () => {
  const sections = [
    {
      title: "Our Mission",
      description: "To provide accessible, high-quality language education that helps learners communicate, connect, and grow globally. We combine human expertise with smart technology to make learning simple, personalized, and fun.",
      icon: Target,
      gradient: "from-indigo-500 via-purple-500 to-pink-500",
      bgGradient: "from-indigo-50 via-purple-50 to-pink-50",
    },
    {
      title: "Our Vision",
      description: "A world where every learner has the power to communicate without limits. MyLanguageGuru envisions becoming a global leader in innovative and culturally inclusive language learning, breaking down barriers and fostering understanding across cultures.",
      icon: Globe,
      gradient: "from-blue-500 via-cyan-500 to-teal-500",
      bgGradient: "from-blue-50 via-cyan-50 to-teal-50",
    },
  ];

  return (
    <div className="mb-32 space-y-16">
      {sections.map((section, index) => {
        const Icon = section.icon;
        return (
          <motion.div
            key={index}
            className={`relative overflow-hidden rounded-3xl p-8 md:p-12 lg:p-16 bg-gradient-to-br ${section.bgGradient} shadow-2xl border-2 border-white/50`}
            initial={{ opacity: 0, x: index % 2 === 0 ? -50 : 50 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8 }}
          >
            <div className={`absolute top-0 right-0 w-96 h-96 bg-gradient-to-br ${section.gradient} opacity-10 rounded-full blur-3xl`}></div>
            
            <div className="relative grid md:grid-cols-2 gap-8 items-center">
              <motion.div
                className={`flex items-center justify-center w-32 h-32 md:w-40 md:h-40 rounded-3xl bg-gradient-to-br ${section.gradient} text-white shadow-2xl`}
                initial={{ scale: 0, rotate: -180 }}
                whileInView={{ scale: 1, rotate: 0 }}
                viewport={{ once: true }}
                transition={{ delay: 0.2, type: "spring" }}
                whileHover={{ scale: 1.1, rotate: 5 }}
              >
                <Icon className="w-16 h-16 md:w-20 md:h-20" />
              </motion.div>
              
              <div>
                <h2 className="text-4xl md:text-5xl font-extrabold text-gray-900 mb-6">
                  {section.title}
                </h2>
                <p className="text-lg md:text-xl text-gray-700 leading-relaxed">
                  {section.description}
                </p>
              </div>
            </div>
          </motion.div>
        );
      })}
    </div>
  );
};

const ValuesSection = () => {
  const values = [
    { 
      title: "Integrity", 
      description: "We uphold honesty and transparency in all we do, building trust with every interaction.", 
      icon: Shield,
      gradient: "from-blue-500 to-blue-600",
      delay: 0
    },
    { 
      title: "Excellence", 
      description: "We strive for outstanding quality and results in every course and interaction.", 
      icon: Award,
      gradient: "from-purple-500 to-purple-600",
      delay: 0.1
    },
    { 
      title: "Innovation", 
      description: "We embrace creativity and cutting-edge learning tools to enhance your journey.", 
      icon: Lightbulb,
      gradient: "from-yellow-500 to-orange-500",
      delay: 0.2
    },
    { 
      title: "Community", 
      description: "We believe in learning together and supporting one another on this journey.", 
      icon: Heart,
      gradient: "from-pink-500 to-rose-500",
      delay: 0.3
    },
    { 
      title: "Empowerment", 
      description: "We help students gain confidence through language mastery and cultural understanding.", 
      icon: Rocket,
      gradient: "from-indigo-500 to-purple-600",
      delay: 0.4
    },
  ];

  return (
    <motion.div
      className="mb-32"
      initial={{ opacity: 0 }}
      whileInView={{ opacity: 1 }}
      viewport={{ once: true }}
      transition={{ duration: 0.8 }}
    >
      <motion.div
        className="text-center mb-16"
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
      >
        <div className="inline-flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-purple-100 to-pink-100 rounded-full mb-4">
          <Heart className="w-5 h-5 text-purple-600" />
          <span className="text-purple-700 font-bold text-sm">What We Stand For</span>
        </div>
        <h2 className="text-4xl md:text-5xl lg:text-6xl font-extrabold text-gray-900 mb-4">
          Our <span className="bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 bg-clip-text text-transparent">Core Values</span>
        </h2>
        <p className="text-lg md:text-xl text-gray-600 max-w-2xl mx-auto">
          The principles that guide everything we do at My Language Guru
        </p>
      </motion.div>
      
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8">
        {values.map((value, index) => {
          const Icon = value.icon;
          return (
            <motion.div
              key={index}
              className="group relative bg-white rounded-3xl p-8 shadow-xl border-2 border-gray-100 hover:border-indigo-200 hover:shadow-2xl transition-all overflow-hidden"
              initial={{ opacity: 0, y: 30, scale: 0.95 }}
              whileInView={{ opacity: 1, y: 0, scale: 1 }}
              viewport={{ once: true }}
              transition={{ delay: value.delay, duration: 0.6 }}
              whileHover={{ scale: 1.03, y: -8 }}
            >
              <div className={`absolute top-0 right-0 w-40 h-40 bg-gradient-to-br ${value.gradient} opacity-10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2 group-hover:opacity-20 transition-opacity`}></div>
              
              <motion.div
                className={`relative w-20 h-20 rounded-2xl bg-gradient-to-br ${value.gradient} flex items-center justify-center mb-6 shadow-xl group-hover:scale-110 group-hover:rotate-6 transition-transform`}
                whileHover={{ rotate: [0, -10, 10, 0] }}
                transition={{ duration: 0.5 }}
              >
                <Icon className="w-10 h-10 text-white" />
              </motion.div>
              
              <h3 className="text-2xl font-bold mb-4 text-gray-900 group-hover:text-indigo-600 transition-colors">
                {value.title}
              </h3>
              <p className="text-gray-600 leading-relaxed relative z-10">
                {value.description}
              </p>
            </motion.div>
          );
        })}
      </div>
    </motion.div>
  );
};

const FounderSection = () => (
  <motion.div
    className="mb-32 relative"
    initial={{ opacity: 0 }}
    whileInView={{ opacity: 1 }}
    viewport={{ once: true }}
    transition={{ duration: 0.8 }}
  >
    <div className="relative overflow-hidden rounded-3xl p-8 md:p-12 lg:p-16 bg-gradient-to-br from-indigo-50 via-purple-50 to-pink-50 shadow-2xl border-2 border-white/50">
      {/* Decorative Background */}
      <div className="absolute inset-0">
        <div className="absolute top-0 right-0 w-96 h-96 bg-gradient-to-br from-indigo-200/30 to-purple-200/30 rounded-full blur-3xl"></div>
        <div className="absolute bottom-0 left-0 w-80 h-80 bg-gradient-to-br from-pink-200/30 to-rose-200/30 rounded-full blur-3xl"></div>
      </div>
      
      <div className="relative flex flex-col lg:flex-row items-center lg:items-start gap-12">
        <motion.div
          className="relative flex-shrink-0"
          initial={{ opacity: 0, scale: 0.8, rotate: -10 }}
          whileInView={{ opacity: 1, scale: 1, rotate: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8, type: "spring" }}
          whileHover={{ scale: 1.05 }}
        >
          <div className="relative w-72 h-72 lg:w-96 lg:h-96 rounded-3xl overflow-hidden shadow-2xl ring-4 ring-white">
            <Image
              src="/assets/founder.jpeg"
              alt="Founder Ashna Bansal"
              fill
              className="object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/30 via-transparent to-transparent"></div>
          </div>
          
          <motion.div
            className="absolute -bottom-6 -right-6 w-24 h-24 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-full flex items-center justify-center shadow-2xl"
            animate={{ rotate: [0, 10, -10, 0] }}
            transition={{ duration: 4, repeat: Infinity }}
          >
            <Award className="w-12 h-12 text-white" />
          </motion.div>
          
          <motion.div
            className="absolute -top-6 -left-6 w-20 h-20 bg-gradient-to-br from-pink-500 to-rose-600 rounded-full flex items-center justify-center shadow-xl"
            animate={{ scale: [1, 1.1, 1] }}
            transition={{ duration: 2, repeat: Infinity }}
          >
            <Star className="w-10 h-10 text-white fill-white" />
          </motion.div>
        </motion.div>
        
        <div className="flex-1 text-center lg:text-left">
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.2 }}
          >
            <div className="inline-flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-indigo-100 to-purple-100 rounded-full text-sm font-bold text-indigo-700 mb-6 shadow-md">
              <Trophy className="w-4 h-4" />
              Founder & CEO
            </div>
            
            <h2 className="text-4xl md:text-5xl lg:text-6xl font-extrabold text-gray-900 mb-4">
              Meet{" "}
              <span className="bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 bg-clip-text text-transparent">
                Ashna Bansal
              </span>
            </h2>
            
            <div className="flex items-center justify-center lg:justify-start gap-2 mb-6">
              {[...Array(5)].map((_, i) => (
                <Star key={i} className="w-5 h-5 text-yellow-500 fill-yellow-500" />
              ))}
              <span className="ml-2 text-gray-700 font-bold text-lg">15+ Years of Experience</span>
            </div>
            
            <p className="text-gray-700 leading-relaxed text-lg md:text-xl mb-8">
              Ashna Bansal is a passionate linguist and educator with over 15 years of
              experience in language teaching. Her vision for My Language Guru was born
              out of a desire to make learning personal, immersive, and truly global.
              Under her leadership, the platform continues to inspire students to
              break language barriers and connect cultures.
            </p>
            
            <div className="flex flex-wrap gap-3 justify-center lg:justify-start">
              {["Expert Linguist", "Global Educator", "Innovation Leader"].map((badge, i) => (
                <motion.div
                  key={i}
                  className="flex items-center gap-2 px-5 py-2.5 bg-white/90 backdrop-blur-sm rounded-full shadow-lg border border-gray-200"
                  initial={{ opacity: 0, scale: 0.8 }}
                  whileInView={{ opacity: 1, scale: 1 }}
                  viewport={{ once: true }}
                  transition={{ delay: 0.3 + i * 0.1 }}
                  whileHover={{ scale: 1.05 }}
                >
                  <CheckCircle className="w-5 h-5 text-green-600" />
                  <span className="text-sm font-semibold text-gray-700">{badge}</span>
                </motion.div>
              ))}
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  </motion.div>
);

const AchievementsSection = () => {
  const achievements = [
    { icon: Trophy, title: "Award-Winning Platform", description: "Recognized for excellence in online education", color: "from-yellow-500 to-orange-500" },
    { icon: Globe, title: "Global Reach", description: "Students from 25+ countries worldwide", color: "from-blue-500 to-cyan-500" },
    { icon: Zap, title: "Innovation Leader", description: "Cutting-edge technology in language learning", color: "from-purple-500 to-pink-500" },
    { icon: Users, title: "Community Driven", description: "5000+ active learners and growing", color: "from-indigo-500 to-purple-500" },
  ];

  return (
    <motion.div
      className="mb-32"
      initial={{ opacity: 0 }}
      whileInView={{ opacity: 1 }}
      viewport={{ once: true }}
      transition={{ duration: 0.8 }}
    >
      <motion.div
        className="text-center mb-16"
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
      >
        <div className="inline-flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-yellow-100 to-orange-100 rounded-full mb-4">
          <Award className="w-5 h-5 text-yellow-600" />
          <span className="text-yellow-700 font-bold text-sm">Our Achievements</span>
        </div>
        <h2 className="text-4xl md:text-5xl font-extrabold text-gray-900 mb-4">
          Milestones & <span className="bg-gradient-to-r from-yellow-600 to-orange-600 bg-clip-text text-transparent">Recognition</span>
        </h2>
      </motion.div>
      
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {achievements.map((achievement, index) => {
          const Icon = achievement.icon;
          return (
            <motion.div
              key={index}
              className="group relative bg-white rounded-3xl p-8 shadow-xl border-2 border-gray-100 hover:border-yellow-200 hover:shadow-2xl transition-all overflow-hidden"
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.1, duration: 0.6 }}
              whileHover={{ scale: 1.05, y: -8 }}
            >
              <div className={`absolute top-0 right-0 w-32 h-32 bg-gradient-to-br ${achievement.color} opacity-10 rounded-full blur-2xl group-hover:opacity-20 transition-opacity`}></div>
              
              <motion.div
                className={`relative w-16 h-16 rounded-2xl bg-gradient-to-br ${achievement.color} flex items-center justify-center mb-6 shadow-lg group-hover:scale-110 transition-transform`}
                whileHover={{ rotate: 360 }}
                transition={{ duration: 0.6 }}
              >
                <Icon className="w-8 h-8 text-white" />
              </motion.div>
              
              <h3 className="text-xl font-bold mb-3 text-gray-900 group-hover:text-indigo-600 transition-colors">
                {achievement.title}
              </h3>
              <p className="text-gray-600 text-sm leading-relaxed">
                {achievement.description}
              </p>
            </motion.div>
          );
        })}
      </div>
    </motion.div>
  );
};

const AboutPage = () => {
  return (
    <div className="relative bg-gradient-to-br from-blue-50 via-indigo-50 to-pink-50 min-h-screen overflow-hidden">
      {/* Enhanced Floating Ambient Circles */}
      <motion.div className="absolute inset-0 pointer-events-none overflow-hidden">
        <motion.div
          animate={{ 
            y: [0, 30, 0],
            scale: [1, 1.1, 1],
            opacity: [0.3, 0.5, 0.3]
          }}
          transition={{ duration: 12, repeat: Infinity }}
          className="absolute top-20 left-10 w-64 h-64 bg-indigo-200 rounded-full blur-3xl"
        />
        <motion.div
          animate={{ 
            y: [0, -30, 0],
            scale: [1, 1.2, 1],
            opacity: [0.3, 0.5, 0.3]
          }}
          transition={{ duration: 15, repeat: Infinity, delay: 2 }}
          className="absolute bottom-20 right-10 w-80 h-80 bg-purple-200 rounded-full blur-3xl"
        />
        <motion.div
          animate={{ 
            x: [0, 20, 0],
            y: [0, 20, 0],
            opacity: [0.2, 0.4, 0.2]
          }}
          transition={{ duration: 10, repeat: Infinity, delay: 1 }}
          className="absolute top-1/2 left-1/2 w-96 h-96 bg-pink-200 rounded-full blur-3xl -translate-x-1/2 -translate-y-1/2"
        />
      </motion.div>

      <div className="relative z-10 container mx-auto px-4 sm:px-6 lg:px-8 py-12 md:py-20 max-w-7xl">
        <HeroSection />
        
        <StatsSection />
        
        <MissionVisionSection />
        
        <ValuesSection />
        
        <FounderSection />
        
        <AchievementsSection />
        
        {/* Enhanced Call to Action Section */}
        <motion.div
          className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 p-12 md:p-16 lg:p-20 text-center shadow-2xl border-4 border-white/20"
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8 }}
        >
          <div className="absolute inset-0 bg-[url('/assets/global_reach.jpg')] opacity-10 bg-cover bg-center"></div>
          <div className="absolute inset-0 bg-gradient-to-r from-indigo-600/90 via-purple-600/90 to-pink-600/90"></div>
          
          {/* Animated Background Elements */}
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
            className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full blur-3xl"
          />
          <motion.div
            animate={{ rotate: -360 }}
            transition={{ duration: 25, repeat: Infinity, ease: "linear" }}
            className="absolute bottom-0 left-0 w-80 h-80 bg-white/10 rounded-full blur-3xl"
          />
          
          <div className="relative z-10">
            <motion.div
              initial={{ scale: 0 }}
              whileInView={{ scale: 1 }}
              viewport={{ once: true }}
              transition={{ delay: 0.2, type: "spring" }}
              className="inline-flex items-center gap-2 px-5 py-2.5 bg-white/20 backdrop-blur-md rounded-full mb-6 border border-white/30"
            >
              <Sparkles className="w-5 h-5 text-white" />
              <span className="font-bold text-white">Start Your Journey Today</span>
            </motion.div>
            
            <motion.h2
              className="text-4xl md:text-5xl lg:text-6xl font-extrabold text-white mb-6"
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.3 }}
            >
              Ready to Start Your Language Journey?
            </motion.h2>
            
            <motion.p
              className="text-xl md:text-2xl text-white/95 mb-10 max-w-3xl mx-auto leading-relaxed"
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.4 }}
            >
              Join <span className="font-bold text-white">5000+</span> successful students who are already learning and growing with My Language Guru
            </motion.p>
            
            <motion.div
              className="flex flex-col sm:flex-row gap-4 justify-center"
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.5 }}
            >
              <motion.a
                href="/signup"
                className="group px-10 py-5 rounded-2xl bg-white text-indigo-600 font-bold text-lg shadow-2xl hover:shadow-white/50 transition-all flex items-center justify-center gap-3 relative overflow-hidden"
                whileHover={{ scale: 1.05, y: -2 }}
                whileTap={{ scale: 0.95 }}
              >
                <span className="relative z-10 flex items-center gap-2">
                  <Zap className="w-5 h-5" />
                  Get Started Free
                </span>
                <ArrowRight className="w-5 h-5 relative z-10 group-hover:translate-x-1 transition-transform" />
                <motion.div
                  className="absolute inset-0 bg-gradient-to-r from-indigo-50 to-purple-50"
                  initial={{ x: "-100%" }}
                  whileHover={{ x: "100%" }}
                  transition={{ duration: 0.6 }}
                />
              </motion.a>
              
              <motion.a
                href="/courses"
                className="px-10 py-5 rounded-2xl bg-white/10 backdrop-blur-md border-2 border-white/30 hover:bg-white/20 text-white font-bold text-lg shadow-xl hover:shadow-2xl transition-all flex items-center justify-center gap-3"
                whileHover={{ scale: 1.05, y: -2 }}
                whileTap={{ scale: 0.95 }}
              >
                <BookOpen className="w-5 h-5" />
                Browse Courses
              </motion.a>
            </motion.div>
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default AboutPage;
