import type { Metadata } from "next";
import "./globals.css";
import { Toaster } from "@/components/ui/toast";
import { ThemeProvider } from "@/components/common/context";
import { OG_IMAGE, SITE_DESCRIPTION, SITE_NAME, SITE_URL } from "@/lib/seo";

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="h-full antialiased" suppressHydrationWarning>
      <body className="min-h-full flex flex-col bg-background">
        <ThemeProvider>
          {children}
          <Toaster />
        </ThemeProvider>
      </body>
    </html>
  );
}

export const metadata: Metadata = {
  // Single source of truth (NEXT_PUBLIC_SITE_URL) so metadataBase,
  // canonical, og:url and og:image all resolve to the same origin.
  metadataBase: new URL(SITE_URL),
  title: {
    default: "Hope Apartments",
    template: "%s | Hope Apartments",
  },
  description: SITE_DESCRIPTION,
  applicationName: SITE_NAME,
  authors: [{ name: "Amanuel Tesfaye", url: SITE_URL }],
  creator: "Hope Apartments",
  publisher: "Hope Apartments",
  generator: "Next.js",
  referrer: "origin-when-cross-origin",
  keywords: [
    "Hope Apartments",
    "apartments in Addis Ababa",
    "real estate Ethiopia",
    "affordable housing Addis",
    "buy apartment Ethiopia",
    "telebirr payment plan",
    "Amanuel Tesfaye",
    "City Square Mall",
    "property valuation Addis Ababa",
  ],
  openGraph: {
    type: "website",
    siteName: SITE_NAME,
    title: "Hope Apartments — Live today, look forward.",
    description: SITE_DESCRIPTION,
    url: SITE_URL,
    locale: "en_ET",
    countryName: "ET",
    images: [OG_IMAGE],
  },
  twitter: {
    card: "summary_large_image",
    title: "Hope Apartments — Live today, look forward.",
    description: SITE_DESCRIPTION,
    images: [OG_IMAGE],
  },
  verification: {
    ...(process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION
      ? { google: process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION }
      : {}),
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },
  icons: {
    icon: [{ url: "/favicon.ico", sizes: "any" }],
    shortcut: "/favicon.ico",
  },
  alternates: {
    canonical: SITE_URL,
    languages: {
      "en-ET": SITE_URL,
    },
  },
  category: "real estate",
  formatDetection: {
    email: false,
    address: false,
    telephone: false,
  },
};
