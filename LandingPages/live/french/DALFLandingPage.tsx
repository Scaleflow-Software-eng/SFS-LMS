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
  Globe,
  Zap, 
  Play, 
  Trophy,
  FileText,
  Target
} from "lucide-react";
import { useState } from "react";
import Book_Free_Consultation_Form from "@/components/PopUpForm/Book_Free_Consultation_Form";

export default function DALFLandingPage() {
  const [isConsultationOpen, setIsConsultationOpen] = useState(false);
  return (
    <div className="bg-white text-gray-900 w-full">
      {/* HERO SECTION */}
      <section className="w-full min-h-screen flex items-center bg-white">
        <div className="max-w-7xl mx-auto px-6 py-12 w-full">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            
            {/* LEFT SIDE - Content */}
            <div className="space-y-6">
              {/* Badge */}
              <div className="inline-flex items-center gap-2 bg-blue-50 px-4 py-2 rounded-lg border border-blue-200">
                <Trophy className="w-5 h-5 text-blue-600" />
                <span className="text-gray-900 font-semibold text-sm">
                  Advanced French Certification
                </span>
              </div>

              {/* Heading */}
              <h1 className="text-5xl md:text-6xl font-bold text-gray-900 leading-tight">
                Master DALF
                <span className="block text-blue-600 mt-2">C1 & C2 Certification</span>
              </h1>

              {/* Description */}
              <p className="text-xl text-gray-600 leading-relaxed">
                Achieve advanced French proficiency with our comprehensive DALF preparation program. 
                Live interactive classes with expert native instructors and personalized feedback.
              </p>

              {/* Key Features */}
              <div className="grid grid-cols-2 gap-4 py-6">
                {[
                  { icon: Video, text: "Live Classes" },
                  { icon: Users, text: "Expert Teachers" },
                  { icon: Award, text: "C1 & C2 Prep" },
                  { icon: Clock, text: "3-Month Program" },
                ].map((item, i) => (
                  <div key={i} className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center flex-shrink-0">
                      <item.icon className="w-5 h-5 text-blue-600" />
                    </div>
                    <span className="text-gray-700 font-medium">{item.text}</span>
                  </div>
                ))}
              </div>

              {/* CTA Buttons */}
              <div className="flex flex-col sm:flex-row gap-4 pt-4">
                <button
                  type="button"
                  onClick={() => setIsConsultationOpen(true)}
                  className="inline-flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white text-lg font-semibold px-8 py-4 rounded-lg transition-colors"
                >
                  Book Free Consultation
                  <ArrowRight className="w-5 h-5" />
                </button>
                
                <a
                  href="#curriculum"
                  className="inline-flex items-center justify-center gap-2 bg-white hover:bg-gray-50 text-gray-900 text-lg font-semibold px-8 py-4 rounded-lg border-2 border-gray-200 transition-colors"
                >
                  <Play className="w-5 h-5" />
                  View Program
                </a>
              </div>

              {/* Trust Indicators */}
              <div className="flex flex-wrap items-center gap-4 pt-4 text-sm text-gray-600">
                <div className="flex items-center gap-2">
                  <CheckCircle className="w-4 h-4 text-green-600" />
                  <span>Pass Guarantee</span>
                </div>
                <div className="flex items-center gap-2">
                  <Shield className="w-4 h-4 text-blue-600" />
                  <span>Secure Payment</span>
                </div>
                <div className="flex items-center gap-2">
                  <Zap className="w-4 h-4 text-yellow-600" />
                  <span>Flexible Schedule</span>
                </div>
              </div>
            </div>

            {/* RIGHT SIDE - Stats */}
            <div className="relative">
              <div className="bg-gradient-to-br from-blue-50 to-indigo-50 rounded-2xl p-8 border border-gray-200">
                <div className="grid grid-cols-2 gap-4 mb-6">
                  {[
                    { number: "1,200+", label: "DALF Students", icon: Users },
                    { number: "4.8/5", label: "Rating", icon: Star },
                    { number: "88%", label: "Pass Rate", icon: Target },
                    { number: "50+", label: "Mock Tests", icon: FileText },
                  ].map((stat, i) => (
                    <div key={i} className="bg-white p-4 rounded-xl border border-gray-200">
                      <stat.icon className="w-6 h-6 text-blue-600 mb-2" />
                      <div className="text-2xl font-bold text-gray-900">{stat.number}</div>
                      <div className="text-sm text-gray-600">{stat.label}</div>
                    </div>
                  ))}
                </div>

                <div className="space-y-3">
                  {[
                    { icon: Award, text: "DALF Certified Trainers" },
                    { icon: MessageCircle, text: "Live Speaking Practice" },
                    { icon: BookOpen, text: "Comprehensive Materials" },
                  ].map((badge, i) => (
                    <div key={i} className="flex items-center gap-3 bg-white p-4 rounded-lg border border-gray-200">
                      <badge.icon className="w-5 h-5 text-blue-600" />
                      <span className="text-gray-700 font-medium">{badge.text}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* STATS SECTION */}
      <section className="bg-blue-600 py-16 px-6">
        <div className="max-w-6xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
          {[
            { number: "1,200+", label: "DALF Students" },
            { number: "88%", label: "Pass Rate" },
            { number: "50+", label: "Mock Tests" },
            { number: "24/7", label: "Support" },
          ].map((stat, i) => (
            <div key={i}>
              <div className="text-4xl md:text-5xl font-bold text-white mb-2">{stat.number}</div>
              <div className="text-blue-100 font-medium">{stat.label}</div>
            </div>
          ))}
        </div>
      </section>

      {/* WHAT YOU'LL GET */}
      <section className="max-w-7xl mx-auto py-20 px-6">
        <div className="text-center mb-16">
          <h2 className="text-4xl md:text-5xl font-bold mb-4 text-gray-900">
            Complete DALF Preparation
          </h2>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto">
            Everything you need to pass DALF C1 and C2 with confidence
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {[
            {
              icon: Video,
              title: "Live Interactive Classes",
              description: "Real-time classes with expert native French instructors, 3 times per week.",
            },
            {
              icon: FileText,
              title: "50+ Practice Tests",
              description: "Full-length DALF mock tests with detailed answer explanations.",
            },
            {
              icon: MessageCircle,
              title: "Speaking Practice",
              description: "Weekly one-on-one speaking sessions with personalized feedback.",
            },
            {
              icon: BookOpen,
              title: "Writing Evaluation",
              description: "Get your essays evaluated by DALF examiners with detailed corrections.",
            },
            {
              icon: Headphones,
              title: "Listening Training",
              description: "Advanced listening exercises with authentic French audio materials.",
            },
            {
              icon: Award,
              title: "Grammar & Vocabulary",
              description: "Comprehensive C1/C2 level grammar and advanced vocabulary building.",
            },
          ].map((feature, i) => (
            <div key={i} className="p-6 bg-white rounded-xl border border-gray-200 hover:border-blue-300 hover:shadow-lg transition-all">
              <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center mb-4">
                <feature.icon className="w-6 h-6 text-blue-600" />
              </div>
              <h3 className="text-xl font-bold mb-3 text-gray-900">{feature.title}</h3>
              <p className="text-gray-600 leading-relaxed">{feature.description}</p>
            </div>
          ))}
        </div>
      </section>

      {/* CURRICULUM */}
      <section id="curriculum" className="bg-gray-50 py-20 px-6">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-4xl md:text-5xl font-bold mb-4 text-gray-900">
              DALF C1 & C2 Curriculum
            </h2>
            <p className="text-xl text-gray-600">
              Comprehensive preparation for both levels
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {[
              { 
                level: "DALF C1", 
                title: "Advanced Level", 
                duration: "3 Months",
                topics: [
                  "Complex grammar structures",
                  "Advanced vocabulary (5000+ words)",
                  "Academic writing skills",
                  "Professional presentations"
                ] 
              },
              { 
                level: "DALF C2", 
                title: "Mastery Level", 
                duration: "3 Months",
                topics: [
                  "Native-level fluency",
                  "Sophisticated expressions",
                  "Literary analysis",
                  "Debate and argumentation"
                ] 
              },
            ].map((module, i) => (
              <div key={i} className="bg-white p-6 rounded-xl border border-gray-200">
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <div className="text-sm text-blue-600 font-semibold mb-1">{module.level}</div>
                    <h3 className="text-xl font-bold text-gray-900">{module.title}</h3>
                  </div>
                  <div className="px-3 py-1 bg-blue-100 text-blue-600 rounded-lg text-sm font-semibold">
                    {module.duration}
                  </div>
                </div>
                <ul className="space-y-2">
                  {module.topics.map((topic, j) => (
                    <li key={j} className="flex items-start gap-2 text-gray-600">
                      <CheckCircle className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
                      <span>{topic}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FINAL CTA */}
      <section className="bg-blue-600 py-20 px-6">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-4xl md:text-5xl font-bold text-white mb-6">
            Ready to Master DALF?
          </h2>
          <p className="text-xl text-blue-100 mb-8">
            Join hundreds of students achieving their DALF certification
          </p>
          <button
            type="button"
            onClick={() => setIsConsultationOpen(true)}
            className="inline-flex items-center justify-center gap-2 bg-white hover:bg-gray-100 text-blue-600 text-lg font-semibold px-8 py-4 rounded-lg transition-colors"
          >
            Talk to Course Expert
            <ArrowRight className="w-5 h-5" />
          </button>
        </div>
      </section>

      <Book_Free_Consultation_Form
        isOpen={isConsultationOpen}
        onClose={() => setIsConsultationOpen(false)}
      />
    </div>
  );
}
