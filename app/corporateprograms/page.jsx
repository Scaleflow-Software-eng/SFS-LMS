import React from 'react'
import CorporatePrograms from '@/components/CorporatePrograms/CorporatePrograms'
import Header from '@/components/Common/Header'
import Footer from '@/components/Common/Footer'
import Script from 'next/script'

const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://mylanguageguru.com";

export const metadata = {
  title: "Corporate Language Training Programs - Business Language Courses | My Language Guru",
  description: "Enhance your team's language skills with My Language Guru's corporate language training programs. Customized French, German, Spanish, Japanese, and English courses for businesses. Professional language training for employees, executives, and teams.",
  keywords: [
    "corporate language training",
    "business language courses",
    "employee language training",
    "corporate French training",
    "corporate German courses",
    "business English training",
    "language training for companies"
  ],
  openGraph: {
    title: "Corporate Language Training Programs - My Language Guru",
    description: "Customized language training programs for businesses and corporate teams.",
    url: `${baseUrl}/corporateprograms`,
    type: "website",
    images: [{ url: `${baseUrl}/assets/LogoM.png`, width: 1200, height: 630, alt: "My Language Guru Corporate Training" }],
  },
  twitter: { card: "summary_large_image", title: "Corporate Language Training - My Language Guru", description: "Customized language training for businesses." },
  alternates: { canonical: `${baseUrl}/corporateprograms` },
}

const CorporateProgramsPage = () => {
  const structuredData = {
    "@context": "https://schema.org",
    "@type": "Service",
    "name": "Corporate Language Training",
    "description": "Customized language training programs for businesses",
    "provider": {
      "@type": "EducationalOrganization",
      "name": "My Language Guru"
    },
    "serviceType": "Corporate Training",
    "areaServed": "Worldwide"
  }

  return (
    <>
      <Script
        id="corporate-programs-structured-data"
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
      />
      <div>
        <Header />
        <main className="pt-0">
          <CorporatePrograms />
        </main>
        <Footer />
      </div>
    </>
  );
}

export default CorporateProgramsPage