import type { Metadata } from "next";
import "./globals.css";

import { Analytics } from "@vercel/analytics/next";
import { Schibsted_Grotesk } from "next/font/google";

import { SITE_URL } from "@/lib/site";
import { Footer } from "./components/Footer";

const schibsted = Schibsted_Grotesk({
  subsets: ["latin"],
  variable: "--font-schibsted",
});

const siteName = "Newsroom Jobs";
const description =
  "Open newsroom jobs from news organizations, gathered in one place.";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: siteName,
  description,
  openGraph: {
    title: siteName,
    description,
    url: "/",
    siteName,
    images: [
      {
        url: "/share.png",
        width: 1200,
        height: 630,
        alt: siteName,
      },
    ],
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: siteName,
    description,
    images: ["/share.png"],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html className={schibsted.variable} lang="en">
      <body className="flex min-h-svh flex-col bg-white font-sans text-(--ink) antialiased">
        <a
          className="sr-only z-10 bg-white px-4 py-3 font-semibold text-(--ink) underline focus:not-sr-only focus:absolute"
          href="#main"
        >
          Skip to content
        </a>
        {children}
        <Footer />
        <Analytics />
      </body>
    </html>
  );
}
