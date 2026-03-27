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
  Download, 
  TrendingUp, 
  Play, 
  Trophy 
} from "lucide-react";

export default function MandarianLandingPage() {
  return (
    <div className="bg-white text-gray-900 w-full">
      {/* CLEAN HERO SECTION - LEFT/RIGHT SPLIT */}
      <section className="w-full min-h-screen flex items-center bg-white pt-20 md:pt-24">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 xl:px-10 2xl:px-12 w-full py-12">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            
            {/* LEFT SIDE - Content */}
            <div className="space-y-6">
              {/* Badge */}
              <div className="inline-flex items-center gap-2 bg-blue-50 px-4 py-2 rounded-lg border border-blue-200">
                <Trophy className="w-5 h-5 text-blue-600" />
                <span className="text-gray-900 font-semibold text-sm">
                  #1 Mandarian Learning Platform
                </span>
              </div>

              {/* Heading */}
              <h1 className="text-5xl md:text-6xl font-bold text-gray-900 leading-tight">
                Master Mandarian
                <span className="block text-blue-600 mt-2">From Zero to Fluency</span>
              </h1>

              {/* Description */}
              <p className="text-xl text-gray-600 leading-relaxed">
                Join 5,000+ students learning Mandarian with expert native teachers. 
                Interactive lessons, real-life practice, and personalized support.
              </p>

              {/* Key Features */}
              <div className="grid grid-cols-2 gap-4 py-6">
                {[
                  { icon: Video, text: "200+ HD Lessons" },
                  { icon: Users, text: "Live Classes" },
                  { icon: Award, text: "Certification" },
                  { icon: Clock, text: "Lifetime Access" },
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
                <a
                  href="https://mylanguageguru.com/buy/Mandarian-a1"
                  className="inline-flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white text-lg font-semibold px-8 py-4 rounded-lg transition-colors"
                >
                  Start Learning Now – ₹999
                  <ArrowRight className="w-5 h-5" />
                </a>
                
                <a
                  href="#curriculum"
                  className="inline-flex items-center justify-center gap-2 bg-white hover:bg-gray-50 text-gray-900 text-lg font-semibold px-8 py-4 rounded-lg border-2 border-gray-200 transition-colors"
                >
                  <Play className="w-5 h-5" />
                  View Curriculum
                </a>
              </div>

              {/* Trust Indicators */}
              <div className="flex flex-wrap items-center gap-4 pt-4 text-sm text-gray-600">
                <div className="flex items-center gap-2">
                  <CheckCircle className="w-4 h-4 text-green-600" />
                  <span>30-Day Guarantee</span>
                </div>
                <div className="flex items-center gap-2">
                  <Shield className="w-4 h-4 text-blue-600" />
                  <span>Secure Payment</span>
                </div>
                <div className="flex items-center gap-2">
                  <Zap className="w-4 h-4 text-yellow-600" />
                  <span>Instant Access</span>
                </div>
              </div>
            </div>

            {/* RIGHT SIDE - Image/Visual */}
            <div className="relative">
              <div className="bg-gradient-to-br from-blue-50 to-indigo-50 rounded-2xl p-8 border border-gray-200">
                {/* Stats Cards */}
                <div className="grid grid-cols-2 gap-4 mb-6">
                  {[
                    { number: "5,000+", label: "Active Students", icon: Users },
                    { number: "4.8/5", label: "Average Rating", icon: Star },
                    { number: "200+", label: "Video Lessons", icon: Video },
                    { number: "95%", label: "Success Rate", icon: TrendingUp },
                  ].map((stat, i) => (
                    <div key={i} className="bg-white p-4 rounded-xl border border-gray-200">
                      <stat.icon className="w-6 h-6 text-blue-600 mb-2" />
                      <div className="text-2xl font-bold text-gray-900">{stat.number}</div>
                      <div className="text-sm text-gray-600">{stat.label}</div>
                    </div>
                  ))}
                </div>

                {/* Trust Badges */}
                <div className="space-y-3">
                  {[
                    { icon: Award, text: "Certified Native Instructors" },
                    { icon: Globe, text: "DELF/DALF/TCF/TEF Prep" },
                    { icon: Headphones, text: "24/7 Learning Support" },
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
       <section className="bg-blue-600 py-16 px-3 sm:px-6 lg:px-8 xl:px-10 2xl:px-12">
         <div className="max-w-7xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
          {[
            { number: "5,000+", label: "Active Students" },
            { number: "4.8/5", label: "Average Rating" },
            { number: "200+", label: "Video Lessons" },
            { number: "95%", label: "Success Rate" },
          ].map((stat, i) => (
            <div key={i}>
              <div className="text-4xl md:text-5xl font-bold text-white mb-2">{stat.number}</div>
              <div className="text-blue-100 font-medium">{stat.label}</div>
            </div>
          ))}
        </div>
      </section>

       {/* WHAT YOU'LL GET */}
       <section className="max-w-7xl mx-auto py-20 px-3 sm:px-6 lg:px-8 xl:px-10 2xl:px-12">
        <div className="text-center mb-16">
          <h2 className="text-4xl md:text-5xl font-bold mb-4 text-gray-900">
            What You&apos;ll Get
          </h2>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto">
            Everything you need to master Mandarian from beginner to advanced
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {[
            {
              icon: Video,
              title: "200+ HD Video Lessons",
              description: "Comprehensive lessons from A1 to C1 level with native Mandarian instructors.",
            },
            {
              icon: Headphones,
              title: "Mandarian Podcast Series",
              description: "Weekly podcasts featuring authentic conversations and cultural insights.",
            },
            {
              icon: BookOpen,
              title: "50+ Interactive eBooks",
              description: "Downloadable workbooks, verb guides, and reference materials.",
            },
            {
              icon: MessageCircle,
              title: "AI Speaking Partner",
              description: "Practice conversations 24/7 with instant feedback and corrections.",
            },
            {
              icon: Users,
              title: "Learning Community",
              description: "Join 5,000+ active learners for practice and support.",
            },
            {
              icon: Globe,
              title: "Virtual Immersion",
              description: "Live classes simulating real Mandarian environments and situations.",
            },
            {
              icon: Award,
              title: "Exam Preparation",
              description: "Complete prep for DELF, DALF, TCF, and TEF with mock tests.",
            },
            {
              icon: Zap,
              title: "4000+ Practice Exercises",
              description: "Interactive quizzes and gamified challenges with instant grading.",
            },
            {
              icon: Download,
              title: "Offline Access",
              description: "Download lessons for learning anywhere, anytime.",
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
       <section id="curriculum" className="bg-gray-50 py-20 px-3 sm:px-6 lg:px-8 xl:px-10 2xl:px-12">
         <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-4xl md:text-5xl font-bold mb-4 text-gray-900">
              Complete Curriculum
            </h2>
            <p className="text-xl text-gray-600">
              Structured learning path from A1 to C1
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[
              { level: "A1", title: "Beginner", topics: ["Basic greetings", "Numbers & dates", "Present tense", "Daily conversations"] },
              { level: "A2", title: "Elementary", topics: ["Past & future tenses", "Shopping & dining", "Travel Mandarian", "Describing events"] },
              { level: "B1", title: "Intermediate", topics: ["Complex grammar", "Opinions & arguments", "Work & studies", "Cultural topics"] },
              { level: "B2", title: "Upper Intermediate", topics: ["Advanced grammar", "Business Mandarian", "Academic writing", "Debates"] },
              { level: "C1", title: "Advanced", topics: ["Native-level fluency", "Professional Mandarian", "Literary analysis", "Expert communication"] },
              { level: "Exam", title: "Test Preparation", topics: ["Mock tests", "Exam strategies", "Time management", "Expert feedback"] },
            ].map((module, i) => (
              <div key={i} className="bg-white p-6 rounded-xl border border-gray-200">
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-12 h-12 bg-blue-600 rounded-lg flex items-center justify-center text-white font-bold">
                    {module.level}
                  </div>
                  <h3 className="text-xl font-bold text-gray-900">{module.title}</h3>
                </div>
                <ul className="space-y-2">
                  {module.topics.map((topic, j) => (
                    <li key={j} className="flex items-start gap-2 text-gray-600">
                      <CheckCircle className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" />
                      <span>{topic}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </section>

       {/* TESTIMONIALS */}
       <section className="max-w-7xl mx-auto py-20 px-3 sm:px-6 lg:px-8 xl:px-10 2xl:px-12">
        <div className="text-center mb-16">
          <h2 className="text-4xl md:text-5xl font-bold mb-4 text-gray-900">
            Success Stories
          </h2>
          <p className="text-xl text-gray-600">
            Real results from real students
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {[
            {
              name: "Priya Sharma",
              location: "Mumbai",
              result: "TEF Canada - CLB 7",
              feedback: "I cleared my TEF Canada with CLB 7 in all sections! The speaking practice sessions were incredibly helpful.",
              rating: 5,
            },
            {
              name: "Rahul Verma",
              location: "Bangalore",
              result: "DELF B2 Certified",
              feedback: "From zero knowledge to B2 in 8 months. Now working in Paris! Best investment I ever made.",
              rating: 5,
            },
            {
              name: "Anjali Patel",
              location: "Delhi",
              result: "TCF 450+",
              feedback: "Perfect for working professionals. I studied 1 hour daily and achieved my goals.",
              rating: 5,
            },
          ].map((testimonial, i) => (
            <div key={i} className="bg-white p-8 rounded-xl border border-gray-200">
              <div className="flex items-center gap-1 mb-4">
                {[...Array(testimonial.rating)].map((_, j) => (
                  <Star key={j} className="w-5 h-5 fill-yellow-400 text-yellow-400" />
                ))}
              </div>
              <p className="text-gray-700 mb-6 leading-relaxed">&quot;{testimonial.feedback}&quot;</p>
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-full bg-blue-600 flex items-center justify-center text-white font-bold text-xl">
                  {testimonial.name.charAt(0)}
                </div>
                <div>
                  <div className="font-bold text-gray-900">{testimonial.name}</div>
                  <div className="text-sm text-gray-600">{testimonial.location}</div>
                  <div className="text-sm font-semibold text-blue-600 mt-1">{testimonial.result}</div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

       {/* GUARANTEES */}
       <section className="bg-gray-50 py-20 px-3 sm:px-6 lg:px-8 xl:px-10 2xl:px-12">
         <div className="max-w-7xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-4xl md:text-5xl font-bold mb-4 text-gray-900">
              Your Success is Guaranteed
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              {
                icon: Shield,
                title: "30-Day Money-Back",
                description: "Not satisfied? Get a full refund within 30 days. No questions asked.",
              },
              {
                icon: Award,
                title: "Certified Instructors",
                description: "Learn from native Mandarian speakers with 10+ years experience.",
              },
              {
                icon: Clock,
                title: "Lifetime Access",
                description: "One-time payment, lifetime access. All future updates included free.",
              },
            ].map((guarantee, i) => (
              <div key={i} className="bg-white p-8 rounded-xl border border-gray-200 text-center">
                <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-6">
                  <guarantee.icon className="w-8 h-8 text-blue-600" />
                </div>
                <h3 className="text-xl font-bold mb-3 text-gray-900">{guarantee.title}</h3>
                <p className="text-gray-600">{guarantee.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

       {/* PRICING CTA */}
       <section className="bg-blue-600 py-20 px-3 sm:px-6 lg:px-8 xl:px-10 2xl:px-12">
         <div className="max-w-7xl mx-auto text-center">
          <h2 className="text-4xl md:text-5xl font-bold text-white mb-6">
            Start Your Mandarian Journey Today
          </h2>
          <p className="text-xl text-blue-100 mb-8">
            Join 5,000+ students mastering Mandarian
          </p>

          <div className="bg-white rounded-2xl p-8 mb-8">
            <div className="text-sm font-semibold text-blue-600 mb-2 uppercase">
              Limited Time Offer
            </div>
            <div className="text-6xl font-bold text-gray-900 mb-2">₹999</div>
            <div className="text-xl text-gray-500 line-through mb-4">Regular Price: ₹24,999</div>
            <div className="bg-yellow-400 text-gray-900 px-6 py-3 rounded-lg font-bold text-lg mb-6 inline-block">
              Save ₹24,000 (96% OFF)
            </div>

            <div className="space-y-3 text-left max-w-md mx-auto mb-8">
              {[
                "200+ HD Video Lessons",
                "Live Interactive Classes",
                "50+ Downloadable eBooks",
                "4000+ Practice Exercises",
                "AI Speaking Partner",
                "Private Community Access",
                "Exam Prep (DELF/DALF/TCF/TEF)",
                "Lifetime Access + Updates",
                "30-Day Money-Back Guarantee",
              ].map((item, i) => (
                <div key={i} className="flex items-center gap-3 text-gray-700">
                  <CheckCircle className="w-5 h-5 text-green-600 flex-shrink-0" />
                  <span className="font-medium">{item}</span>
                </div>
              ))}
            </div>

            <a
              href="https://mylanguageguru.com/buy/Mandarian-a1"
              className="inline-flex items-center gap-3 bg-blue-600 hover:bg-blue-700 text-white text-xl font-bold px-12 py-6 rounded-lg transition-colors"
            >
              Enroll Now & Start Learning
              <ArrowRight className="w-6 h-6" />
            </a>

            <div className="text-gray-600 text-sm mt-4">
              ⏰ Offer expires soon! Secure your spot now
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-6 text-white">
            <div className="flex items-center gap-2">
              <Shield className="w-5 h-5" />
              <span>Secure Payment</span>
            </div>
            <div className="flex items-center gap-2">
              <Clock className="w-5 h-5" />
              <span>Instant Access</span>
            </div>
            <div className="flex items-center gap-2">
              <Award className="w-5 h-5" />
              <span>Certificate Included</span>
            </div>
          </div>
        </div>
      </section>      
    </div>
  );
}