import React from "react";
import Header from "@/components/Common/Header";
import Spanish from "@/components/Courses/Spanish/Spanish";
import Footer from '@/components/Common/Footer'
import Script from 'next/script'

export const metadata = {
  title: "Spanish Courses Online - Learn Spanish with Native Teachers | My Language Guru",
  description: "Master Spanish with expert native teachers at My Language Guru. Comprehensive Spanish courses from beginner to advanced levels, live interactive classes, and certification programs. Join students learning Spanish online.",
  keywords: [
    "Spanish courses online",
    "learn Spanish online",
    "Spanish classes India",
    "Spanish A1 A2 B1 B2 C1",
    "Spanish grammar",
    "Spanish vocabulary",
    "native Spanish teachers",
    "Spanish certification",
    "online Spanish school"
  ],
  openGraph: {
    title: "Spanish Courses Online - Learn Spanish with Native Teachers",
    description: "Comprehensive Spanish courses from beginner to advanced levels with expert native teachers.",
    url: `${process.env.NEXT_PUBLIC_SITE_URL || 'https://mylanguageguru.com'}/courses/spanish`,
    type: "website",
    images: [{
      url: "/assets/spain.jpg",
      width: 1200,
      height: 630,
      alt: "Spanish Language Courses - My Language Guru"
    }]
  },
  alternates: {
    canonical: `${process.env.NEXT_PUBLIC_SITE_URL || 'https://mylanguageguru.com'}/courses/spanish`,
  },
}

const SpanishPage = () => {
  const structuredData = {
    "@context": "https://schema.org",
    "@type": "Course",
    "name": "Spanish Language Courses",
    "description": "Comprehensive Spanish language courses from beginner to advanced levels with expert native teachers",
    "provider": {
      "@type": "EducationalOrganization",
      "name": "My Language Guru",
      "url": process.env.NEXT_PUBLIC_SITE_URL || "https://mylanguageguru.com"
    },
    "courseCode": "SPANISH",
    "educationalLevel": "Beginner to Advanced",
    "teaches": "Spanish Language",
    "inLanguage": ["Spanish", "English"],
    "offers": {
      "@type": "Offer",
      "category": "Education",
      "availability": "https://schema.org/InStock"
    }
  }

  return (
    <>
      <Script
        id="spanish-course-structured-data"
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
      />
      <div>
        <Header/>
        <main className="pt-16"> 
          <Spanish/>
        </main>
        <Footer />
      </div>
    </>
  )
}

export default SpanishPage