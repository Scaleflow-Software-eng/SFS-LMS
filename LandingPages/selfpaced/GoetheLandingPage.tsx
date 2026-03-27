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
  Zap, 
  Play, 
  Trophy,
  FileText,
  Target,
  Download
} from "lucide-react";

export default function GoetheLandingPage() {
  return (
    <div className="bg-white text-gray-900 w-full">
      <section className="w-full min-h-screen flex items-center bg-white">
        <div className="max-w-7xl mx-auto px-6 py-12 w-full">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            
            <div className="space-y-6">
              <div className="inline-flex items-center gap-2 bg-lime-50 px-4 py-2 rounded-lg border border-lime-200">
                <Trophy className="w-5 h-5 text-lime-600" />
                <span className="text-gray-900 font-semibold text-sm">
                  Self-Paced Learning
                </span>
              </div>

              <h1 className="text-5xl md:text-6xl font-bold text-gray-900 leading-tight">
                Goethe Self-Paced
                <span className="block text-lime-600 mt-2">A1 to C2 Certification</span>
              </h1>

              <p className="text-xl text-gray-600 leading-relaxed">
                Master Goethe-Zertifikat at your own pace with comprehensive video lessons and practice materials. 
                Study anytime, anywhere with lifetime access.
              </p>

              <div className="grid grid-cols-2 gap-4 py-6">
                {[
                  { icon: Clock, text: "Lifetime Access" },
                  { icon: Download, text: "Download Materials" },
                  { icon: Award, text: "A1-C2 Prep" },
                  { icon: Zap, text: "Learn Anytime" },
                ].map((item, i) => (
                  <div key={i} className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-lime-100 rounded-lg flex items-center justify-center flex-shrink-0">
                      <item.icon className="w-5 h-5 text-lime-600" />
                    </div>
                    <span className="text-gray-700 font-medium">{item.text}</span>
                  </div>
                ))}
              </div>

              <div className="flex flex-col sm:flex-row gap-4 pt-4">
                <a
                  href="https://mylanguageguru.com/buy/goethe-selfpaced"
                  className="inline-flex items-center justify-center gap-2 bg-lime-600 hover:bg-lime-700 text-white text-lg font-semibold px-8 py-4 rounded-lg transition-colors"
                >
                  Start Learning – ₹8,999
                  <ArrowRight className="w-5 h-5" />
                </a>
                
                <a
                  href="#curriculum"
                  className="inline-flex items-center justify-center gap-2 bg-white hover:bg-gray-50 text-gray-900 text-lg font-semibold px-8 py-4 rounded-lg border-2 border-gray-200 transition-colors"
                >
                  <Play className="w-5 h-5" />
                  View Content
                </a>
              </div>

              <div className="flex flex-wrap items-center gap-4 pt-4 text-sm text-gray-600">
                <div className="flex items-center gap-2">
                  <CheckCircle className="w-4 h-4 text-green-600" />
                  <span>Lifetime Access</span>
                </div>
                <div className="flex items-center gap-2">
                  <Shield className="w-4 h-4 text-lime-600" />
                  <span>Secure Payment</span>
                </div>
                <div className="flex items-center gap-2">
                  <Zap className="w-4 h-4 text-yellow-600" />
                  <span>Instant Access</span>
                </div>
              </div>
            </div>

            <div className="relative">
              <div className="bg-gradient-to-br from-lime-50 to-green-50 rounded-2xl p-8 border border-gray-200">
                <div className="grid grid-cols-2 gap-4 mb-6">
                  {[
                    { number: "3,000+", label: "Students", icon: Users },
                    { number: "4.8/5", label: "Rating", icon: Star },
                    { number: "88%", label: "Pass Rate", icon: Target },
                    { number: "130+", label: "Videos", icon: Video },
                  ].map((stat, i) => (
                    <div key={i} className="bg-white p-4 rounded-xl border border-gray-200">
                      <stat.icon className="w-6 h-6 text-lime-600 mb-2" />
                      <div className="text-2xl font-bold text-gray-900">{stat.number}</div>
                      <div className="text-sm text-gray-600">{stat.label}</div>
                    </div>
                  ))}
                </div>

                <div className="space-y-3">
                  {[
                    { icon: Video, text: "130+ Video Lessons" },
                    { icon: FileText, text: "45+ Mock Tests" },
                    { icon: Download, text: "Downloadable PDFs" },
                  ].map((badge, i) => (
                    <div key={i} className="flex items-center gap-3 bg-white p-4 rounded-lg border border-gray-200">
                      <badge.icon className="w-5 h-5 text-lime-600" />
                      <span className="text-gray-700 font-medium">{badge.text}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="bg-lime-600 py-16 px-6">
        <div className="max-w-6xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
          {[
            { number: "3,000+", label: "Students" },
            { number: "88%", label: "Pass Rate" },
            { number: "130+", label: "Video Lessons" },
            { number: "6 Levels", label: "A1 to C2" },
          ].map((stat, i) => (
            <div key={i}>
              <div className="text-4xl md:text-5xl font-bold text-white mb-2">{stat.number}</div>
              <div className="text-lime-100 font-medium">{stat.label}</div>
            </div>
          ))}
        </div>
      </section>

      <section className="max-w-7xl mx-auto py-20 px-6">
        <div className="text-center mb-16">
          <h2 className="text-4xl md:text-5xl font-bold mb-4 text-gray-900">
            Complete Self-Paced Goethe Program
          </h2>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto">
            Study at your own pace with comprehensive video lessons for all levels
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {[
            {
              icon: Video,
              title: "130+ Video Lessons",
              description: "Comprehensive video tutorials for Goethe A1, A2, B1, B2, C1, and C2 levels.",
            },
            {
              icon: FileText,
              title: "45+ Practice Tests",
              description: "Full-length mock tests with answer keys for all Goethe levels.",
            },
            {
              icon: Download,
              title: "Downloadable Materials",
              description: "PDFs, worksheets, and study guides you can download and keep forever.",
            },
            {
              icon: BookOpen,
              title: "Writing Templates",
              description: "Ready-to-use templates and sample answers for writing tasks.",
            },
            {
              icon: Headphones,
              title: "Audio Practice",
              description: "Extensive listening exercises with transcripts for all levels.",
            },
            {
              icon: Award,
              title: "Progress Tracking",
              description: "Track your progress with quizzes and level assessments.",
            },
          ].map((feature, i) => (
            <div key={i} className="p-6 bg-white rounded-xl border border-gray-200 hover:border-lime-300 hover:shadow-lg transition-all">
              <div className="w-12 h-12 bg-lime-100 rounded-lg flex items-center justify-center mb-4">
                <feature.icon className="w-6 h-6 text-lime-600" />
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
              Complete self-paced learning for all levels
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[
              { level: "Goethe A1", title: "Beginner", modules: "10 Modules" },
              { level: "Goethe A2", title: "Elementary", modules: "10 Modules" },
              { level: "Goethe B1", title: "Intermediate", modules: "12 Modules" },
              { level: "Goethe B2", title: "Upper Intermediate", modules: "12 Modules" },
              { level: "Goethe C1", title: "Advanced", modules: "14 Modules" },
              { level: "Goethe C2", title: "Mastery", modules: "14 Modules" },
            ].map((module, i) => (
              <div key={i} className="bg-white p-6 rounded-xl border border-gray-200">
                <div className="mb-4">
                  <div className="text-sm text-lime-600 font-semibold mb-1">{module.level}</div>
                  <h3 className="text-xl font-bold text-gray-900">{module.title}</h3>
                </div>
                <div className="px-3 py-1 bg-lime-100 text-lime-600 rounded-lg text-sm font-semibold mb-4 inline-block">
                  {module.modules}
                </div>
                <ul className="space-y-2 text-sm text-gray-600">
                  <li className="flex items-start gap-2">
                    <CheckCircle className="w-4 h-4 text-lime-600 flex-shrink-0 mt-0.5" />
                    <span>All 4 skills</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle className="w-4 h-4 text-lime-600 flex-shrink-0 mt-0.5" />
                    <span>Mock tests</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle className="w-4 h-4 text-lime-600 flex-shrink-0 mt-0.5" />
                    <span>Video lessons</span>
                  </li>
                </ul>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-lime-600 py-20 px-6">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-4xl md:text-5xl font-bold text-white mb-6">
            Start Your Goethe Journey Today
          </h2>
          <p className="text-xl text-lime-100 mb-8">
            Learn at your own pace with lifetime access
          </p>
          <a
            href="https://mylanguageguru.com/buy/goethe-selfpaced"
            className="inline-flex items-center justify-center gap-2 bg-white hover:bg-gray-100 text-lime-600 text-lg font-semibold px-8 py-4 rounded-lg transition-colors"
          >
            Get Started – ₹8,999
            <ArrowRight className="w-5 h-5" />
          </a>
        </div>
      </section>
    </div>
  );
}

