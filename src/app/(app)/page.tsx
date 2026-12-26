import Hero from "@/components/blocks/home/hero";
import ContactCarousel from "@/components/blocks/home/contact-carousel";
import ConfidentialFolderSection from "@/components/vendor/confidential-folder";
import FeatureCards from "@/components/blocks/home/feature-cards";
import CertificatesShowcase from "@/components/blocks/home/certificates-showcase";
import BentoGallery from "@/components/blocks/home/bento-gallery";
// import SubscriptionCard from "@/components/blocks/subscription-card";
import SalesAwardShowcase from "@/components/blocks/home/sales-award-showcase";
import { AnimatedThemeToggler } from "@/components/common/animated-theme-toggler";
import { publicPageMetadata, SITE_DESCRIPTION } from "@/lib/seo";

export const metadata = publicPageMetadata({
  title: "Hope Apartments",
  description: SITE_DESCRIPTION,
  path: "/",
  keywords: [
    "Hope Apartments",
    "apartments in Addis Ababa",
    "affordable housing Ethiopia",
    "buy apartment telebirr",
    "real estate Addis Ababa",
  ],
});

export default function HomePage() {
  return (
    <main className="flex-1">
      <Hero />
      <ContactCarousel />
      <ConfidentialFolderSection />
      <FeatureCards />
      <CertificatesShowcase />
      <BentoGallery />
      {/*<div className="mx-auto max-w-6xl px-5 py-16 md:px-8">
        <SubscriptionCard className="mx-auto max-w-md" />
      </div>*/}
      <SalesAwardShowcase />
      <div className="flex mt-5 justify-center items-center">
        <AnimatedThemeToggler />
      </div>
    </main>
  );
}
