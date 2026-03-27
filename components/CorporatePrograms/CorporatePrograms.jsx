"use client";
import React, { useState } from "react";
import Image from "next/image";
import { motion, AnimatePresence } from "framer-motion";
import { 
  ArrowRight, 
  Users, 
  GraduationCap, 
  CheckCircle2, 
  X, 
  Send,
  Briefcase,
  Target,
  BarChart3,
  Clock,
  Globe,
  Shield,
  Award,
  TrendingUp,
  MessageSquare,
  Calendar,
  FileText,
  Star,
  Building2
} from "lucide-react";

export default function CorporatePrograms() {
  const [showModal, setShowModal] = useState(false);

  return (
    <main className="w-full bg-gray-50">
      {/* Hero Section */}
      <HeroSection setShowModal={setShowModal} />

      {/* Stats Section */}
      <StatsSection />

      {/* Why Choose Us */}
      <WhyChooseUsSection />

      {/* Program Benefits */}
      <BenefitsSection />

      {/* Program Offerings */}
      <ProgramOfferingsSection />

      {/* How It Works */}
      <HowItWorksSection />

      {/* Testimonials */}
      <TestimonialsSection />

      {/* CTA Section */}
      <CTASection setShowModal={setShowModal} />

      {/* Modal Popup */}
      <ConsultationModal showModal={showModal} setShowModal={setShowModal} />
    </main>
  );
}

/* -------------------------------------------------------------------------- */
/*                                   HERO                                     */
/* -------------------------------------------------------------------------- */

function HeroSection({ setShowModal }) {
  return (
    <section className="relative bg-white border-b border-gray-200 py-16 md:py-24">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid lg:grid-cols-2 gap-12 items-center">
          {/* Left Content */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="space-y-6"
          >
            <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-blue-50 text-blue-700 rounded-full text-sm font-medium">
              <Building2 className="w-4 h-4" />
              Corporate Training Solutions
            </div>

            <h1 className="text-4xl sm:text-5xl md:text-6xl font-bold text-gray-900 leading-tight">
              Corporate Language Training for{" "}
              <span className="text-blue-600">Growing Teams</span>
            </h1>

            <p className="text-lg md:text-xl text-gray-600 leading-relaxed">
              Upskill your employees with tailored programs that enhance
              communication, boost confidence, and prepare them for global
              opportunities.
            </p>

            <div className="flex flex-col sm:flex-row gap-4">
              <motion.button
                onClick={() => setShowModal(true)}
                className="px-8 py-4 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-semibold text-base shadow-md hover:shadow-lg transition-all flex items-center gap-2 group"
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
              >
                Get Free Consultation
                <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
              </motion.button>
              <motion.button
                className="px-8 py-4 bg-white text-gray-700 border-2 border-gray-300 hover:border-gray-400 rounded-lg font-semibold text-base shadow-sm hover:shadow-md transition-all"
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
              >
                View Programs
              </motion.button>
            </div>
          </motion.div>

          {/* Right Content - Hero Image */}
          <motion.div
            className="relative flex justify-center"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
          >
            <div className="relative rounded-xl overflow-hidden shadow-lg border border-gray-200">
            <Image
              src="/assets/corptraining.jpg"
              alt="Corporate Training"
                width={600}
              height={500}
                className="object-cover"
            />
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}

/* -------------------------------------------------------------------------- */
/*                                   STATS                                    */
/* -------------------------------------------------------------------------- */

function StatsSection() {
  const stats = [
    { number: "200+", label: "Companies Trained", icon: Building2 },
    { number: "10K+", label: "Employees Trained", icon: Users },
    { number: "95%", label: "Satisfaction Rate", icon: Star },
    { number: "25+", label: "Languages Offered", icon: Globe },
  ];

  return (
    <section className="bg-white border-y border-gray-200 py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
          {stats.map((stat, i) => {
            const Icon = stat.icon;
            return (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                className="group"
              >
                <div className="inline-flex items-center justify-center w-12 h-12 bg-blue-50 rounded-lg mb-3 group-hover:bg-blue-100 transition-colors">
                  <Icon className="w-6 h-6 text-blue-600" />
                </div>
                <p className="text-3xl md:text-4xl font-bold text-gray-900 mb-1">
                  {stat.number}
                </p>
                <p className="text-sm text-gray-600 font-medium">{stat.label}</p>
              </motion.div>
            );
          })}
        </div>
        </div>
      </section>
  );
}

/* -------------------------------------------------------------------------- */
/*                              WHY CHOOSE US                                 */
/* -------------------------------------------------------------------------- */

function WhyChooseUsSection() {
  const features = [
    {
      title: "Custom Curriculum",
      desc: "Tailored language modules aligned with your industry and business goals.",
      icon: GraduationCap,
    },
    {
      title: "Scalable for Teams",
      desc: "From 20 to 500+ employees, we adapt to your workforce size seamlessly.",
      icon: Users,
    },
    {
      title: "Measured Results",
      desc: "Progress reports and analytics to track employee growth and ROI.",
      icon: BarChart3,
    },
    {
      title: "Flexible Scheduling",
      desc: "Training sessions that fit your team's schedule and time zones.",
      icon: Clock,
    },
    {
      title: "Expert Instructors",
      desc: "Certified native speakers with corporate training experience.",
      icon: Award,
    },
    {
      title: "Global Support",
      desc: "24/7 support and resources for teams across different countries.",
      icon: Globe,
    },
  ];

  return (
      <section className="py-20 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="text-center mb-12"
        >
          <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
            Why Businesses Choose Us
          </h2>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto">
            Comprehensive corporate language training solutions designed for modern businesses
          </p>
        </motion.div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {features.map((feature, index) => {
            const Icon = feature.icon;
            return (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1 }}
                whileHover={{ y: -4 }}
                className="bg-white rounded-lg p-6 border border-gray-200 hover:border-blue-300 hover:shadow-md transition-all"
              >
                <div className="w-12 h-12 bg-blue-50 rounded-lg flex items-center justify-center mb-4">
                  <Icon className="w-6 h-6 text-blue-600" />
                </div>
                <h3 className="text-xl font-bold text-gray-900 mb-2">
                  {feature.title}
                </h3>
                <p className="text-gray-600 text-sm leading-relaxed">
                  {feature.desc}
                </p>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

/* -------------------------------------------------------------------------- */
/*                              BENEFITS SECTION                              */
/* -------------------------------------------------------------------------- */

function BenefitsSection() {
  const benefits = [
    "Improved cross-cultural communication",
    "Enhanced employee confidence and morale",
    "Better customer service in multiple languages",
    "Increased global business opportunities",
    "Higher employee retention rates",
    "Competitive advantage in international markets",
  ];

  return (
    <section className="py-20 bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid lg:grid-cols-2 gap-12 items-center">
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
          >
            <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-blue-50 text-blue-700 rounded-full text-sm font-medium mb-6">
              <TrendingUp className="w-4 h-4" />
              Business Benefits
            </div>
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-6">
              Transform Your Workforce with Language Skills
            </h2>
            <p className="text-lg text-gray-600 mb-8 leading-relaxed">
              Invest in your team's language capabilities and watch your business grow. Our corporate programs deliver measurable results that impact your bottom line.
            </p>
            <div className="space-y-4">
              {benefits.map((benefit, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, x: -20 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: index * 0.1 }}
                  className="flex items-start gap-3"
                >
                  <CheckCircle2 className="w-5 h-5 text-green-600 mt-0.5 flex-shrink-0" />
                  <span className="text-gray-700">{benefit}</span>
                </motion.div>
              ))}
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: 20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="bg-white rounded-xl p-8 shadow-md border border-gray-200"
          >
            <div className="space-y-6">
              <div className="flex items-start gap-4">
                <div className="w-10 h-10 bg-blue-50 rounded-lg flex items-center justify-center flex-shrink-0">
                  <Target className="w-5 h-5 text-blue-600" />
                </div>
                <div>
                  <h3 className="font-bold text-gray-900 mb-1">ROI Tracking</h3>
                  <p className="text-sm text-gray-600">
                    Detailed analytics on employee progress and business impact
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-4">
                <div className="w-10 h-10 bg-blue-50 rounded-lg flex items-center justify-center flex-shrink-0">
                  <Shield className="w-5 h-5 text-blue-600" />
                </div>
                <div>
                  <h3 className="font-bold text-gray-900 mb-1">Data Security</h3>
                  <p className="text-sm text-gray-600">
                    Enterprise-grade security for all training data and communications
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-4">
                <div className="w-10 h-10 bg-blue-50 rounded-lg flex items-center justify-center flex-shrink-0">
                  <FileText className="w-5 h-5 text-blue-600" />
                </div>
                <div>
                  <h3 className="font-bold text-gray-900 mb-1">Certification</h3>
                  <p className="text-sm text-gray-600">
                    Industry-recognized certificates upon program completion
                  </p>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}

/* -------------------------------------------------------------------------- */
/*                           PROGRAM OFFERINGS                                */
/* -------------------------------------------------------------------------- */

function ProgramOfferingsSection() {
  const programs = [
    {
      title: "General Business Language",
      desc: "Essential communication skills for daily business operations",
      features: ["Email writing", "Presentations", "Meetings", "Negotiations"],
      icon: Briefcase,
    },
    {
      title: "Industry-Specific Training",
      desc: "Specialized vocabulary and scenarios for your sector",
      features: ["Healthcare", "Finance", "Technology", "Legal"],
      icon: Target,
    },
    {
      title: "Executive Coaching",
      desc: "One-on-one training for leadership teams",
      features: ["C-level executives", "Board presentations", "Strategic communication"],
      icon: Award,
    },
    {
      title: "Exam Preparation",
      desc: "Prepare teams for international language certifications",
      features: ["TEF/TCF", "DELF/DALF", "IELTS", "Goethe"],
      icon: GraduationCap,
    },
  ];

  return (
    <section className="py-20 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="text-center mb-12"
        >
          <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
            Our Program Offerings
          </h2>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto">
            Comprehensive training solutions tailored to your business needs
          </p>
        </motion.div>

        <div className="grid sm:grid-cols-2 gap-6">
          {programs.map((program, index) => {
            const Icon = program.icon;
            return (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1 }}
                whileHover={{ y: -4 }}
                className="bg-white rounded-lg p-6 border-2 border-gray-200 hover:border-blue-300 hover:shadow-lg transition-all"
              >
                <div className="w-12 h-12 bg-blue-50 rounded-lg flex items-center justify-center mb-4">
                  <Icon className="w-6 h-6 text-blue-600" />
                </div>
                <h3 className="text-xl font-bold text-gray-900 mb-2">
                  {program.title}
                </h3>
                <p className="text-gray-600 text-sm mb-4">{program.desc}</p>
                <div className="space-y-2">
                  {program.features.map((feature, i) => (
                    <div key={i} className="flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4 text-green-600" />
                      <span className="text-sm text-gray-700">{feature}</span>
                    </div>
                  ))}
                </div>
              </motion.div>
            );
          })}
        </div>
        </div>
      </section>
  );
}

/* -------------------------------------------------------------------------- */
/*                              HOW IT WORKS                                  */
/* -------------------------------------------------------------------------- */

function HowItWorksSection() {
  const steps = [
    {
      step: "01",
      title: "Consultation",
      desc: "We assess your team's needs and business objectives",
      icon: MessageSquare,
    },
    {
      step: "02",
      title: "Customization",
      desc: "Design a tailored program aligned with your goals",
      icon: Target,
    },
    {
      step: "03",
      title: "Implementation",
      desc: "Launch training with expert instructors and resources",
      icon: Calendar,
    },
    {
      step: "04",
      title: "Tracking",
      desc: "Monitor progress with detailed reports and analytics",
      icon: BarChart3,
    },
  ];

  return (
    <section className="py-20 bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="text-center mb-12"
        >
          <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
            How It Works
          </h2>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto">
            A simple, streamlined process to get your team started
          </p>
        </motion.div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {steps.map((step, index) => {
            const Icon = step.icon;
            return (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1 }}
                className="relative"
              >
                <div className="bg-white rounded-lg p-6 border border-gray-200 hover:shadow-md transition-all text-center">
                  <div className="w-16 h-16 bg-blue-50 rounded-full flex items-center justify-center mx-auto mb-4">
                    <Icon className="w-8 h-8 text-blue-600" />
                  </div>
                  <div className="text-2xl font-bold text-blue-600 mb-2">{step.step}</div>
                  <h3 className="text-lg font-bold text-gray-900 mb-2">
                    {step.title}
                  </h3>
                  <p className="text-sm text-gray-600">{step.desc}</p>
                </div>
                {index < steps.length - 1 && (
                  <div className="hidden lg:block absolute top-1/2 -right-3 w-6 h-0.5 bg-gray-300 transform -translate-y-1/2">
                    <ArrowRight className="w-4 h-4 text-gray-400 absolute -right-2 top-1/2 transform -translate-y-1/2" />
                  </div>
                )}
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

/* -------------------------------------------------------------------------- */
/*                              TESTIMONIALS                                  */
/* -------------------------------------------------------------------------- */

function TestimonialsSection() {
  const testimonials = [
    {
      quote: "Our team's communication skills improved drastically in just 3 months. The customized curriculum perfectly matched our industry needs.",
      author: "Sarah Johnson",
      role: "HR Director",
      company: "GlobalTech Solutions",
      rating: 5,
    },
    {
      quote: "The flexibility of scheduling and the quality of instructors exceeded our expectations. Highly recommended for corporate training.",
      author: "Michael Chen",
      role: "Learning & Development Manager",
      company: "InnovateCorp",
      rating: 5,
    },
    {
      quote: "We saw measurable ROI within 6 months. Our international client satisfaction scores increased by 40% after the training program.",
      author: "Emma Williams",
      role: "VP of Operations",
      company: "Enterprise Partners",
      rating: 5,
    },
  ];

  return (
    <section className="py-20 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="text-center mb-12"
        >
          <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
            Trusted by Leading Companies
          </h2>
          <p className="text-lg text-gray-600">
            See what our corporate clients have to say
          </p>
        </motion.div>

        <div className="grid md:grid-cols-3 gap-6">
          {testimonials.map((testimonial, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.1 }}
              whileHover={{ y: -4 }}
              className="bg-gray-50 rounded-lg p-6 border border-gray-200 hover:shadow-md transition-all"
            >
              <div className="flex items-center gap-1 mb-4">
                {[...Array(testimonial.rating)].map((_, i) => (
                  <Star key={i} className="w-4 h-4 text-yellow-400 fill-yellow-400" />
                ))}
              </div>
              <p className="text-gray-700 mb-4 leading-relaxed text-sm">
                "{testimonial.quote}"
              </p>
              <div>
                <h4 className="font-bold text-gray-900 text-sm">{testimonial.author}</h4>
                <p className="text-xs text-gray-600">
                  {testimonial.role}, {testimonial.company}
                </p>
              </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>
  );
}

/* -------------------------------------------------------------------------- */
/*                                   CTA                                      */
/* -------------------------------------------------------------------------- */

function CTASection({ setShowModal }) {
  return (
    <section className="py-20 bg-blue-600">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
        >
          <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">
          Ready to Empower Your Workforce?
          </h2>
          <p className="text-lg text-blue-100 mb-8 max-w-2xl mx-auto">
            Schedule a free consultation to discuss how we can customize a language training program for your team.
          </p>
        <motion.button
          onClick={() => setShowModal(true)}
            className="px-8 py-4 bg-white text-blue-600 rounded-lg font-semibold text-base shadow-lg hover:shadow-xl transition-all flex items-center gap-2 mx-auto group"
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
          >
            Schedule a Free Consultation
            <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
        </motion.button>
        </motion.div>
      </div>
      </section>
  );
}

/* -------------------------------------------------------------------------- */
/*                            CONSULTATION MODAL                              */
/* -------------------------------------------------------------------------- */

function ConsultationModal({ showModal, setShowModal }) {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    company: "",
    phone: "",
    employees: "",
    requirements: "",
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    // Handle form submission
    console.log("Form submitted:", formData);
    setShowModal(false);
    // Reset form
    setFormData({
      name: "",
      email: "",
      company: "",
      phone: "",
      employees: "",
      requirements: "",
    });
  };

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  if (!showModal) return null;

  return (
      <AnimatePresence>
          <motion.div
        className="fixed inset-0 flex items-center justify-center bg-black/50 backdrop-blur-sm z-50 p-4"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
        onClick={() => setShowModal(false)}
          >
            <motion.div
          className="bg-white rounded-xl shadow-2xl p-8 w-full max-w-lg relative"
          initial={{ scale: 0.95, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0.95, opacity: 0 }}
          transition={{ duration: 0.2 }}
          onClick={(e) => e.stopPropagation()}
            >
              <button
            className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 transition-colors"
                onClick={() => setShowModal(false)}
              >
            <X size={20} />
              </button>

          <div className="mb-6">
            <h2 className="text-2xl font-bold text-gray-900 mb-2">
                Book a Free Consultation
              </h2>
            <p className="text-gray-600 text-sm">
              Fill out the form below and our team will contact you within 24 hours.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <input
                type="text"
                name="name"
                placeholder="Your Name *"
                value={formData.name}
                onChange={handleChange}
                className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 outline-none transition-all"
                required
              />
            </div>
            <div>
              <input
                type="email"
                name="email"
                placeholder="Your Email *"
                value={formData.email}
                onChange={handleChange}
                className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 outline-none transition-all"
                required
              />
            </div>
            <div>
                <input
                  type="text"
                name="company"
                placeholder="Company Name *"
                value={formData.company}
                onChange={handleChange}
                className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 outline-none transition-all"
                  required
                />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <input
                  type="tel"
                  name="phone"
                  placeholder="Phone Number"
                  value={formData.phone}
                  onChange={handleChange}
                  className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 outline-none transition-all"
                />
              </div>
              <div>
                <select
                  name="employees"
                  value={formData.employees}
                  onChange={handleChange}
                  className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 outline-none transition-all bg-white"
                >
                  <option value="">Team Size</option>
                  <option value="1-20">1-20 employees</option>
                  <option value="21-50">21-50 employees</option>
                  <option value="51-100">51-100 employees</option>
                  <option value="100+">100+ employees</option>
                </select>
              </div>
            </div>
            <div>
                <textarea
                name="requirements"
                  rows="4"
                placeholder="Describe your training requirements *"
                value={formData.requirements}
                onChange={handleChange}
                className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 outline-none transition-all resize-none"
                  required
              />
            </div>

                <button
                  type="submit"
              className="w-full flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 rounded-lg transition-all shadow-md hover:shadow-lg"
                >
              <Send size={18} />
              Submit Request
                </button>
              </form>
            </motion.div>
          </motion.div>
      </AnimatePresence>
  );
}
