import type { Metadata } from "next";
import { Inter, Sora } from "next/font/google";
import ThemeProvider from "@/components/providers/ThemeProvider";
import MotionProvider from "@/components/motion/MotionProvider";
import ScrollProgress from "@/components/motion/ScrollProgress";
import { site } from "@/config/site";
import "./globals.css";

function jsonLdPerson(): string {
  const person = {
    "@context": "https://schema.org",
    "@type": "Person",
    name: "Aurang Zeb",
    url: siteOrigin(),
    sameAs: [site.linkedIn, site.github],
  };
  return JSON.stringify(person).replace(/</g, "\\u003c");
}

const sora = Sora({
  variable: "--font-sora",
  subsets: ["latin"],
  display: "swap",
});

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
});

function siteOrigin(): string {
  const raw = process.env.NEXT_PUBLIC_SITE_URL;
  const fallback = "http://localhost:3000";
  if (!raw) {
    if (process.env.NODE_ENV === "production") {
      // TODO(me): set the final production domain in NEXT_PUBLIC_SITE_URL
      throw new Error(
        "Missing environment variable NEXT_PUBLIC_SITE_URL. Add it to .env.local and restart the dev server."
      );
    }
    return fallback;
  }
  try {
    new URL(raw);
  } catch {
    if (process.env.NODE_ENV === "production") {
      // TODO(me): set the final production domain in NEXT_PUBLIC_SITE_URL
      throw new Error(
        `Invalid environment variable NEXT_PUBLIC_SITE_URL: "${raw}" is not a valid URL.`
      );
    }
    return fallback;
  }
  return raw;
}

export const metadata: Metadata = {
  metadataBase: new URL(siteOrigin()),
  title: {
    default: "Aurang Zeb | AI & Software Developer",
    template: "%s | Aurang Zeb",
  },
  description:
    "Portfolio of Aurang Zeb, a BS Artificial Intelligence student at Sir Syed CASE Institute of Technology, Islamabad. Specializing in AI/ML, software development, and full-stack web engineering.",
  authors: [{ name: "Aurang Zeb" }],
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  alternates: {
    canonical: "/",
  },
  openGraph: {
    type: "website",
    locale: "en_US",
    url: "/",
    title: "Aurang Zeb | AI & Software Developer",
    description:
      "Portfolio of Aurang Zeb, a BS Artificial Intelligence student specializing in AI/ML, software development, and full-stack web engineering.",
    siteName: "Aurang Zeb Portfolio",
    images: [{ url: "/opengraph-image" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Aurang Zeb | AI & Software Developer",
    description:
      "Portfolio of Aurang Zeb, a BS Artificial Intelligence student specializing in AI/ML, software development, and full-stack web engineering.",
    images: ["/opengraph-image"],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${sora.variable} ${inter.variable} h-full antialiased`} suppressHydrationWarning>
      <body className="min-h-full flex flex-col">
        <ScrollProgress />
        {/* Skip to main content link for accessibility */}
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:absolute focus:z-50 focus:p-4 focus:bg-white focus:text-blue-600 focus:border-2 focus:border-blue-600 focus:rounded-md focus:outline-none"
        >
          Skip to main content
        </a>
        <ThemeProvider>
          <MotionProvider>{children}</MotionProvider>
        </ThemeProvider>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: jsonLdPerson() }}
        />
      </body>
    </html>
  );
}