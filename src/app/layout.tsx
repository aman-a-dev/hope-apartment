import type { Metadata } from "next";
import "./globals.css";
import { Toaster } from "@/components/ui/toast"
import { ThemeProvider } from "@/components/common/context";
import Navbar from "@/components/common/navbar"
import Footer from "@/components/common/footer"


export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`h-full antialiased`}
      suppressHydrationWarning
    >
      <body className="min-h-full flex flex-col bg-background">
        <ThemeProvider>
          <Navbar />
          {children}
          <Footer />
          <Toaster />
        </ThemeProvider>
      </body>
    </html>
  );
}


const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL ?? "https://hopeapartments.et";

const SITE_NAME = "Hope Apartments";
const DEFAULT_DESCRIPTION =
  "Live today, look forward. Hope Apartments builds affordable homes in Addis Ababa with flexible payment plans starting from 10,000 birr a month.";

export const metadata: Metadata = {
  metadataBase: new URL("https://hope-apartment.vercel.app/"),

  title: {
    default: "Hope Apartments",
    template: "%s | Hope Apartments",
  },
  description: "Hope Apartment",

  applicationName: SITE_NAME,
  authors: [{ name: "Amanuel Tesfaye", url: SITE_URL }],
  creator: "Hope Apartments",
  publisher: "Hope Apartments",
  generator: "Next.js",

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
    icon: [
      { url: "/favicon.ico", sizes: "any" },
    ],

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
