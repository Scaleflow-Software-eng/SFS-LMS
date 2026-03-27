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
  Target
} from "lucide-react";
import { useState } from "react";
import Book_Free_Consultation_Form from "@/components/PopUpForm/Book_Free_Consultation_Form";

export default function TestDaFLandingPage() {
  const [isConsultationOpen, setIsConsultationOpen] = useState(false);
  return (
    <div className="bg-white text-gray-900 w-full">
      <section className="w-full min-h-screen flex items-center bg-white">
        <div className="max-w-7xl mx-auto px-6 py-12 w-full">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            
            <div className="space-y-6">
              <div className="inline-flex items-center gap-2 bg-yellow-50 px-4 py-2 rounded-lg border border-yellow-200">
                <Trophy className="w-5 h-5 text-yellow-600" />
                <span className="text-gray-900 font-semibold text-sm">
                  German University Test
                </span>
              </div>

              <h1 className="text-5xl md:text-6xl font-bold text-gray-900 leading-tight">
                Pass TestDaF
                <span className="block text-yellow-600 mt-2">Level 4 Guaranteed</span>
              </h1>

              <p className="text-xl text-gray-600 leading-relaxed">
                Master TestDaF with live interactive classes from expert German instructors. 
                Comprehensive preparation for German university admission with proven strategies.
              </p>

              <div className="grid grid-cols-2 gap-4 py-6">
                {[
                  { icon: Video, text: "Live Classes" },
                  { icon: Users, text: "Expert Teachers" },
                  { icon: Award, text: "Level 4 Prep" },
                  { icon: Clock, text: "3 Months" },
                ].map((item, i) => (
                  <div key={i} className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-yellow-100 rounded-lg flex items-center justify-center flex-shrink-0">
                      <item.icon className="w-5 h-5 text-yellow-600" />
                    </div>
                    <span className="text-gray-700 font-medium">{item.text}</span>
                  </div>
                ))}
              </div>

              <div className="flex flex-col sm:flex-row gap-4 pt-4">
                <button
                  type="button"
                  onClick={() => setIsConsultationOpen(true)}
                  className="inline-flex items-center justify-center gap-2 bg-yellow-600 hover:bg-yellow-700 text-white text-lg font-semibold px-8 py-4 rounded-lg transition-colors"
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

              <div className="flex flex-wrap items-center gap-4 pt-4 text-sm text-gray-600">
                <div className="flex items-center gap-2">
                  <CheckCircle className="w-4 h-4 text-green-600" />
                  <span>Level 4 Guarantee</span>
                </div>
                <div className="flex items-center gap-2">
                  <Shield className="w-4 h-4 text-yellow-600" />
                  <span>Secure Payment</span>
                </div>
                <div className="flex items-center gap-2">
                  <Zap className="w-4 h-4 text-yellow-600" />
                  <span>Flexible Schedule</span>
                </div>
              </div>
            </div>

            <div className="relative">
              <div className="bg-gradient-to-br from-yellow-50 to-amber-50 rounded-2xl p-8 border border-gray-200">
                <div className="grid grid-cols-2 gap-4 mb-6">
                  {[
                    { number: "1,500+", label: "TestDaF Students", icon: Users },
                    { number: "4.8/5", label: "Rating", icon: Star },
                    { number: "87%", label: "Level 4 Success", icon: Target },
                    { number: "25+", label: "Mock Tests", icon: FileText },
                  ].map((stat, i) => (
                    <div key={i} className="bg-white p-4 rounded-xl border border-gray-200">
                      <stat.icon className="w-6 h-6 text-yellow-600 mb-2" />
                      <div className="text-2xl font-bold text-gray-900">{stat.number}</div>
                      <div className="text-sm text-gray-600">{stat.label}</div>
                    </div>
                  ))}
                </div>

                <div className="space-y-3">
                  {[
                    { icon: Award, text: "TestDaF Certified Trainers" },
                    { icon: MessageCircle, text: "Speaking Practice" },
                    { icon: BookOpen, text: "University Prep" },
                  ].map((badge, i) => (
                    <div key={i} className="flex items-center gap-3 bg-white p-4 rounded-lg border border-gray-200">
                      <badge.icon className="w-5 h-5 text-yellow-600" />
                      <span className="text-gray-700 font-medium">{badge.text}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="bg-yellow-600 py-16 px-6">
        <div className="max-w-6xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
          {[
            { number: "1,500+", label: "TestDaF Students" },
            { number: "87%", label: "Level 4 Success" },
            { number: "25+", label: "Mock Tests" },
            { number: "4 Skills", label: "All Sections" },
          ].map((stat, i) => (
            <div key={i}>
              <div className="text-4xl md:text-5xl font-bold text-white mb-2">{stat.number}</div>
              <div className="text-yellow-100 font-medium">{stat.label}</div>
            </div>
          ))}
        </div>
      </section>

      <section className="max-w-7xl mx-auto py-20 px-6">
        <div className="text-center mb-16">
          <h2 className="text-4xl md:text-5xl font-bold mb-4 text-gray-900">
            Complete TestDaF Preparation
          </h2>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto">
            Everything you need to achieve Level 4 in all four sections
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {[
            {
              icon: Video,
              title: "Live Interactive Classes",
              description: "Real-time classes with expert German instructors, 3 sessions per week.",
            },
            {
              icon: FileText,
              title: "25+ Practice Tests",
              description: "Full-length TestDaF mock tests with detailed answer explanations.",
            },
            {
              icon: MessageCircle,
              title: "Speaking Practice",
              description: "Weekly speaking sessions with personalized feedback and corrections.",
            },
            {
              icon: BookOpen,
              title: "Writing Evaluation",
              description: "Regular writing practice evaluated by TestDaF examiners.",
            },
            {
              icon: Headphones,
              title: "Listening Training",
              description: "Authentic German audio materials for comprehensive listening practice.",
            },
            {
              icon: Award,
              title: "Reading Strategies",
              description: "Proven techniques for reading comprehension and time management.",
            },
          ].map((feature, i) => (
            <div key={i} className="p-6 bg-white rounded-xl border border-gray-200 hover:border-yellow-300 hover:shadow-lg transition-all">
              <div className="w-12 h-12 bg-yellow-100 rounded-lg flex items-center justify-center mb-4">
                <feature.icon className="w-6 h-6 text-yellow-600" />
              </div>
              <h3 className="text-xl font-bold mb-3 text-gray-900">{feature.title}</h3>
              <p className="text-gray-600 leading-relaxed">{feature.description}</p>
            </div>
          ))}
        </div>
      </section>

      <section id="curriculum" className="bg-gray-50 py-20 px-6">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-4xl md:text-5xl font-bold mb-4 text-gray-900">
              TestDaF All Sections
            </h2>
            <p className="text-xl text-gray-600">
              Comprehensive preparation for university admission
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {[
              { 
                section: "Leseverstehen", 
                title: "Reading Comprehension", 
                duration: "60 mins",
                topics: [
                  "Academic texts analysis",
                  "Vocabulary building",
                  "Reading strategies",
                  "Time management"
                ] 
              },
              { 
                section: "Hörverstehen", 
                title: "Listening Comprehension", 
                duration: "40 mins",
                topics: [
                  "Academic lectures",
                  "Note-taking techniques",
                  "Multiple choice strategies",
                  "German accent training"
                ] 
              },
              { 
                section: "Schriftlicher Ausdruck", 
                title: "Written Expression", 
                duration: "60 mins",
                topics: [
                  "Graph description",
                  "Argumentative essay",
                  "Academic writing style",
                  "Grammar and structure"
                ] 
              },
              { 
                section: "Mündlicher Ausdruck", 
                title: "Oral Expression", 
                duration: "30 mins",
                topics: [
                  "Presentation skills",
                  "Discussion techniques",
                  "Pronunciation training",
                  "Fluency building"
                ] 
              },
            ].map((module, i) => (
              <div key={i} className="bg-white p-6 rounded-xl border border-gray-200">
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <div className="text-sm text-yellow-600 font-semibold mb-1">{module.section}</div>
                    <h3 className="text-xl font-bold text-gray-900">{module.title}</h3>
                  </div>
                  <div className="px-3 py-1 bg-yellow-100 text-yellow-600 rounded-lg text-sm font-semibold">
                    {module.duration}
                  </div>
                </div>
                <ul className="space-y-2">
                  {module.topics.map((topic, j) => (
                    <li key={j} className="flex items-start gap-2 text-gray-600">
                      <CheckCircle className="w-5 h-5 text-yellow-600 flex-shrink-0 mt-0.5" />
                      <span>{topic}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-yellow-600 py-20 px-6">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-4xl md:text-5xl font-bold text-white mb-6">
            Ready to Pass TestDaF?
          </h2>
          <p className="text-xl text-yellow-100 mb-8">
            Join hundreds of students achieving their German university admission
          </p>
          <button
            type="button"
            onClick={() => setIsConsultationOpen(true)}
            className="inline-flex items-center justify-center gap-2 bg-white hover:bg-gray-100 text-yellow-600 text-lg font-semibold px-8 py-4 rounded-lg transition-colors"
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
