import React from 'react';
import ShopPage from '@/components/Shop/Shop';
import Header from '@/components/Common/Header';
import Footer from '@/components/Common/Footer'
import Script from 'next/script'

const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://mylanguageguru.com";

export const metadata = {
  title: "Language Courses Shop - Buy French, German, Spanish, Japanese & IELTS Courses",
  description: "Browse and purchase language courses at My Language Guru. Choose from French, German, Spanish, Japanese, and IELTS preparation courses. Live classes and self-paced options available. Start your language learning journey today!",
  keywords: [
    "buy language courses online",
    "French course purchase",
    "German course buy",
    "Spanish course online",
    "Japanese lessons purchase",
    "IELTS course buy",
    "language learning courses",
    "online course shop"
  ],
  openGraph: {
    title: "Language Courses Shop - Buy Online Language Courses",
    description: "Browse and purchase comprehensive language courses with expert native teachers. Live and self-paced options available.",
    url: `${baseUrl}/shop`,
    type: "website",
    images: [{ url: `${baseUrl}/assets/LogoM.png`, width: 1200, height: 630, alt: "My Language Guru Shop" }],
  },
  twitter: { card: "summary_large_image", title: "Language Courses Shop - My Language Guru", description: "Buy French, German, Spanish, Japanese & IELTS courses." },
  alternates: { canonical: `${baseUrl}/shop` },
}

const Shop = () => {
  const structuredData = {
    "@context": "https://schema.org",
    "@type": "Store",
    "name": "My Language Guru Course Shop",
    "description": "Online store for language learning courses",
    "url": `${process.env.NEXT_PUBLIC_SITE_URL || 'https://mylanguageguru.com'}/shop`,
    "seller": {
      "@type": "EducationalOrganization",
      "name": "My Language Guru"
    }
  }

  return (
    <>
      <Script
        id="shop-structured-data"
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
      />
      <div>
        <Header />
        <main className="pt-0">
          <ShopPage/>
        </main>
        <Footer />
      </div>
    </>
  );
}

export default Shop;