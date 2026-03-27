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

export default function StudyInGermanyLandingPage() {
  const [isConsultationOpen, setIsConsultationOpen] = useState(false);

  return (
    <div className="bg-white text-gray-900 w-full">
      <section className="w-full min-h-screen flex items-center bg-white">
        <div className="max-w-7xl mx-auto px-6 py-12 w-full">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <div className="space-y-6">
              <div className="inline-flex items-center gap-2 bg-indigo-50 px-4 py-2 rounded-lg border border-indigo-200">
                <Trophy className="w-5 h-5 text-indigo-600" />
                <span className="text-gray-900 font-semibold text-sm">
                  Study in Germany (Live)
                </span>
              </div>

              <h1 className="text-5xl md:text-6xl font-bold text-gray-900 leading-tight">
                Study in Germany
                <span className="block text-indigo-600 mt-2">
                  Language + Application Guidance
                </span>
              </h1>

              <p className="text-xl text-gray-600 leading-relaxed">
                Get the German language skills and guidance you need for German universities&mdash;
                from language levels and exams to applications and interviews.
              </p>

              <div className="grid grid-cols-2 gap-4 py-6">
                {[
                  { icon: Video, text: "Live German Classes" },
                  { icon: Users, text: "University-Focused Batches" },
                  { icon: Award, text: "TestDaF/Goethe Support" },
                  { icon: Clock, text: "Flexible Timelines" }
                ].map((item, i) => (
                  <div key={i} className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-indigo-100 rounded-lg flex items-center justify-center flex-shrink-0">
                      <item.icon className="w-5 h-5 text-indigo-600" />
                    </div>
                    <span className="text-gray-700 font-medium">{item.text}</span>
                  </div>
                ))}
              </div>

              <div className="flex flex-col sm:flex-row gap-4 pt-4">
                <button
                  type="button"
                  onClick={() => setIsConsultationOpen(true)}
                  className="inline-flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white text-lg font-semibold px-8 py-4 rounded-lg transition-colors"
                >
                  Book Free Consultation
                  <ArrowRight className="w-5 h-5" />
                </button>

                <a
                  href="#curriculum"
                  className="inline-flex items-center justify-center gap-2 bg-white hover:bg-gray-50 text-gray-900 text-lg font-semibold px-8 py-4 rounded-lg border-2 border-gray-200 transition-colors"
                >
                  <Play className="w-5 h-5" />
                  View Pathway
                </a>
              </div>

              <div className="flex flex-wrap items-center gap-4 pt-4 text-sm text-gray-600">
                <div className="flex items-center gap-2">
                  <CheckCircle className="w-4 h-4 text-green-600" />
                  <span>Language + admission support</span>
                </div>
                <div className="flex items-center gap-2">
                  <Shield className="w-4 h-4 text-indigo-600" />
                  <span>Guidance from expert counselors</span>
                </div>
                <div className="flex items-center gap-2">
                  <Zap className="w-4 h-4 text-yellow-600" />
                  <span>Custom plans for bachelor & master</span>
                </div>
              </div>
            </div>

            <div className="relative">
              <div className="bg-gradient-to-br from-indigo-50 to-blue-50 rounded-2xl p-8 border border-gray-200">
                <div className="grid grid-cols-2 gap-4 mb-6">
                  {[
                    { number: "2,000+", label: "Study Abroad Aspirants", icon: Users },
                    { number: "4.9/5", label: "Student Rating", icon: Star },
                    { number: "150+", label: "University Admits", icon: Award },
                    { number: "30+", label: "Partner Counselors", icon: FileText }
                  ].map((stat, i) => (
                    <div key={i} className="bg-white p-4 rounded-xl border border-gray-200">
                      <stat.icon className="w-6 h-6 text-indigo-600 mb-2" />
                      <div className="text-2xl font-bold text-gray-900">{stat.number}</div>
                      <div className="text-sm text-gray-600">{stat.label}</div>
                    </div>
                  ))}
                </div>

                <div className="space-y-3">
                  {[
                    { icon: BookOpen, text: "Language prep for admission levels" },
                    { icon: Target, text: "Profile & university shortlisting support" },
                    { icon: MessageCircle, text: "SOP, LOR & interview guidance" }
                  ].map((badge, i) => (
                    <div
                      key={i}
                      className="flex items-center gap-3 bg-white p-4 rounded-lg border border-gray-200"
                    >
                      <badge.icon className="w-5 h-5 text-indigo-600" />
                      <span className="text-gray-700 font-medium">{badge.text}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="bg-indigo-600 py-16 px-6">
        <div className="max-w-6xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
          {[
            { number: "B1–C1", label: "Target Levels" },
            { number: "TestDaF", label: "Exam Support" },
            { number: "Goethe", label: "Exam Support" },
            { number: "1:1", label: "Counseling Slots" }
          ].map((stat, i) => (
            <div key={i}>
              <div className="text-3xl md:text-4xl font-bold text-white mb-2">{stat.number}</div>
              <div className="text-indigo-100 font-medium">{stat.label}</div>
            </div>
          ))}
        </div>
      </section>

      <section id="curriculum" className="max-w-7xl mx-auto py-20 px-6">
        <div className="text-center mb-16">
          <h2 className="text-4xl md:text-5xl font-bold mb-4 text-gray-900">
            Study in Germany Pathway
          </h2>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto">
            Combine German language training with personalized admission support.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {[
            {
              icon: BookOpen,
              title: "German Language Levels",
              description:
                "Reach required German levels (B1, B2, or C1) for your target university program."
            },
            {
              icon: FileText,
              title: "Profile & University Shortlisting",
              description:
                "Guidance on selecting the right universities and courses based on your profile."
            },
            {
              icon: MessageCircle,
              title: "SOP, LOR & CV Support",
              description:
                "Structured help for creating strong statements of purpose, recommendation letters, and CVs."
            },
            {
              icon: Video,
              title: "Interview Preparation",
              description:
                "Mock interviews and practice sessions so you feel confident in German and English."
            },
            {
              icon: Headphones,
              title: "Exam Readiness",
              description:
                "Support for TestDaF/Goethe exam planning, timelines, and preparation strategy."
            },
            {
              icon: Target,
              title: "Arrival & Integration Basics",
              description:
                "Essential language and cultural orientation for life in Germany as a student."
            }
          ].map((feature, i) => (
            <div
              key={i}
              className="p-6 bg-white rounded-xl border border-gray-200 hover:border-indigo-300 hover:shadow-lg transition-all"
            >
              <div className="w-12 h-12 bg-indigo-100 rounded-lg flex items-center justify-center mb-4">
                <feature.icon className="w-6 h-6 text-indigo-600" />
              </div>
              <h3 className="text-xl font-bold mb-3 text-gray-900">{feature.title}</h3>
              <p className="text-gray-600 leading-relaxed">{feature.description}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="bg-indigo-700 py-20 px-6">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-4xl md:text-5xl font-bold text-white mb-6">
            Ready to Plan Your Germany Study Journey?
          </h2>
          <p className="text-xl text-indigo-100 mb-8">
            Talk to our counselors and get a clear roadmap for your German language and university goals.
          </p>
          <button
            type="button"
            onClick={() => setIsConsultationOpen(true)}
            className="inline-flex items-center justify-center gap-2 bg-white hover:bg-gray-100 text-indigo-700 text-lg font-semibold px-8 py-4 rounded-lg transition-colors"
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

