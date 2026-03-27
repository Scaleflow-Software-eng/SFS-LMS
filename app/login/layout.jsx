const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://mylanguageguru.com";

export const metadata = {
  title: "Login - My Language Guru",
  description:
    "Sign in to your My Language Guru account to access your language courses, live classes, and learning dashboard. French, German, Spanish, Japanese, and IELTS students.",
  robots: {
    index: false,
    follow: true,
  },
  openGraph: {
    title: "Login - My Language Guru",
    description: "Sign in to access your language courses and learning dashboard.",
    url: `${baseUrl}/login`,
    type: "website",
  },
  alternates: {
    canonical: `${baseUrl}/login`,
  },
};

export default function LoginLayout({ children }) {
  return children;
}
