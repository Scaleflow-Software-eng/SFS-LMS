import React from "react";
import Header from "@/components/Common/Header";
import English from "@/components/Courses/ILETS/English";
import Footer from '@/components/Common/Footer'
import Script from 'next/script'

export const metadata = {
  title: "IELTS Preparation Courses Online - Expert IELTS Training | My Language Guru",
  description: "Excel in IELTS with expert preparation courses at My Language Guru. Comprehensive IELTS training covering Listening, Reading, Writing, and Speaking modules. Practice tests, mock exams, and personalized feedback. Achieve your target band score with our proven IELTS preparation program.",
  keywords: [
    "IELTS preparation online",
    "IELTS course India",
    "IELTS training",
    "IELTS practice tests",
    "IELTS mock exams",
    "IELTS band score",
    "IELTS Listening Reading Writing Speaking",
    "IELTS exam preparation",
    "online IELTS classes"
  ],
  openGraph: {
    title: "IELTS Preparation Courses Online - Expert IELTS Training",
    description: "Comprehensive IELTS preparation with expert trainers. Practice tests, mock exams, and personalized feedback to achieve your target band score.",
    url: `${process.env.NEXT_PUBLIC_SITE_URL || 'https://mylanguageguru.com'}/courses/ilets`,
    type: "website",
  },
  alternates: {
    canonical: `${process.env.NEXT_PUBLIC_SITE_URL || 'https://mylanguageguru.com'}/courses/ilets`,
  },
}

const EnglishPage = () => {
  const structuredData = {
    "@context": "https://schema.org",
    "@type": "Course",
    "name": "IELTS Preparation Courses",
    "description": "Comprehensive IELTS preparation courses covering all four modules: Listening, Reading, Writing, and Speaking",
    "provider": {
      "@type": "EducationalOrganization",
      "name": "My Language Guru",
      "url": process.env.NEXT_PUBLIC_SITE_URL || "https://mylanguageguru.com"
    },
    "courseCode": "IELTS",
    "educationalLevel": "Intermediate to Advanced",
    "teaches": "IELTS Test Preparation",
    "inLanguage": ["English"],
    "offers": {
      "@type": "Offer",
      "category": "Education",
      "availability": "https://schema.org/InStock"
    }
  }

  return (
    <>
      <Script
        id="ielts-course-structured-data"
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
      />
      <div>
        <Header/>
        <main className="pt-16"> 
          <English/>
        </main>
        <Footer />
      </div>
    </>
  )
}

export default EnglishPage