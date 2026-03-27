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
  
  export default function BusinessFrenchLandingPage() {
    const [isConsultationOpen, setIsConsultationOpen] = useState(false);
  
    return (
      <div className="bg-white text-gray-900 w-full">
        <section className="w-full min-h-screen flex items-center bg-white">
          <div className="max-w-7xl mx-auto px-6 py-12 w-full">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
              <div className="space-y-6">
                <div className="inline-flex items-center gap-2 bg-slate-50 px-4 py-2 rounded-lg border border-slate-200">
                  <Trophy className="w-5 h-5 text-slate-700" />
                  <span className="text-gray-900 font-semibold text-sm">
                    Business French (Live)
                  </span>
                </div>
  
                <h1 className="text-5xl md:text-6xl font-bold text-gray-900 leading-tight">
                  Speak French at Work
                  <span className="block text-slate-700 mt-2">Professional French for Careers</span>
                </h1>
  
                <p className="text-xl text-gray-600 leading-relaxed">
                  Learn real-world French for meetings, emails, interviews, and workplace communication
                  with live, scenario-based classes.
                </p>
  
                <div className="grid grid-cols-2 gap-4 py-6">
                  {[
                    { icon: Video, text: "Live Corporate Classes" },
                    { icon: Users, text: "Small Professional Cohorts" },
                    { icon: Award, text: "Industry-Relevant Scenarios" },
                    { icon: Clock, text: "8–16 Week Tracks" }
                  ].map((item, i) => (
                    <div key={i} className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-slate-100 rounded-lg flex items-center justify-center flex-shrink-0">
                        <item.icon className="w-5 h-5 text-slate-700" />
                      </div>
                      <span className="text-gray-700 font-medium">{item.text}</span>
                    </div>
                  ))}
                </div>
  
                <div className="flex flex-col sm:flex-row gap-4 pt-4">
                  <button
                    type="button"
                    onClick={() => setIsConsultationOpen(true)}
                    className="inline-flex items-center justify-center gap-2 bg-slate-800 hover:bg-slate-900 text-white text-lg font-semibold px-8 py-4 rounded-lg transition-colors"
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
                    <span>Interview & job-focused modules</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Shield className="w-4 h-4 text-slate-700" />
                    <span>Experienced corporate trainers</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Zap className="w-4 h-4 text-yellow-600" />
                    <span>Role-plays & simulations</span>
                  </div>
                </div>
              </div>
  
              <div className="relative">
                <div className="bg-gradient-to-br from-slate-50 to-gray-100 rounded-2xl p-8 border border-gray-200">
                  <div className="grid grid-cols-2 gap-4 mb-6">
                    {[
                      { number: "1,200+", label: "Professionals Trained", icon: Users },
                      { number: "4.9/5", label: "Corporate Rating", icon: Star },
                      { number: "70%", label: "Career Upgrade in 12m", icon: Target },
                      { number: "30+", label: "Business Scenarios", icon: FileText }
                    ].map((stat, i) => (
                      <div key={i} className="bg-white p-4 rounded-xl border border-gray-200">
                        <stat.icon className="w-6 h-6 text-slate-700 mb-2" />
                        <div className="text-2xl font-bold text-gray-900">{stat.number}</div>
                        <div className="text-sm text-gray-600">{stat.label}</div>
                      </div>
                    ))}
                  </div>
  
                  <div className="space-y-3">
                    {[
                      { icon: Award, text: "Trainers with Corporate Experience" },
                      { icon: MessageCircle, text: "Meeting & Presentation Practice" },
                      { icon: BookOpen, text: "Email & Report Writing in French" }
                    ].map((badge, i) => (
                      <div
                        key={i}
                        className="flex items-center gap-3 bg-white p-4 rounded-lg border border-gray-200"
                      >
                        <badge.icon className="w-5 h-5 text-slate-700" />
                        <span className="text-gray-700 font-medium">{badge.text}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>
  
        <section className="bg-slate-800 py-16 px-6">
          <div className="max-w-6xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
            {[
              { number: "8–16", label: "Week Programs" },
              { number: "3+", label: "Industry Tracks" },
              { number: "100+", label: "Live Role Plays" },
              { number: "24/7", label: "Practice Materials" }
            ].map((stat, i) => (
              <div key={i}>
                <div className="text-4xl md:text-5xl font-bold text-white mb-2">{stat.number}</div>
                <div className="text-slate-200 font-medium">{stat.label}</div>
              </div>
            ))}
          </div>
        </section>
  
        <section id="curriculum" className="max-w-7xl mx-auto py-20 px-6">
          <div className="text-center mb-16">
            <h2 className="text-4xl md:text-5xl font-bold mb-4 text-gray-900">
              Business French Curriculum
            </h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              Practical modules focused on the French you actually use at work.
            </p>
          </div>
  
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {[
              {
                icon: MessageCircle,
                title: "Meetings & Conversations",
                description:
                  "Participate in team meetings, stand-ups, and 1:1 discussions in French with confidence."
              },
              {
                icon: BookOpen,
                title: "Emails & Business Writing",
                description:
                  "Write professional emails, reports, and updates following French corporate etiquette."
              },
              {
                icon: Video,
                title: "Presentations & Pitches",
                description:
                  "Deliver project updates and presentations in French using the right phrases and tone."
              },
              {
                icon: Headphones,
                title: "Client & Stakeholder Calls",
                description:
                  "Handle client calls, discovery calls, and status updates with structured scripts."
              },
              {
                icon: Award,
                title: "Interview Preparation",
                description:
                  "Prepare for French job interviews with mock sessions and feedback on answers."
              },
              {
                icon: Target,
                title: "Role-Specific Language",
                description:
                  "Customised content for tech, engineering, business, and other key domains."
              }
            ].map((feature, i) => (
              <div
                key={i}
                className="p-6 bg-white rounded-xl border border-gray-200 hover:border-slate-400 hover:shadow-lg transition-all"
              >
                <div className="w-12 h-12 bg-slate-100 rounded-lg flex items-center justify-center mb-4">
                  <feature.icon className="w-6 h-6 text-slate-700" />
                </div>
                <h3 className="text-xl font-bold mb-3 text-gray-900">{feature.title}</h3>
                <p className="text-gray-600 leading-relaxed">{feature.description}</p>
              </div>
            ))}
          </div>
        </section>
  
        <section className="bg-slate-900 py-20 px-6">
          <div className="max-w-4xl mx-auto text-center">
            <h2 className="text-4xl md:text-5xl font-bold text-white mb-6">
              Ready to Grow Your Career with French?
            </h2>
            <p className="text-xl text-slate-200 mb-8">
              Talk to our counselors and design a Business French plan tailored to your role and goals.
            </p>
            <button
              type="button"
              onClick={() => setIsConsultationOpen(true)}
              className="inline-flex items-center justify-center gap-2 bg-white hover:bg-gray-100 text-slate-900 text-lg font-semibold px-8 py-4 rounded-lg transition-colors"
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
  
  