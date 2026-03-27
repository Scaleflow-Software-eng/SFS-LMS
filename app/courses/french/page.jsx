import React from "react";
import Header from "@/components/Common/Header";
import French from "@/components/Courses/French/French";
import Footer from '@/components/Common/Footer'
import Script from 'next/script'

export const metadata = {
  title: "French Courses Online - Learn French with Native Teachers | My Language Guru",
  description: "Master French with expert native teachers at My Language Guru. Comprehensive French courses from A1 to C1, DELF/DALF/TEF/TCF exam preparation, live interactive classes, and certification programs. Join 5,000+ students learning French online.",
  keywords: [
    "learn french",
    "learn French",
    "learn French online",
    "My Language Guru",
    "MLG",
    "mylanguageguru",
    "French courses online",
    "French classes India",
    "DELF DALF preparation",
    "TEF TCF exam prep",
    "French A1 A2 B1 B2 C1",
    "French grammar",
    "French vocabulary",
    "French pronunciation",
    "native French teachers",
    "French certification",
    "online French school"
  ],
  openGraph: {
    title: "Learn French Online - My Language Guru (MLG) French Courses",
    description: "Comprehensive French courses from beginner to advanced levels with expert native teachers. DELF/DALF/TEF/TCF exam preparation included.",
    url: `${process.env.NEXT_PUBLIC_SITE_URL || 'https://mylanguageguru.com'}/courses/french`,
    type: "website",
    images: [{
      url: "/assets/frenchbg.jpg",
      width: 1200,
      height: 630,
      alt: "French Language Courses - My Language Guru"
    }]
  },
  alternates: {
    canonical: `${process.env.NEXT_PUBLIC_SITE_URL || 'https://mylanguageguru.com'}/courses/french`,
  },
}

const FrenchPage = () => {
  const structuredData = {
    "@context": "https://schema.org",
    "@type": "Course",
    "name": "Learn French Online - French Language Courses",
    "description": "Learn French online with My Language Guru (MLG). Comprehensive French courses from beginner to advanced, DELF/DALF/TEF/TCF preparation with expert native teachers.",
    "provider": {
      "@type": "EducationalOrganization",
      "name": "My Language Guru",
      "alternateName": "MLG",
      "url": process.env.NEXT_PUBLIC_SITE_URL || "https://mylanguageguru.com"
    },
    "courseCode": "FRENCH",
    "educationalLevel": "Beginner to Advanced",
    "teaches": "French Language",
    "inLanguage": ["French", "English"],
    "offers": {
      "@type": "Offer",
      "category": "Education",
      "availability": "https://schema.org/InStock"
    }
  }

  return (
    <>
      <Script
        id="french-course-structured-data"
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
      />
      <div>
        <Header/>
        <main className=""> 
          <French/>
        </main>
        <Footer />
      </div>
    </>
  )
}

export default FrenchPage