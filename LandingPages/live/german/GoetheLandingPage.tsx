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

export default function GoetheLandingPage() {
  const [isConsultationOpen, setIsConsultationOpen] = useState(false);
  return (
    <div className="bg-white text-gray-900 w-full">
      <section className="w-full min-h-screen flex items-center bg-white">
        <div className="max-w-7xl mx-auto px-6 py-12 w-full">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            
            <div className="space-y-6">
              <div className="inline-flex items-center gap-2 bg-emerald-50 px-4 py-2 rounded-lg border border-emerald-200">
                <Trophy className="w-5 h-5 text-emerald-600" />
                <span className="text-gray-900 font-semibold text-sm">
                  Official German Certification
                </span>
              </div>

              <h1 className="text-5xl md:text-6xl font-bold text-gray-900 leading-tight">
                Master Goethe
                <span className="block text-emerald-600 mt-2">A1 to C2 Certification</span>
              </h1>

              <p className="text-xl text-gray-600 leading-relaxed">
                Achieve Goethe-Zertifikat certification with live interactive classes from expert German teachers. 
                Comprehensive preparation for all levels with personalized feedback.
              </p>

              <div className="grid grid-cols-2 gap-4 py-6">
                {[
                  { icon: Video, text: "Live Classes" },
                  { icon: Users, text: "Expert Teachers" },
                  { icon: Award, text: "A1-C2 Prep" },
                  { icon: Clock, text: "2-4 Months" },
                ].map((item, i) => (
                  <div key={i} className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-emerald-100 rounded-lg flex items-center justify-center flex-shrink-0">
                      <item.icon className="w-5 h-5 text-emerald-600" />
                    </div>
                    <span className="text-gray-700 font-medium">{item.text}</span>
                  </div>
                ))}
              </div>

              <div className="flex flex-col sm:flex-row gap-4 pt-4">
                <button
                  type="button"
                  onClick={() => setIsConsultationOpen(true)}
                  className="inline-flex items-center justify-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white text-lg font-semibold px-8 py-4 rounded-lg transition-colors"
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
                  <span>90% Pass Rate</span>
                </div>
                <div className="flex items-center gap-2">
                  <Shield className="w-4 h-4 text-emerald-600" />
                  <span>Secure Payment</span>
                </div>
                <div className="flex items-center gap-2">
                  <Zap className="w-4 h-4 text-yellow-600" />
                  <span>Flexible Schedule</span>
                </div>
              </div>
            </div>

            <div className="relative">
              <div className="bg-gradient-to-br from-emerald-50 to-green-50 rounded-2xl p-8 border border-gray-200">
                <div className="grid grid-cols-2 gap-4 mb-6">
                  {[
                    { number: "2,200+", label: "Goethe Students", icon: Users },
                    { number: "4.8/5", label: "Rating", icon: Star },
                    { number: "90%", label: "Pass Rate", icon: Target },
                    { number: "45+", label: "Mock Tests", icon: FileText },
                  ].map((stat, i) => (
                    <div key={i} className="bg-white p-4 rounded-xl border border-gray-200">
                      <stat.icon className="w-6 h-6 text-emerald-600 mb-2" />
                      <div className="text-2xl font-bold text-gray-900">{stat.number}</div>
                      <div className="text-sm text-gray-600">{stat.label}</div>
                    </div>
                  ))}
                </div>

                <div className="space-y-3">
                  {[
                    { icon: Award, text: "Goethe Certified Trainers" },
                    { icon: MessageCircle, text: "Speaking Practice" },
                    { icon: BookOpen, text: "Official Materials" },
                  ].map((badge, i) => (
                    <div key={i} className="flex items-center gap-3 bg-white p-4 rounded-lg border border-gray-200">
                      <badge.icon className="w-5 h-5 text-emerald-600" />
                      <span className="text-gray-700 font-medium">{badge.text}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="bg-emerald-600 py-16 px-6">
        <div className="max-w-6xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
          {[
            { number: "2,200+", label: "Goethe Students" },
            { number: "90%", label: "Pass Rate" },
            { number: "45+", label: "Mock Tests" },
            { number: "6 Levels", label: "A1 to C2" },
          ].map((stat, i) => (
            <div key={i}>
              <div className="text-4xl md:text-5xl font-bold text-white mb-2">{stat.number}</div>
              <div className="text-emerald-100 font-medium">{stat.label}</div>
            </div>
          ))}
        </div>
      </section>

      <section className="max-w-7xl mx-auto py-20 px-6">
        <div className="text-center mb-16">
          <h2 className="text-4xl md:text-5xl font-bold mb-4 text-gray-900">
            Complete Goethe Preparation
          </h2>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto">
            Everything you need to pass Goethe-Zertifikat at all levels
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {[
            {
              icon: Video,
              title: "Live Interactive Classes",
              description: "Real-time classes with native German teachers, 3 sessions per week.",
            },
            {
              icon: FileText,
              title: "45+ Practice Tests",
              description: "Full-length Goethe mock tests for all levels with detailed feedback.",
            },
            {
              icon: MessageCircle,
              title: "Speaking Sessions",
              description: "Weekly speaking practice with personalized pronunciation training.",
            },
            {
              icon: BookOpen,
              title: "Writing Practice",
              description: "Regular writing assignments evaluated by Goethe examiners.",
            },
            {
              icon: Headphones,
              title: "Listening Training",
              description: "Authentic German audio materials for all Goethe levels.",
            },
            {
              icon: Award,
              title: "Grammar Mastery",
              description: "Level-appropriate grammar lessons from A1 to C2.",
            },
          ].map((feature, i) => (
            <div key={i} className="p-6 bg-white rounded-xl border border-gray-200 hover:border-emerald-300 hover:shadow-lg transition-all">
              <div className="w-12 h-12 bg-emerald-100 rounded-lg flex items-center justify-center mb-4">
                <feature.icon className="w-6 h-6 text-emerald-600" />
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
              Goethe Levels A1 to C2
            </h2>
            <p className="text-xl text-gray-600">
              Choose your level or complete all levels
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[
              { level: "Goethe A1", title: "Beginner", duration: "2 Months" },
              { level: "Goethe A2", title: "Elementary", duration: "2 Months" },
              { level: "Goethe B1", title: "Intermediate", duration: "3 Months" },
              { level: "Goethe B2", title: "Upper Intermediate", duration: "3 Months" },
              { level: "Goethe C1", title: "Advanced", duration: "4 Months" },
              { level: "Goethe C2", title: "Mastery", duration: "4 Months" },
            ].map((module, i) => (
              <div key={i} className="bg-white p-6 rounded-xl border border-gray-200">
                <div className="mb-4">
                  <div className="text-sm text-emerald-600 font-semibold mb-1">{module.level}</div>
                  <h3 className="text-xl font-bold text-gray-900">{module.title}</h3>
                </div>
                <div className="px-3 py-1 bg-emerald-100 text-emerald-600 rounded-lg text-sm font-semibold mb-4 inline-block">
                  {module.duration}
                </div>
                <ul className="space-y-2 text-sm text-gray-600">
                  <li className="flex items-start gap-2">
                    <CheckCircle className="w-4 h-4 text-emerald-600 flex-shrink-0 mt-0.5" />
                    <span>All 4 skills</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle className="w-4 h-4 text-emerald-600 flex-shrink-0 mt-0.5" />
                    <span>Mock tests</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle className="w-4 h-4 text-emerald-600 flex-shrink-0 mt-0.5" />
                    <span>Live classes</span>
                  </li>
                </ul>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-emerald-600 py-20 px-6">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-4xl md:text-5xl font-bold text-white mb-6">
            Ready to Pass Goethe?
          </h2>
          <p className="text-xl text-emerald-100 mb-8">
            Join thousands of students achieving their Goethe certification
          </p>
          <button
            type="button"
            onClick={() => setIsConsultationOpen(true)}
            className="inline-flex items-center justify-center gap-2 bg-white hover:bg-gray-100 text-emerald-600 text-lg font-semibold px-8 py-4 rounded-lg transition-colors"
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
