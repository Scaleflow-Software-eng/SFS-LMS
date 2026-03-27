import React from 'react'
import Header from '@/components/Common/Header'
import AboutPage from '@/components/About/About'
import Footer from '@/components/Common/Footer'
import Script from 'next/script'

const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://mylanguageguru.com'

export const metadata = {
  title: "About Us - My Language Guru",
  description: "Learn about My Language Guru - India's leading online language learning platform. Discover our mission, expert native teachers, innovative teaching methods, and commitment to helping 50,000+ students master French, German, Spanish, Japanese, and IELTS.",
  keywords: [
    "about My Language Guru",
    "language learning platform India",
    "online language school",
    "native language teachers",
    "language education company",
    "French German Spanish Japanese IELTS courses"
  ],
  openGraph: {
    title: "About Us - My Language Guru",
    description: "Discover our mission to make language learning accessible, engaging, and effective for students worldwide.",
    url: `${baseUrl}/about`,
    type: "website",
    images: [{ url: `${baseUrl}/assets/LogoM.png`, width: 1200, height: 630, alt: "My Language Guru" }],
  },
  twitter: { card: "summary_large_image", title: "About Us - My Language Guru", description: "Discover our mission and expert native teachers." },
  alternates: { canonical: `${baseUrl}/about` },
}

const page = () => {
  const structuredData = {
    "@context": "https://schema.org",
    "@type": "AboutPage",
    "name": "About My Language Guru",
    "description": "My Language Guru is a leading online language learning platform offering courses in French, German, Spanish, Japanese, and IELTS preparation.",
    "url": `${process.env.NEXT_PUBLIC_SITE_URL || 'https://mylanguageguru.com'}/about`,
    "mainEntity": {
      "@type": "Organization",
      "name": "My Language Guru",
      "foundingDate": "2020",
      "numberOfEmployees": "50-100",
      "description": "Online language learning platform"
    }
  }

  return (
    <>
      <Script
        id="about-structured-data"
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
      />
      <div>
        <Header />
        <main className="pt-13">
          <AboutPage/>
        </main>
        <Footer />
      </div>
    </>
  )
}

export default page