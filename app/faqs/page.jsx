import React from "react"
import Header from "@/components/Common/Header"
import Faqs from "@/components/FAQs/Faqs"
import Footer from "@/components/Common/Footer"
import Script from 'next/script'

const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://mylanguageguru.com";

export const metadata = {
  title: "FAQs - Frequently Asked Questions | My Language Guru",
  description: "Find answers to frequently asked questions about My Language Guru language courses, enrollment process, payment options, course structure, certification, and more. Get help with French, German, Spanish, Japanese, and IELTS courses.",
  keywords: [
    "My Language Guru FAQs",
    "language course questions",
    "enrollment FAQ",
    "course information",
    "language learning help"
  ],
  openGraph: {
    title: "FAQs - My Language Guru",
    description: "Find answers to common questions about our language courses and services.",
    url: `${baseUrl}/faqs`,
    type: "website",
    images: [{ url: `${baseUrl}/assets/LogoM.png`, width: 1200, height: 630, alt: "My Language Guru FAQs" }],
  },
  twitter: { card: "summary_large_image", title: "FAQs - My Language Guru", description: "Frequently asked questions about our language courses." },
  alternates: { canonical: `${baseUrl}/faqs` },
}

const faqspage = () => {
  const structuredData = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    "mainEntity": [
      {
        "@type": "Question",
        "name": "What languages can I learn at My Language Guru?",
        "acceptedAnswer": {
          "@type": "Answer",
          "text": "We offer comprehensive courses in French, German, Spanish, Japanese, and IELTS preparation with expert native teachers."
        }
      },
      {
        "@type": "Question",
        "name": "Are the courses available online?",
        "acceptedAnswer": {
          "@type": "Answer",
          "text": "Yes, all our courses are available online with both live interactive classes and self-paced learning options."
        }
      },
      {
        "@type": "Question",
        "name": "Do you provide certification?",
        "acceptedAnswer": {
          "@type": "Answer",
          "text": "Yes, we provide certificates upon course completion and also prepare students for international exams like DELF, DALF, TEF, TCF, TestDaF, and Goethe-Zertifikat."
        }
      }
    ]
  }

  return (
    <>
      <Script
        id="faq-structured-data"
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
      />
      <div>
        <Header />
        <main className="pt-20">
          <Faqs/>
        </main>
        <Footer/>
      </div>
    </>
  );
}

export default faqspage;