import React from "react";
import Header from "@/components/Common/Header";
import Japanese from "@/components/Courses/Japanese/Japanese";
import Footer from '@/components/Common/Footer'
import Script from 'next/script'

export const metadata = {
  title: "Japanese Courses Online - Learn Japanese with Native Teachers | My Language Guru",
  description: "Master Japanese with expert native teachers at My Language Guru. Comprehensive Japanese courses from beginner to advanced levels, JLPT exam preparation, live interactive classes, and certification programs. Join students learning Japanese online.",
  keywords: [
    "Japanese courses online",
    "learn Japanese online",
    "Japanese classes India",
    "JLPT preparation",
    "Japanese N5 N4 N3 N2 N1",
    "Japanese grammar",
    "Japanese vocabulary",
    "Hiragana Katakana Kanji",
    "native Japanese teachers",
    "Japanese certification",
    "online Japanese school"
  ],
  openGraph: {
    title: "Japanese Courses Online - Learn Japanese with Native Teachers",
    description: "Comprehensive Japanese courses from beginner to advanced levels with expert native teachers. JLPT exam preparation included.",
    url: `${process.env.NEXT_PUBLIC_SITE_URL || 'https://mylanguageguru.com'}/courses/japanese`,
    type: "website",
    images: [{
      url: "/assets/japan.webp",
      width: 1200,
      height: 630,
      alt: "Japanese Language Courses - My Language Guru"
    }]
  },
  alternates: {
    canonical: `${process.env.NEXT_PUBLIC_SITE_URL || 'https://mylanguageguru.com'}/courses/japanese`,
  },
}

const JapanesePage = () => {
  const structuredData = {
    "@context": "https://schema.org",
    "@type": "Course",
    "name": "Japanese Language Courses",
    "description": "Comprehensive Japanese language courses from beginner to advanced levels with expert native teachers",
    "provider": {
      "@type": "EducationalOrganization",
      "name": "My Language Guru",
      "url": process.env.NEXT_PUBLIC_SITE_URL || "https://mylanguageguru.com"
    },
    "courseCode": "JAPANESE",
    "educationalLevel": "Beginner to Advanced",
    "teaches": "Japanese Language",
    "inLanguage": ["Japanese", "English"],
    "offers": {
      "@type": "Offer",
      "category": "Education",
      "availability": "https://schema.org/InStock"
    }
  }

  return (
    <>
      <Script
        id="japanese-course-structured-data"
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
      />
      <div>
        <Header/>
        <main className="pt-16"> 
          <Japanese/>
        </main>
        <Footer />
      </div>
    </>
  )
}

export default JapanesePage