import React from 'react'
import FreeResources from '@/components/Resources/FreeResources'
import Header from '@/components/Common/Header'
import Footer from '@/components/Common/Footer'
import Script from 'next/script'

const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://mylanguageguru.com";

export const metadata = {
  title: "Free Language Learning Resources - Grammar, Vocabulary & Practice Tests | My Language Guru",
  description: "Access free language learning resources at My Language Guru. Download grammar guides, vocabulary lists, practice tests for DELF, DALF, TEF, TCF, TestDaF, Goethe-Zertifikat, and IELTS. Free study materials for French, German, Spanish, Japanese, and IELTS preparation.",
  keywords: [
    "free language resources",
    "French grammar guide",
    "German vocabulary",
    "IELTS practice tests",
    "language study materials",
    "free language learning",
    "DELF practice tests",
    "TestDaF preparation materials"
  ],
  openGraph: {
    title: "Free Language Learning Resources - My Language Guru",
    description: "Access free grammar guides, vocabulary lists, and practice tests for all languages.",
    url: `${baseUrl}/resources`,
    type: "website",
    images: [{ url: `${baseUrl}/assets/LogoM.png`, width: 1200, height: 630, alt: "My Language Guru Free Resources" }],
  },
  twitter: { card: "summary_large_image", title: "Free Language Resources - My Language Guru", description: "Free grammar, vocabulary, and practice tests." },
  alternates: { canonical: `${baseUrl}/resources` },
}

const ResourcePage = () => {
  const structuredData = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    "name": "Free Language Learning Resources",
    "description": "Free resources for language learning including grammar guides, vocabulary, and practice tests",
    "url": `${process.env.NEXT_PUBLIC_SITE_URL || 'https://mylanguageguru.com'}/resources`
  }

  return (
    <>
      <Script
        id="resources-structured-data"
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
      />
      <div>
        <Header />
        <main className="">
          <FreeResources/>
        </main>
        <Footer />
      </div>
    </>
  );
}

export default ResourcePage