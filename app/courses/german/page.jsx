import Header from "@/components/Common/Header";
import German from "@/components/Courses/German/German";
import Footer from '@/components/Common/Footer'
import Script from 'next/script'

export const metadata = {
  title: "German Courses Online - Learn German with Native Teachers | My Language Guru",
  description: "Master German with expert native teachers at My Language Guru. Comprehensive German courses from A1 to C1, TestDaF and Goethe-Zertifikat exam preparation, live interactive classes, and certification programs. Join thousands of students learning German online.",
  keywords: [
    "German courses online",
    "learn German online",
    "German classes India",
    "TestDaF preparation",
    "Goethe-Zertifikat exam prep",
    "German A1 A2 B1 B2 C1",
    "German grammar",
    "German vocabulary",
    "native German teachers",
    "German certification",
    "online German school"
  ],
  openGraph: {
    title: "German Courses Online - Learn German with Native Teachers",
    description: "Comprehensive German courses from beginner to advanced levels with expert native teachers. TestDaF and Goethe-Zertifikat exam preparation included.",
    url: `${process.env.NEXT_PUBLIC_SITE_URL || 'https://mylanguageguru.com'}/courses/german`,
    type: "website",
    images: [{
      url: "/assets/germany.webp",
      width: 1200,
      height: 630,
      alt: "German Language Courses - My Language Guru"
    }]
  },
  alternates: {
    canonical: `${process.env.NEXT_PUBLIC_SITE_URL || 'https://mylanguageguru.com'}/courses/german`,
  },
}

const GermanPage = () => {
  const structuredData = {
    "@context": "https://schema.org",
    "@type": "Course",
    "name": "German Language Courses",
    "description": "Comprehensive German language courses from beginner to advanced levels with expert native teachers",
    "provider": {
      "@type": "EducationalOrganization",
      "name": "My Language Guru",
      "url": process.env.NEXT_PUBLIC_SITE_URL || "https://mylanguageguru.com"
    },
    "courseCode": "GERMAN",
    "educationalLevel": "Beginner to Advanced",
    "teaches": "German Language",
    "inLanguage": ["German", "English"],
    "offers": {
      "@type": "Offer",
      "category": "Education",
      "availability": "https://schema.org/InStock"
    }
  }

  return (
    <>
      <Script
        id="german-course-structured-data"
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
      />
      <div>
        <Header/>
        <main className=""> 
          <German/>
        </main>
        <Footer />
      </div>
    </>
  )
}

export default GermanPage