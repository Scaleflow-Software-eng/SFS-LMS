import { Geist, Geist_Mono } from "next/font/google";
import Script from "next/script";
import "./globals.css";
import ConditionalChatBots from "@/components/ChatBot/ConditionalChatBots";
import RootLayoutClient from "./layout-client";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

/* ================= METADATA ================= */

export const metadata = {
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_SITE_URL || "https://mylanguageguru.com"
  ),
  title: {
    default: "My Language Guru – Learn French & Foreign Languages Online for Students & Professionals",
    template:
      "%s | My Language Guru | Learn French, German, English and prepare for TEF, TCF, DELF, DALF and IELTS",
  },
  description:
    "My Language Guru (MLG) – Learn French online and 12+ languages. Expert native teachers, TEF/TCF/DELF/DALF/IELTS preparation. Join 5000+ students. mylanguageguru.com",
  keywords: [
    "My Language Guru",
    "mylanguageguru",
    "MLG",
    "learn french",
    "learn French",
    "learn French online",
    "online language school",
    "French classes online",
    "German classes online",
    "IELTS preparation online",
    "TEF exam preparation",
    "TCF exam preparation",
    "DELF DALF preparation",
    "language certification courses",
    "French, German, English, TEF, TCF, DELF, DALF, IELTS",
    "my language guru",
    "my language guru online",
    "my language guru online courses",
    "my language guru online courses for french",
    "my language guru french",
  ],
  authors: [{ name: "My Language Guru" }],
  creator: "My Language Guru",
  publisher: "My Language Guru",
  alternates: {
    canonical: process.env.NEXT_PUBLIC_SITE_URL || "https://mylanguageguru.com",
  },
  robots: {
    index: true,
    follow: true,
  },
  verification: {
    google: "0sWBhUKbj_HkNNt0VO8oy89YKvw-60KcRpsbg0aQv4c",
  },
  openGraph: {
    type: "website",
    siteName: "My Language Guru",
    title: "My Language Guru (MLG) – Learn French Online & 12+ Languages",
    description:
      "Learn French online with My Language Guru. German, English, TEF, TCF, DELF, DALF, IELTS. Expert teachers. Join 5000+ students. mylanguageguru.com",
    url: "https://mylanguageguru.com",
    images: [
      {
        url: "https://mylanguageguru.com/assets/LogoM.png",
        width: 1200,
        height: 630,
        alt: "My Language Guru",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "My Language Guru (MLG) – Learn French Online",
    description:
      "Learn French online with My Language Guru. Expert teachers, TEF/TCF/DELF. Join 5000+ students.",
    images: ["/assets/LogoM.png"],
  },
};

export const viewport = {
  width: "device-width",
  initialScale: 1,
};

/* ================= LAYOUT ================= */

export default function RootLayout({ children }) {
  const organizationSchema = {
    "@context": "https://schema.org",
    "@type": "EducationalOrganization",
    "@id": "https://mylanguageguru.com/#organization",
    name: "My Language Guru",
    alternateName: ["MLG", "MyLanguageGuru", "mylanguageguru", "My Language Guru"],
    url: "https://mylanguageguru.com",
    logo: {
      "@type": "ImageObject",
      url: "https://mylanguageguru.com/assets/LogoM.png",
    },
    description:
      "My Language Guru (MLG) is an online language school. Learn French, German, English and 12+ languages. TEF, TCF, DELF, DALF, IELTS preparation with expert native teachers.",
    sameAs: [
      "https://www.instagram.com/mylanguageguru",
      "https://www.facebook.com/mylanguageguru",
      "https://www.linkedin.com/company/mylanguageguru",
    ],
  };

  const websiteSchema = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": "https://mylanguageguru.com/#website",
    name: "My Language Guru",
    alternateName: ["MLG", "mylanguageguru"],
    url: "https://mylanguageguru.com",
    description: "Learn French online with My Language Guru. Expert courses in French, German, Spanish, IELTS and more.",
    publisher: {
      "@id": "https://mylanguageguru.com/#organization",
    },
  };

  return (
    <html lang="en">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        <RootLayoutClient>
          {/* Google Analytics */}
          <Script
            src="https://www.googletagmanager.com/gtag/js?id=G-YVB93G3PTV"
            strategy="afterInteractive"
          />
          <Script
            id="google-analytics"
            strategy="afterInteractive"
            dangerouslySetInnerHTML={{
              __html: `
                window.dataLayer = window.dataLayer || [];
                function gtag(){dataLayer.push(arguments);}
                gtag('js', new Date());
                gtag('config', 'G-YVB93G3PTV');
              `,
            }}
          />

          {/* Structured Data */}
          <Script
            id="organization-schema"
            type="application/ld+json"
            dangerouslySetInnerHTML={{
              __html: JSON.stringify(organizationSchema),
            }}
          />

          <Script
            id="website-schema"
            type="application/ld+json"
            dangerouslySetInnerHTML={{
              __html: JSON.stringify(websiteSchema),
            }}
          />

          {children}
          <ConditionalChatBots />
        </RootLayoutClient>
      </body>
    </html>
  );
}
