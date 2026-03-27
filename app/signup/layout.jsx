const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://mylanguageguru.com";

export const metadata = {
  title: "Sign Up - Create Account | My Language Guru",
  description:
    "Create your free My Language Guru account and start learning French, German, Spanish, Japanese, or prepare for IELTS. Join 5,000+ students with expert native teachers. Free trial available.",
  keywords: [
    "sign up My Language Guru",
    "create language learning account",
    "register for French course",
    "free trial language course",
  ],
  openGraph: {
    title: "Sign Up - My Language Guru",
    description: "Create your account and start your language learning journey. Free trial available.",
    url: `${baseUrl}/signup`,
    type: "website",
  },
  alternates: {
    canonical: `${baseUrl}/signup`,
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function SignupLayout({ children }) {
  return children;
}
