"use client";
import { 
  CheckCircle, 
  ArrowRight, 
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
  Target,
  Heart,
  Smile,
  Gamepad2,
  Music
} from "lucide-react";

interface KidsLandingPageProps {
  language: string;
  languageNative?: string;
  colorScheme?: "indigo" | "blue" | "green" | "red" | "purple" | "yellow";
  price?: string;
  courseType: "live" | "selfpaced";
}

const colorSchemes = {
  indigo: {
    light: "bg-indigo-50",
    border: "border-indigo-200",
    dark: "bg-indigo-600",
    darkHover: "hover:bg-indigo-700",
    text: "text-indigo-600",
    icon: "text-indigo-600",
  },
  blue: {
    light: "bg-blue-50",
    border: "border-blue-200",
    dark: "bg-blue-600",
    darkHover: "hover:bg-blue-700",
    text: "text-blue-600",
    icon: "text-blue-600",
  },
  green: {
    light: "bg-green-50",
    border: "border-green-200",
    dark: "bg-green-600",
    darkHover: "hover:bg-green-700",
    text: "text-green-600",
    icon: "text-green-600",
  },
  red: {
    light: "bg-red-50",
    border: "border-red-200",
    dark: "bg-red-600",
    darkHover: "hover:bg-red-700",
    text: "text-red-600",
    icon: "text-red-600",
  },
  purple: {
    light: "bg-purple-50",
    border: "border-purple-200",
    dark: "bg-purple-600",
    darkHover: "hover:bg-purple-700",
    text: "text-purple-600",
    icon: "text-purple-600",
  },
  yellow: {
    light: "bg-yellow-50",
    border: "border-yellow-200",
    dark: "bg-yellow-600",
    darkHover: "hover:bg-yellow-700",
    text: "text-yellow-600",
    icon: "text-yellow-600",
  },
};

export default function KidsLandingPage({ 
  language, 
  languageNative,
  colorScheme = "indigo",
  price,
  courseType
}: KidsLandingPageProps) {
  const colors = colorSchemes[colorScheme];
  const isLive = courseType === "live";
  const courseTypeText = isLive ? "Live Classes" : "Self-Paced Learning";
  
  const languageInfo: Record<string, { native: string; flag: string }> = {
    french: { native: "Français", flag: "🇫🇷" },
    german: { native: "Deutsch", flag: "🇩🇪" },
    spanish: { native: "Español", flag: "🇪🇸" },
    japanese: { native: "日本語", flag: "🇯🇵" },
    english: { native: "English", flag: "🇬🇧" },
    mandarin: { native: "中文", flag: "🇨🇳" },
  };

  const langInfo = languageInfo[language.toLowerCase()] || { native: languageNative || language, flag: "🌍" };

  return (
    <div className="bg-white text-gray-900 w-full">
      <section className="w-full min-h-screen flex items-center bg-white">
        <div className="max-w-7xl mx-auto px-6 py-12 w-full">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            
            <div className="space-y-6">
              <div className={`inline-flex items-center gap-2 ${colors.light} px-4 py-2 rounded-lg border ${colors.border}`}>
                <Heart className={`w-5 h-5 ${colors.icon}`} />
                <span className="text-gray-900 font-semibold text-sm">
                  Fun & Interactive {langInfo.flag} {language} for Kids
                </span>
              </div>

              <h1 className="text-5xl md:text-6xl font-bold text-gray-900 leading-tight">
                Learn {language} {langInfo.flag}
                <span className={`block ${colors.text} mt-2`}>The Fun Way!</span>
              </h1>

              <p className="text-xl text-gray-600 leading-relaxed">
                Make language learning exciting for your child! Our {courseTypeText.toLowerCase()} program uses games, 
                stories, songs, and interactive activities to help kids aged 5-15 learn {language} naturally and joyfully.
              </p>

              <div className="grid grid-cols-2 gap-4 py-6">
                {[
                  { icon: isLive ? Video : BookOpen, text: isLive ? "Live Classes" : "Self-Paced" },
                  { icon: Gamepad2, text: "Fun Games" },
                  { icon: Music, text: "Songs & Stories" },
                  { icon: Smile, text: "Age-Appropriate" },
                ].map((item, i) => (
                  <div key={i} className="flex items-center gap-3">
                    <div className={`w-10 h-10 ${colors.light} rounded-lg flex items-center justify-center flex-shrink-0`}>
                      <item.icon className={`w-5 h-5 ${colors.icon}`} />
                    </div>
                    <span className="text-gray-700 font-medium">{item.text}</span>
                  </div>
                ))}
              </div>

              <div className="flex flex-col sm:flex-row gap-4 pt-4">
                <a
                  href={`/courseEnrollment?courseId=kids-${language.toLowerCase()}-${courseType}&courseName=${encodeURIComponent(`${language} for Kids - ${courseTypeText}`)}`}
                  className={`inline-flex items-center justify-center gap-2 ${colors.dark} ${colors.darkHover} text-white text-lg font-semibold px-8 py-4 rounded-lg transition-colors`}
                >
                  {price ? `Enroll Now – ${price}` : "Enroll Now"}
                  <ArrowRight className="w-5 h-5" />
                </a>
                
                <a
                  href="#curriculum"
                  className="inline-flex items-center justify-center gap-2 bg-white hover:bg-gray-50 text-gray-900 text-lg font-semibold px-8 py-4 rounded-lg border-2 border-gray-200 transition-colors"
                >
                  <Play className="w-5 h-5" />
                  View Program
                </a>
              </div>

              <div className="flex flex-wrap items-center gap-4 pt-4 text-sm text-gray-600">
                <div className="flex items-center gap-2">
                  <CheckCircle className="w-4 h-4 text-green-600" />
                  <span>Age 5-15 Years</span>
                </div>
                <div className="flex items-center gap-2">
                  <Shield className={`w-4 h-4 ${colors.icon}`} />
                  <span>Safe Learning</span>
                </div>
                <div className="flex items-center gap-2">
                  <Zap className="w-4 h-4 text-yellow-600" />
                  <span>Flexible Schedule</span>
                </div>
              </div>
            </div>

            <div className="relative">
              <div className={`bg-gradient-to-br ${colors.light} to-blue-50 rounded-2xl p-8 border border-gray-200`}>
                <div className="grid grid-cols-2 gap-4 mb-6">
                  {[
                    { number: "2,000+", label: "Happy Kids", icon: Smile },
                    { number: "4.9/5", label: "Parent Rating", icon: Star },
                    { number: "95%", label: "Engagement", icon: Trophy },
                    { number: "24/7", label: "Support", icon: Headphones },
                  ].map((stat, i) => (
                    <div key={i} className="bg-white rounded-lg p-4 text-center shadow-sm">
                      <stat.icon className={`w-6 h-6 ${colors.icon} mx-auto mb-2`} />
                      <div className="text-2xl font-bold text-gray-900">{stat.number}</div>
                      <div className="text-xs text-gray-600 mt-1">{stat.label}</div>
                    </div>
                  ))}
                </div>

                <div className="bg-white rounded-lg p-6 shadow-sm">
                  <h3 className="font-bold text-gray-900 mb-4 flex items-center gap-2">
                    <Award className={`w-5 h-5 ${colors.icon}`} />
                    What Kids Learn
                  </h3>
                  <ul className="space-y-3">
                    {[
                      "Interactive vocabulary games",
                      "Fun pronunciation practice",
                      "Storytelling & role-play",
                      "Cultural activities",
                      "Progress tracking for parents",
                    ].map((item, i) => (
                      <li key={i} className="flex items-start gap-2 text-sm text-gray-700">
                        <CheckCircle className={`w-4 h-4 ${colors.icon} mt-0.5 flex-shrink-0`} />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="curriculum" className="py-16 bg-gray-50">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-12">
            <h2 className="text-4xl font-bold text-gray-900 mb-4">
              Why Kids Love Learning {language} {langInfo.flag}
            </h2>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto">
              Our program is designed to make language learning a joyful adventure
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              {
                icon: Gamepad2,
                title: "Gamified Learning",
                description: "Interactive games and challenges that make learning feel like play",
              },
              {
                icon: Music,
                title: "Songs & Stories",
                description: "Memorable songs and engaging stories that help kids remember vocabulary naturally",
              },
              {
                icon: Users,
                title: "Small Group Classes",
                description: isLive 
                  ? "Live classes with 4-6 kids for personalized attention and peer interaction"
                  : "Self-paced modules with community support and parent guidance",
              },
              {
                icon: Target,
                title: "Age-Appropriate Content",
                description: "Curriculum designed specifically for different age groups (5-8, 9-12, 13-15)",
              },
              {
                icon: Award,
                title: "Progress Rewards",
                description: "Badges, certificates, and fun rewards to keep kids motivated and engaged",
              },
              {
                icon: MessageCircle,
                title: "Parent Updates",
                description: "Regular progress reports and tips to help parents support their child's learning",
              },
            ].map((feature, i) => (
              <div key={i} className="bg-white rounded-xl p-6 shadow-sm hover:shadow-md transition-shadow">
                <div className={`w-12 h-12 ${colors.light} rounded-lg flex items-center justify-center mb-4`}>
                  <feature.icon className={`w-6 h-6 ${colors.icon}`} />
                </div>
                <h3 className="text-xl font-bold text-gray-900 mb-2">{feature.title}</h3>
                <p className="text-gray-600">{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-16 bg-white">
        <div className="max-w-4xl mx-auto px-6 text-center">
          <h2 className="text-4xl font-bold text-gray-900 mb-4">
            Start Your Child&apos;s {language} Journey Today!
          </h2>
          <p className="text-xl text-gray-600 mb-8">
            Join thousands of happy kids learning {language} the fun way
          </p>
          <a
            href={`/courseEnrollment?courseId=kids-${language.toLowerCase()}-${courseType}&courseName=${encodeURIComponent(`${language} for Kids - ${courseTypeText}`)}`}
            className={`inline-flex items-center justify-center gap-2 ${colors.dark} ${colors.darkHover} text-white text-lg font-semibold px-8 py-4 rounded-lg transition-colors`}
          >
            {price ? `Enroll Now – ${price}` : "Get Started Free"}
            <ArrowRight className="w-5 h-5" />
          </a>
        </div>
      </section>
    </div>
  );
}
