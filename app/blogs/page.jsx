import React from "react";
import Header from "@/components/Common/Header";
import Blogs from "@/components/Blogs/Blogs";
import Footer from '@/components/Common/Footer'
import Script from 'next/script'

const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://mylanguageguru.com";

export const metadata = {
  title: "My Language Guru Learning Blog - Tips, Guides & Resources | My Language Guru",
  description: "Read our language learning blog for expert tips, study guides, grammar explanations, vocabulary building strategies, and success stories. Learn French, German, Spanish, Japanese, and IELTS preparation tips from native teachers.",
  keywords: [
    "language learning blog",
    "French learning tips",
    "German study guide",
    "Spanish grammar blog",
    "Japanese learning resources",
    "IELTS preparation tips",
    "language learning articles"
  ],
  openGraph: {
    title: "My Language Guru Language Learning Blog",
    description: "Expert tips, guides, and resources for mastering languages from our native teachers.",
    url: `${baseUrl}/blogs`,
    type: "website",
    images: [{ url: `${baseUrl}/assets/LogoM.png`, width: 1200, height: 630, alt: "My Language Guru Blog" }],
  },
  twitter: { card: "summary_large_image", title: "Language Learning Blog - My Language Guru", description: "Expert tips and guides for French, German, Spanish, Japanese, IELTS." },
  alternates: { canonical: `${baseUrl}/blogs` },
}

const blogspage = () => {
  const structuredData = {
    "@context": "https://schema.org",
    "@type": "Blog",
    "name": "My Language Guru Blog",
    "description": "Language learning blog with tips, guides, and resources",
    "url": `${process.env.NEXT_PUBLIC_SITE_URL || 'https://mylanguageguru.com'}/blogs`,
    "publisher": {
      "@type": "Organization",
      "name": "My Language Guru"
    }
  }

  return (
    <>
      <Script
        id="blog-structured-data"
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
      />
      <div>
        <Header/>
        <main className="pt-16">
          <Blogs/>
        </main>
        <Footer />
      </div>
    </>
  );
}

export default blogspage;