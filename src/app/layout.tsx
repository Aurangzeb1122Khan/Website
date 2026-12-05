import type { Metadata } from "next";
import ThemeProvider from "@/components/providers/ThemeProvider";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL("https://aurangzeb.dev"),
  title: {
    default: "Aurang Zeb | AI & Software Developer",
    template: "%s | Aurang Zeb",
  },
  description:
    "Portfolio of Aurang Zeb, a BS Artificial Intelligence student at Sir Syed CASE Institute of Technology, Islamabad. Specializing in AI/ML, software development, and full-stack web engineering.",
  keywords: [
    "Aurang Zeb",
    "AI Developer",
    "Software Engineer",
    "Machine Learning",
    "Artificial Intelligence",
    "Portfolio",
    "Next.js",
    "React",
    "TypeScript",
    "Supabase",
  ],
  authors: [{ name: "Aurang Zeb", url: "https://aurangzeb.dev" }],
  creator: "Aurang Zeb",
  publisher: "Aurang Zeb",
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
  openGraph: {
    type: "website",
    locale: "en_US",
    url: "https://aurangzeb.dev",
    title: "Aurang Zeb | AI & Software Developer",
    description:
      "Portfolio of Aurang Zeb, a BS Artificial Intelligence student specializing in AI/ML, software development, and full-stack web engineering.",
    siteName: "Aurang Zeb Portfolio",
    images: [
      {
        url: "/og-image.png",
        width: 1200,
        height: 630,
        alt: "Aurang Zeb - AI & Software Developer Portfolio",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Aurang Zeb | AI & Software Developer",
    description:
      "Portfolio of Aurang Zeb, a BS Artificial Intelligence student specializing in AI/ML, software development, and full-stack web engineering.",
    images: ["/og-image.png"],
    creator: "@aurangzeb_ai",
  },
  verification: {
    google: "google-site-verification-code",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full antialiased" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://qiazekkkmszlusmstnin.supabase.co" />
        <link rel="dns-prefetch" href="https://qiazekkkmszlusmstnin.supabase.co" />
      </head>
      <body className="min-h-full flex flex-col">
        {/* Skip to main content link for accessibility */}
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:absolute focus:z-50 focus:p-4 focus:bg-white focus:text-blue-600 focus:border-2 focus:border-blue-600 focus:rounded-md focus:outline-none"
        >
          Skip to main content
        </a>
        <ThemeProvider>{children}</ThemeProvider>
      </body>
    </html>
  );
}