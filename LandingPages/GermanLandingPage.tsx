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
import Book_Free_Consultation_Form from "@/components/PopUpForm/Book_Free_Consultation_Form";
import { useState } from "react";
export default function GermanLandingPage() {
  const [isConsultationOpen, setIsConsultationOpen] = useState(false);

  return (
    <div className="bg-white text-gray-900 w-full font-sans">
      {/* HERO SECTION - GERMAN FOCUS */}
      <section className="w-full min-h-screen flex items-center bg-white pt-20 md:pt-24">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 xl:px-10 2xl:px-12 w-full py-12">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            
            {/* LEFT SIDE - German Content */}
            <div className="space-y-6">
              {/* German Flag Badge */}
              <div className="inline-flex items-center gap-2 bg-yellow-50 px-4 py-2 rounded-lg border border-yellow-200">
                <Trophy className="w-5 h-5 text-yellow-600" />
                <span className="text-gray-900 font-semibold text-sm">
                  #1 Online German Course in India
                </span>
              </div>

              {/* Heading */}
              <h1 className="text-5xl md:text-6xl font-extrabold text-gray-900 leading-tight">
                Deutsch lernen leicht gemacht
                <span className="block text-yellow-600 mt-2">German Made Easy</span>
              </h1>

              {/* Description - German focused */}
              <p className="text-xl text-gray-700 leading-relaxed">
                Start your journey to fluency in <span className="font-bold text-blue-800">German (Deutsch)</span> with India’s most trusted platform. 
                Learn all skills—speaking, listening, reading, and writing—with native German teachers, 
                immersive lessons, and a community of passionate learners.
              </p>

              {/* Key Features - Germanized */}
              <div className="grid grid-cols-2 gap-4 py-6">
                {[
                  { icon: Video, text: "200+ HD German Lessons" },
                  { icon: Users, text: "Live Gruppenunterricht" },
                  { icon: Award, text: "Offizielles Zertifikat" },
                  { icon: Clock, text: "Lebenslanger Zugang" },
                ].map((item, i) => (
                  <div key={i} className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-yellow-100 rounded-lg flex items-center justify-center flex-shrink-0">
                      <item.icon className="w-5 h-5 text-yellow-700" />
                    </div>
                    <span className="text-gray-800 font-medium">{item.text}</span>
                  </div>
                ))}
              </div>

              {/* CTA - Start learning German CTA */}
              <div className="flex flex-col sm:flex-row gap-4 pt-4">
                <a
                  href="https://mylanguageguru.com/buy/German-a1"
                  className="inline-flex items-center justify-center gap-2 bg-yellow-600 hover:bg-yellow-700 text-white text-lg font-semibold px-8 py-4 rounded-lg transition-colors"
                >
                  Jetzt Deutsch lernen – ₹999
                  <ArrowRight className="w-5 h-5" />
                </a>
                
                <a
                  href="#curriculum"
                  className="inline-flex items-center justify-center gap-2 bg-white hover:bg-gray-50 text-gray-900 text-lg font-semibold px-8 py-4 rounded-lg border-2 border-gray-200 transition-colors"
                >
                  <Play className="w-5 h-5 text-yellow-700" />
                  Kursdetails ansehen
                </a>
              </div>

              {/* Trust Indicators */}
              <div className="flex flex-wrap items-center gap-4 pt-4 text-sm text-gray-600">
                <div className="flex items-center gap-2">
                  <CheckCircle className="w-4 h-4 text-green-600" />
                  <span>30-Tage Geld-zurück-Garantie</span>
                </div>
                <div className="flex items-center gap-2">
                  <Shield className="w-4 h-4 text-yellow-700" />
                  <span>Sichere Bezahlung</span>
                </div>
                <div className="flex items-center gap-2">
                  <Zap className="w-4 h-4 text-yellow-600" />
                  <span>Sofortiger Zugang</span>
                </div>
              </div>
            </div>

            {/* RIGHT SIDE - Visuals */}
            <div className="relative">
              <div className="bg-gradient-to-br from-yellow-50 to-blue-50 rounded-2xl p-8 border border-gray-200">
                {/* Stats Cards - Germany themed */}
                <div className="grid grid-cols-2 gap-4 mb-6">
                  {[
                    { number: "5,000+", label: "Aktive Lerner", icon: Users },
                    { number: "4.9/5", label: "Kursbewertung", icon: Star },
                    { number: "200+", label: "Videos (Deutsch)", icon: Video },
                    { number: "95%", label: "Bestehensquote", icon: TrendingUp },
                  ].map((stat, i) => (
                    <div key={i} className="bg-white p-4 rounded-xl border border-gray-200">
                      <stat.icon className="w-6 h-6 text-yellow-700 mb-2" />
                      <div className="text-2xl font-bold text-gray-900">{stat.number}</div>
                      <div className="text-sm text-gray-600">{stat.label}</div>
                    </div>
                  ))}
                </div>

                {/* Trust Badges - Germanized */}
                <div className="space-y-3">
                  {[
                    { icon: Award, text: "Zertifizierte muttersprachliche Lehrer" },
                    { icon: Globe, text: "Goethe/TELC/TestDaF Vorbereitung" },
                    { icon: Headphones, text: "24/7 Deutsch-Support" },
                  ].map((badge, i) => (
                    <div key={i} className="flex items-center gap-3 bg-white p-4 rounded-lg border border-gray-200">
                      <badge.icon className="w-5 h-5 text-yellow-700" />
                      <span className="text-gray-700 font-medium">{badge.text}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* STATS SECTION - Germany style */}
      <section className="bg-yellow-600 py-16 px-3 sm:px-6 lg:px-8 xl:px-10 2xl:px-12">
        <div className="max-w-7xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
          {[
            { number: "5,000+", label: "Aktive Lerner" },
            { number: "4.9/5", label: "Kursbewertung" },
            { number: "200+", label: "Deutsch Videos" },
            { number: "95%", label: "Erfolgsquote" },
          ].map((stat, i) => (
            <div key={i}>
              <div className="text-4xl md:text-5xl font-bold text-white mb-2">{stat.number}</div>
              <div className="text-yellow-100 font-medium">{stat.label}</div>
            </div>
          ))}
        </div>
      </section>

      {/* WHAT YOU'LL GET - Germanized */}
      <section className="max-w-7xl mx-auto py-20 px-3 sm:px-6 lg:px-8 xl:px-10 2xl:px-12">
        <div className="text-center mb-16">
          <h2 className="text-4xl md:text-5xl font-bold mb-4 text-gray-900">
            Was Sie erhalten
          </h2>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto">
            Alles, was Sie brauchen, um Deutsch von Grund auf zu meistern!
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {[
            {
              icon: Video,
              title: "200+ Deutsche HD-Videolektionen",
              description: "Kompletter Kurs von A1 bis C1 – alle Lektionen in klarem Hochdeutsch.",
            },
            {
              icon: Headphones,
              title: "Deutsche Podcast-Serie",
              description: "Authentische Gespräche mit Kultur und Alltagsthemen aus Deutschland.",
            },
            {
              icon: BookOpen,
              title: "50+ Interaktive eBooks & Arbeitsblätter",
              description: "Downloadbare Arbeitshefte, Vokabeltrainer und Grammatikübersichten.",
            },
            {
              icon: MessageCircle,
              title: "AI Sprachpartner",
              description: "Rund um die Uhr deutsches Sprechen üben mit KI-basiertem Feedback.",
            },
            {
              icon: Users,
              title: "Deutsche Lerner-Community",
              description: "Tauschen Sie sich mit 5,000+ anderen Deutschlernenden aus ganz Indien aus.",
            },
            {
              icon: Globe,
              title: "Virtuelles Eintauchen (Immersion)",
              description: "Live-Klassen, die echte Alltagssituationen in Deutschland simulieren.",
            },
            {
              icon: Award,
              title: "Prüfungsvorbereitung (Goethe/TELC)",
              description: "Konzentrierte Vorbereitung auf Goethe-Zertifikate, TestDaF, TELC usw.",
            },
            {
              icon: Zap,
              title: "4.000+ Übungsaufgaben",
              description: "Quizze und Challenges für Grammatik, Wortschatz und Aussprache.",
            },
            {
              icon: Download,
              title: "Offline-Zugriff auf den Kurs",
              description: "Laden Sie alle Lektionen und Inhalte bequem herunter.",
            },
          ].map((feature, i) => (
            <div key={i} className="p-6 bg-white rounded-xl border border-gray-200 hover:border-yellow-400 hover:shadow-lg transition-all">
              <div className="w-12 h-12 bg-yellow-100 rounded-lg flex items-center justify-center mb-4">
                <feature.icon className="w-6 h-6 text-yellow-700" />
              </div>
              <h3 className="text-xl font-bold mb-3 text-gray-900">{feature.title}</h3>
              <p className="text-gray-700 leading-relaxed">{feature.description}</p>
            </div>
          ))}
        </div>
      </section>

      {/* CURRICULUM - Levels in German format */}
      <section id="curriculum" className="bg-gray-50 py-20 px-3 sm:px-6 lg:px-8 xl:px-10 2xl:px-12">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-4xl md:text-5xl font-bold mb-4 text-gray-900">
              Ihr Deutscher Lernfahrplan
            </h2>
            <p className="text-xl text-gray-600">
              Systematischer Pfad von A1 (Anfänger) bis C1 (fortgeschritten)
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[
              { level: "A1", title: "Anfänger", topics: ["Begrüßungen & Vorstellen", "Zahlen, Uhrzeit & Datum", "Präsens & einfache Sätze", "Alltagsgespräche"] },
              { level: "A2", title: "Grundstufe", topics: ["Vergangenheit & Zukunft", "Einkaufen & Essen", "Reisen auf Deutsch", "Ereignisse beschreiben"] },
              { level: "B1", title: "Mittelstufe", topics: ["Komplexere Grammatik", "Meinungen äußern", "Arbeit & Studium", "Kultur & Gesellschaft"] },
              { level: "B2", title: "Obere Mittelstufe", topics: ["Fortgeschrittene Grammatik", "Berufsdeutsch", "Wissenschaftliches Schreiben", "Diskutieren & Argumentieren"] },
              { level: "C1", title: "Fortgeschritten", topics: ["Muttersprache Beherrschen", "Professionelles Deutsch", "Literaturanalyse", "Expertenkommunikation"] },
              { level: "Prüfung", title: "Prüfungsvorbereitung", topics: ["Probetests (Goethe/TELC)", "Prüfungsstrategien", "Zeitmanagement", "Feedback von native Lehrern"] },
            ].map((module, i) => (
              <div key={i} className="bg-white p-6 rounded-xl border border-gray-200">
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-12 h-12 bg-yellow-600 rounded-lg flex items-center justify-center text-white font-bold">
                    {module.level}
                  </div>
                  <h3 className="text-xl font-bold text-gray-900">{module.title}</h3>
                </div>
                <ul className="space-y-2">
                  {module.topics.map((topic, j) => (
                    <li key={j} className="flex items-start gap-2 text-gray-700">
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

      {/* TESTIMONIALS - German-related students */}
      <section className="max-w-7xl mx-auto py-20 px-3 sm:px-6 lg:px-8 xl:px-10 2xl:px-12">
        <div className="text-center mb-16">
          <h2 className="text-4xl md:text-5xl font-bold mb-4 text-gray-900">
            Erfolgsgeschichten
          </h2>
          <p className="text-xl text-gray-600">
            Echte Ergebnisse von Deutschlernenden
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {[
            {
              name: "Amit Singh",
              location: "Pune",
              result: "Goethe-Zertifikat B1 bestanden",
              feedback: "Die deutsche Ausspracheübungen und Live-Klassen haben mir enorm geholfen, mich im Beruf zu integrieren.",
              rating: 5,
            },
            {
              name: "Sonal Mehra",
              location: "Kolkata",
              result: "Studium in Deutschland begonnen",
              feedback: "Mit diesem Kurs habe ich das Visuminterview und die Aufnahmeprüfung an der Uni München mit Bravour bestanden.",
              rating: 5,
            },
            {
              name: "Prashant Rao",
              location: "Hyderabad",
              result: "TELC B2 Zertifikat",
              feedback: "Mein Deutsch-Niveau ist von Grund auf auf B2 gewachsen. Die deutsche Community hat sehr motiviert.",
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
                <div className="w-12 h-12 rounded-full bg-yellow-600 flex items-center justify-center text-white font-bold text-xl">
                  {testimonial.name.charAt(0)}
                </div>
                <div>
                  <div className="font-bold text-gray-900">{testimonial.name}</div>
                  <div className="text-sm text-gray-600">{testimonial.location}</div>
                  <div className="text-sm font-semibold text-yellow-600 mt-1">{testimonial.result}</div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* GUARANTEES - Germany themed */}
      <section className="bg-gray-50 py-20 px-3 sm:px-6 lg:px-8 xl:px-10 2xl:px-12">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-4xl md:text-5xl font-bold mb-4 text-gray-900">
              Ihr Erfolg ist unser Versprechen
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              {
                icon: Shield,
                title: "30 Tage Geld-zurück",
                description: "Nicht zufrieden? Wir erstatten Ihnen innerhalb von 30 Tagen ohne Fragen den vollen Betrag zurück.",
              },
              {
                icon: Award,
                title: "Zertifizierte Deutschlehrer",
                description: "Lernen Sie ausschließlich mit erfahrenen und zertifizierten Muttersprachlern aus Deutschland & Österreich.",
              },
              {
                icon: Clock,
                title: "Lebenslanger Zugang",
                description: "Nur einmal zahlen – für lebenslangen Zugriff und alle zukünftigen Updates.",
              },
            ].map((guarantee, i) => (
              <div key={i} className="bg-white p-8 rounded-xl border border-gray-200 text-center">
                <div className="w-16 h-16 bg-yellow-100 rounded-full flex items-center justify-center mx-auto mb-6">
                  <guarantee.icon className="w-8 h-8 text-yellow-700" />
                </div>
                <h3 className="text-xl font-bold mb-3 text-gray-900">{guarantee.title}</h3>
                <p className="text-gray-700">{guarantee.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* PRICING CTA – Emphasis on German learning */}
      <section className="bg-yellow-600 py-20 px-3 sm:px-6 lg:px-8 xl:px-10 2xl:px-12">
        <div className="max-w-7xl mx-auto text-center">
          <h2 className="text-4xl md:text-5xl font-bold text-white mb-6">
            Starten Sie Ihre Reise ins Deutsche noch heute!
          </h2>
          <p className="text-xl text-yellow-100 mb-8">
            Jetzt Mitglied werden und erfolgreich Deutsch lernen
          </p>

          <div className="bg-white rounded-2xl p-8 mb-8">
            <div className="text-sm font-semibold text-yellow-700 mb-2 uppercase">
              Sonderangebot
            </div>
            <div className="text-6xl font-bold text-gray-900 mb-2">₹999</div>
            <div className="text-xl text-gray-500 line-through mb-4">Regulärer Preis: ₹24.999</div>
            <div className="bg-yellow-400 text-gray-900 px-6 py-3 rounded-lg font-bold text-lg mb-6 inline-block">
              Sparen Sie ₹24.000 (96% Rabatt)
            </div>

            <div className="space-y-3 text-left max-w-md mx-auto mb-8">
              {[
                "200+ Deutsche HD-Videolektionen",
                "Live-Gruppenunterricht",
                "50+ eBooks & Arbeitsblätter",
                "4.000+ Übungsaufgaben",
                "AI Sprachpartner",
                "Exklusive Community",
                "Prüfungsvorbereitung (Goethe/TELC)",
                "Lebenslanger Zugang & Updates",
                "30 Tage Geld-zurück-Garantie",
              ].map((item, i) => (
                <div key={i} className="flex items-center gap-3 text-gray-700">
                  <CheckCircle className="w-5 h-5 text-green-600 flex-shrink-0" />
                  <span className="font-medium">{item}</span>
                </div>
              ))}
            </div>

            <a
              href="https://mylanguageguru.com/buy/German-a1"
              className="inline-flex items-center gap-3 bg-yellow-600 hover:bg-yellow-700 text-white text-xl font-bold px-12 py-6 rounded-lg transition-colors"
            >
              Jetzt anmelden & Deutsch lernen
              <ArrowRight className="w-6 h-6" />
            </a>

            <div className="text-gray-600 text-sm mt-4">
              ⏰ Aktion endet bald! Nutzen Sie Ihre Chance jetzt.
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-6 text-white">
            <div className="flex items-center gap-2">
              <Shield className="w-5 h-5" />
              <span>Sichere Bezahlung</span>
            </div>
            <div className="flex items-center gap-2">
              <Clock className="w-5 h-5" />
              <span>Sofortiger Zugang</span>
            </div>
            <div className="flex items-center gap-2">
              <Award className="w-5 h-5" />
              <span>Zertifikat inklusive</span>
            </div>
          </div>
        </div>
      </section>      
    </div>
  );
}