import React from "react";
import SuccessStories from "@/components/SuccessStories/SuccessStories";
import Header from "@/components/Common/Header";
import Footer from "@/components/Common/Footer";
import Script from 'next/script'

const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://mylanguageguru.com";

export const metadata = {
  title: "Success Stories - Student Achievements | My Language Guru",
  description: "Read inspiring success stories from My Language Guru students who have mastered French, German, Spanish, Japanese, and achieved their IELTS goals. Real testimonials, achievements, and learning journeys from our 50,000+ students.",
  keywords: [
    "language learning success stories",
    "student testimonials",
    "French learning success",
    "German course reviews",
    "IELTS success stories",
    "language course reviews"
  ],
  openGraph: {
    title: "Success Stories - My Language Guru",
    description: "Inspiring success stories from students who have achieved their language learning goals.",
    url: `${baseUrl}/successstories`,
    type: "website",
    images: [{ url: `${baseUrl}/assets/LogoM.png`, width: 1200, height: 630, alt: "My Language Guru Success Stories" }],
  },
  twitter: { card: "summary_large_image", title: "Success Stories - My Language Guru", description: "Real student achievements and testimonials." },
  alternates: { canonical: `${baseUrl}/successstories` },
}

const SuccessStoriesPage = () => {
  const structuredData = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    "name": "Success Stories",
    "description": "Student success stories and testimonials",
    "url": `${process.env.NEXT_PUBLIC_SITE_URL || 'https://mylanguageguru.com'}/successstories`
  }

  return (
    <>
      <Script
        id="success-stories-structured-data"
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
      />
      <div>
        <Header/>
        <main className="">
          <SuccessStories/>
        </main>
        <Footer />
      </div>
    </>
  );
}

export default SuccessStoriesPage;