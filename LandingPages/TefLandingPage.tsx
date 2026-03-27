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
    Trophy,
    FileText,
    Target,
    BarChart
  } from "lucide-react";
  
  export default function TefLandingPage() {
    return (
      <div className="bg-white text-gray-900 w-full">
        {/* CLEAN HERO SECTION - LEFT/RIGHT SPLIT */}
        <section className="w-full min-h-screen flex items-center bg-white">
          <div className="max-w-7xl mx-auto px-6 py-12 w-full">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
              
              {/* LEFT SIDE - Content */}
              <div className="space-y-6">
                {/* Badge */}
                <div className="inline-flex items-center gap-2 bg-red-50 px-4 py-2 rounded-lg border border-red-200">
                  <Trophy className="w-5 h-5 text-red-600" />
                  <span className="text-gray-900 font-semibold text-sm">
                    #1 TEF Canada Preparation Program
                  </span>
                </div>
  
                {/* Heading */}
                <h1 className="text-5xl md:text-6xl font-bold text-gray-900 leading-tight">
                  Ace TEF Canada
                  <span className="block text-red-600 mt-2">Score CLB 7+ Guaranteed</span>
                </h1>
  
                {/* Description */}
                <p className="text-xl text-gray-600 leading-relaxed">
                  Join 3,000+ students who achieved their Canada PR dreams with our proven TEF preparation program. 
                  Expert coaching, mock tests, and personalized feedback.
                </p>
  
                {/* Key Features */}
                <div className="grid grid-cols-2 gap-4 py-6">
                  {[
                    { icon: Target, text: "CLB 7+ Focus" },
                    { icon: FileText, text: "20+ Mock Tests" },
                    { icon: Award, text: "Expert Coaches" },
                    { icon: Clock, text: "3-Month Program" },
                  ].map((item, i) => (
                    <div key={i} className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-red-100 rounded-lg flex items-center justify-center flex-shrink-0">
                        <item.icon className="w-5 h-5 text-red-600" />
                      </div>
                      <span className="text-gray-700 font-medium">{item.text}</span>
                    </div>
                  ))}
                </div>
  
                {/* CTA Buttons */}
                <div className="flex flex-col sm:flex-row gap-4 pt-4">
                  <a
                    href="https://mylanguageguru.com/buy/tef-canada"
                    className="inline-flex items-center justify-center gap-2 bg-red-600 hover:bg-red-700 text-white text-lg font-semibold px-8 py-4 rounded-lg transition-colors"
                  >
                    Start TEF Prep Now – ₹4,999
                    <ArrowRight className="w-5 h-5" />
                  </a>
                  
                  <a
                    href="#curriculum"
                    className="inline-flex items-center justify-center gap-2 bg-white hover:bg-gray-50 text-gray-900 text-lg font-semibold px-8 py-4 rounded-lg border-2 border-gray-200 transition-colors"
                  >
                    <Play className="w-5 h-5" />
                    View Program Details
                  </a>
                </div>
  
                {/* Trust Indicators */}
                <div className="flex flex-wrap items-center gap-4 pt-4 text-sm text-gray-600">
                  <div className="flex items-center gap-2">
                    <CheckCircle className="w-4 h-4 text-green-600" />
                    <span>Score Guarantee</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Shield className="w-4 h-4 text-red-600" />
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
                <div className="bg-gradient-to-br from-red-50 to-orange-50 rounded-2xl p-8 border border-gray-200">
                  {/* Stats Cards */}
                  <div className="grid grid-cols-2 gap-4 mb-6">
                    {[
                      { number: "3,000+", label: "TEF Students", icon: Users },
                      { number: "4.9/5", label: "Student Rating", icon: Star },
                      { number: "92%", label: "CLB 7+ Success", icon: BarChart },
                      { number: "20+", label: "Mock Tests", icon: FileText },
                    ].map((stat, i) => (
                      <div key={i} className="bg-white p-4 rounded-xl border border-gray-200">
                        <stat.icon className="w-6 h-6 text-red-600 mb-2" />
                        <div className="text-2xl font-bold text-gray-900">{stat.number}</div>
                        <div className="text-sm text-gray-600">{stat.label}</div>
                      </div>
                    ))}
                  </div>
  
                  {/* Trust Badges */}
                  <div className="space-y-3">
                    {[
                      { icon: Award, text: "TEF Certified Trainers" },
                      { icon: Globe, text: "Canada PR Specialists" },
                      { icon: Target, text: "Personalized Study Plan" },
                    ].map((badge, i) => (
                      <div key={i} className="flex items-center gap-3 bg-white p-4 rounded-lg border border-gray-200">
                        <badge.icon className="w-5 h-5 text-red-600" />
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
        <section className="bg-red-600 py-16 px-6">
          <div className="max-w-6xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
            {[
              { number: "3,000+", label: "TEF Students" },
              { number: "92%", label: "CLB 7+ Success" },
              { number: "20+", label: "Mock Tests" },
              { number: "450+", label: "Avg TEF Score" },
            ].map((stat, i) => (
              <div key={i}>
                <div className="text-4xl md:text-5xl font-bold text-white mb-2">{stat.number}</div>
                <div className="text-red-100 font-medium">{stat.label}</div>
              </div>
            ))}
          </div>
        </section>
  
        {/* WHAT YOU'LL GET */}
        <section className="max-w-7xl mx-auto py-20 px-6">
          <div className="text-center mb-16">
            <h2 className="text-4xl md:text-5xl font-bold mb-4 text-gray-900">
              Complete TEF Canada Preparation
            </h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              Everything you need to score CLB 7+ in all four sections
            </p>
          </div>
  
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {[
              {
                icon: FileText,
                title: "20+ Full-Length Mock Tests",
                description: "Complete TEF Canada simulation with real exam conditions and timing.",
              },
              {
                icon: Video,
                title: "150+ Strategy Videos",
                description: "Section-wise strategies for Reading, Writing, Listening, and Speaking.",
              },
              {
                icon: MessageCircle,
                title: "Speaking Practice Sessions",
                description: "Live 1-on-1 speaking practice with TEF certified trainers.",
              },
              {
                icon: BookOpen,
                title: "Writing Evaluation",
                description: "Get your essays evaluated by experts with detailed feedback.",
              },
              {
                icon: Target,
                title: "CLB Score Predictor",
                description: "Track your progress with our accurate CLB score prediction tool.",
              },
              {
                icon: Headphones,
                title: "Listening Training",
                description: "300+ authentic listening exercises from Canadian French contexts.",
              },
              {
                icon: Award,
                title: "Grammar Masterclass",
                description: "Complete grammar review focusing on TEF requirements.",
              },
              {
                icon: BarChart,
                title: "Performance Analytics",
                description: "Detailed analytics showing strengths, weaknesses, and improvement areas.",
              },
              {
                icon: Users,
                title: "Study Group Access",
                description: "Join exclusive TEF preparation community with daily practice sessions.",
              },
            ].map((feature, i) => (
              <div key={i} className="p-6 bg-white rounded-xl border border-gray-200 hover:border-red-300 hover:shadow-lg transition-all">
                <div className="w-12 h-12 bg-red-100 rounded-lg flex items-center justify-center mb-4">
                  <feature.icon className="w-6 h-6 text-red-600" />
                </div>
                <h3 className="text-xl font-bold mb-3 text-gray-900">{feature.title}</h3>
                <p className="text-gray-600 leading-relaxed">{feature.description}</p>
              </div>
            ))}
          </div>
        </section>
  
        {/* TEF SECTION BREAKDOWN */}
        <section id="curriculum" className="bg-gray-50 py-20 px-6">
          <div className="max-w-6xl mx-auto">
            <div className="text-center mb-16">
              <h2 className="text-4xl md:text-5xl font-bold mb-4 text-gray-900">
                Master All Four TEF Sections
              </h2>
              <p className="text-xl text-gray-600">
                Comprehensive training for each section of TEF Canada
              </p>
            </div>
  
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {[
                { 
                  section: "Compréhension Écrite", 
                  title: "Reading Comprehension", 
                  duration: "60 mins",
                  topics: [
                    "15 reading passages with strategies",
                    "Vocabulary building (3000+ words)",
                    "Speed reading techniques",
                    "Answer elimination strategies"
                  ] 
                },
                { 
                  section: "Compréhension Orale", 
                  title: "Listening Comprehension", 
                  duration: "40 mins",
                  topics: [
                    "Canadian French accent training",
                    "Note-taking techniques",
                    "300+ practice audio clips",
                    "Different speaker scenarios"
                  ] 
                },
                { 
                  section: "Expression Écrite", 
                  title: "Written Expression", 
                  duration: "60 mins",
                  topics: [
                    "Section A: Email/Letter writing",
                    "Section B: Essay writing",
                    "50+ evaluated writing samples",
                    "Grammar and structure mastery"
                  ] 
                },
                { 
                  section: "Expression Orale", 
                  title: "Oral Expression", 
                  duration: "15 mins",
                  topics: [
                    "Section A: Information gathering",
                    "Section B: Opinion expression",
                    "Live speaking practice sessions",
                    "Pronunciation and fluency training"
                  ] 
                },
              ].map((module, i) => (
                <div key={i} className="bg-white p-6 rounded-xl border border-gray-200">
                  <div className="flex items-center justify-between mb-4">
                    <div>
                      <div className="text-sm text-red-600 font-semibold mb-1">{module.section}</div>
                      <h3 className="text-xl font-bold text-gray-900">{module.title}</h3>
                    </div>
                    <div className="px-3 py-1 bg-red-100 text-red-600 rounded-lg text-sm font-semibold">
                      {module.duration}
                    </div>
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
        <section className="max-w-7xl mx-auto py-20 px-6">
          <div className="text-center mb-16">
            <h2 className="text-4xl md:text-5xl font-bold mb-4 text-gray-900">
              TEF Success Stories
            </h2>
            <p className="text-xl text-gray-600">
              Real students, real results, real Canada PR approvals
            </p>
          </div>
  
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              {
                name: "Amit Kumar",
                location: "Chandigarh",
                result: "TEF: 450+ | CLB 8",
                feedback: "Scored CLB 8 in all sections! The mock tests were exactly like the real exam. Now in Montreal with my family.",
                rating: 5,
              },
              {
                name: "Neha Singh",
                location: "Pune",
                result: "TEF: 425 | CLB 7",
                feedback: "From B1 level to CLB 7 in just 3 months. The speaking practice sessions made all the difference. PR approved!",
                rating: 5,
              },
              {
                name: "Rajesh Patel",
                location: "Ahmedabad",
                result: "TEF: 440 | CLB 7+",
                feedback: "Best TEF prep course! The writing evaluations helped me improve from CLB 5 to CLB 7. Thank you MLG!",
                rating: 5,
              },
            ].map((testimonial, i) => (
              <div key={i} className="bg-white p-8 rounded-xl border border-gray-200">
                <div className="flex items-center gap-1 mb-4">
                  {[...Array(testimonial.rating)].map((_, j) => (
                    <Star key={j} className="w-5 h-5 fill-yellow-400 text-yellow-400" />
                  ))}
                </div>
                <p className="text-gray-700 mb-6 leading-relaxed">&ldquo;{testimonial.feedback}&rdquo;</p>
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-full bg-red-600 flex items-center justify-center text-white font-bold text-xl">
                    {testimonial.name.charAt(0)}
                  </div>
                  <div>
                    <div className="font-bold text-gray-900">{testimonial.name}</div>
                    <div className="text-sm text-gray-600">{testimonial.location}</div>
                    <div className="text-sm font-semibold text-red-600 mt-1">{testimonial.result}</div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>
  
        {/* GUARANTEES */}
        <section className="bg-gray-50 py-20 px-6">
          <div className="max-w-6xl mx-auto">
            <div className="text-center mb-12">
              <h2 className="text-4xl md:text-5xl font-bold mb-4 text-gray-900">
                Your CLB 7+ is Guaranteed
              </h2>
            </div>
  
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {[
                {
                  icon: Target,
                  title: "Score Guarantee",
                  description: "Don't achieve CLB 7+? Get free access until you do. We're that confident.",
                },
                {
                  icon: Award,
                  title: "TEF Certified Trainers",
                  description: "Learn from trainers who have scored 500+ in TEF and trained 1000+ students.",
                },
                {
                  icon: Clock,
                  title: "6-Month Access",
                  description: "Complete access for 6 months with all updates and new content included.",
                },
              ].map((guarantee, i) => (
                <div key={i} className="bg-white p-8 rounded-xl border border-gray-200 text-center">
                  <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-6">
                    <guarantee.icon className="w-8 h-8 text-red-600" />
                  </div>
                  <h3 className="text-xl font-bold mb-3 text-gray-900">{guarantee.title}</h3>
                  <p className="text-gray-600">{guarantee.description}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
  
        {/* PRICING CTA */}
        <section className="bg-red-600 py-20 px-6">
          <div className="max-w-4xl mx-auto text-center">
            <h2 className="text-4xl md:text-5xl font-bold text-white mb-6">
              Start Your Canada PR Journey
            </h2>
            <p className="text-xl text-red-100 mb-8">
              Join 3,000+ students who achieved CLB 7+ and moved to Canada
            </p>
  
            <div className="bg-white rounded-2xl p-8 mb-8">
              <div className="text-sm font-semibold text-red-600 mb-2 uppercase">
                Limited Seats Available
              </div>
              <div className="text-6xl font-bold text-gray-900 mb-2">₹4,999</div>
              <div className="text-xl text-gray-500 line-through mb-4">Regular Price: ₹19,999</div>
              <div className="bg-yellow-400 text-gray-900 px-6 py-3 rounded-lg font-bold text-lg mb-6 inline-block">
                Save ₹15,000 (75% OFF)
              </div>
  
              <div className="space-y-3 text-left max-w-md mx-auto mb-8">
                {[
                  "20+ Full-Length TEF Mock Tests",
                  "150+ Strategy Video Lessons",
                  "Live Speaking Practice Sessions",
                  "Writing Evaluation by Experts",
                  "CLB Score Prediction Tool",
                  "300+ Listening Practice Exercises",
                  "Performance Analytics Dashboard",
                  "TEF Study Group Access",
                  "CLB 7+ Score Guarantee",
                ].map((item, i) => (
                  <div key={i} className="flex items-center gap-3 text-gray-700">
                    <CheckCircle className="w-5 h-5 text-green-600 flex-shrink-0" />
                    <span className="font-medium">{item}</span>
                  </div>
                ))}
              </div>
  
              <a
                href="https://mylanguageguru.com/buy/tef-canada"
                className="inline-flex items-center gap-3 bg-red-600 hover:bg-red-700 text-white text-xl font-bold px-12 py-6 rounded-lg transition-colors"
              >
                Enroll in TEF Preparation
                <ArrowRight className="w-6 h-6" />
              </a>
  
              <div className="text-gray-600 text-sm mt-4">
                ⏰ Next batch starts soon! Limited to 50 students only
              </div>
            </div>
  
            <div className="flex flex-wrap items-center justify-center gap-6 text-white">
              <div className="flex items-center gap-2">
                <Shield className="w-5 h-5" />
                <span>Secure Payment</span>
              </div>
              <div className="flex items-center gap-2">
                <Target className="w-5 h-5" />
                <span>Score Guarantee</span>
              </div>
              <div className="flex items-center gap-2">
                <Award className="w-5 h-5" />
                <span>Expert Trainers</span>
              </div>
            </div>
          </div>
        </section>
      </div>
    );
  }