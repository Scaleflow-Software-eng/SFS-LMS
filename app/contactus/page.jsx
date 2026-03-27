import Header from "@/components/Common/Header";
import ContactUs from "@/components/ContactUs/ContactUs";
import Footer from '@/components/Common/Footer'
import Script from 'next/script'

const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://mylanguageguru.com";

export const metadata = {
  title: "Contact Us - Get in Touch | My Language Guru",
  description: "Contact My Language Guru for inquiries about our language courses, enrollment, support, or partnerships. Reach out via email, phone, or contact form. We're here to help you start your language learning journey.",
  keywords: [
    "contact My Language Guru",
    "language course inquiry",
    "enrollment support",
    "language learning help",
    "course information"
  ],
  openGraph: {
    title: "Contact Us - My Language Guru",
    description: "Get in touch with our team for course inquiries, support, or partnerships.",
    url: `${baseUrl}/contactus`,
    type: "website",
    images: [{ url: `${baseUrl}/assets/LogoM.png`, width: 1200, height: 630, alt: "My Language Guru Contact" }],
  },
  twitter: { card: "summary_large_image", title: "Contact Us - My Language Guru", description: "Get in touch for course inquiries and support." },
  alternates: { canonical: `${baseUrl}/contactus` },
}

const contactuspage = () => {
  const structuredData = {
    "@context": "https://schema.org",
    "@type": "ContactPage",
    "name": "Contact My Language Guru",
    "description": "Contact page for My Language Guru language learning platform",
    "url": `${process.env.NEXT_PUBLIC_SITE_URL || 'https://mylanguageguru.com'}/contactus`,
    "mainEntity": {
      "@type": "Organization",
      "name": "My Language Guru",
      "contactPoint": {
        "@type": "ContactPoint",
        "contactType": "Customer Service",
        "availableLanguage": ["English", "French", "German", "Spanish", "Japanese"]
      }
    }
  }

  return (
    <>
      <Script
        id="contact-structured-data"
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
      />
      <div>
        <Header/>
        <main className="pt-20">
          <ContactUs/>
        </main>
        <Footer />
      </div>
    </>
  );
}
export default contactuspage;