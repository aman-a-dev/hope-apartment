import type { Metadata } from "next";
import "./globals.css";
import { Toaster } from "@/components/ui/toast"
import { ThemeProvider } from "@/components/common/context";
import Navbar from "@/components/common/navbar"
import Footer from "@/components/common/footer"

export const metadata: Metadata = {
  title: "Hope Apartments",
  description: "Hope Apartment",
};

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
