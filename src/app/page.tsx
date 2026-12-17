import Hero from "@/components/blocks/hero";
import ContactCarousel from "@/components/blocks/contact-carousel";
import FeatureCards from "@/components/blocks/feature-cards";
import CertificatesShowcase from "@/components/blocks/certificates-showcase";
import PerspectiveText from "@/components/vendor/perspective-text-scroll";
import ConfidentialFolderSection from "@/components/vendor/confidential-folder";
import BentoGallery from "@/components/blocks/bento-gallery";
import SubscriptionCard from "@/components/blocks/subscription-card";
import { AnimatedThemeToggler } from "@/components/common/animated-theme-toggler";

import SalesAwardShowcase from "@/components/blocks/sales-award-showcase";

export default function HomePage() {
  return (
    <main className="flex-1">
      <Hero />
      <ContactCarousel />
      <ConfidentialFolderSection />
      <FeatureCards />
      <CertificatesShowcase />
      <BentoGallery />
      <div className="mx-auto max-w-6xl px-5 py-16 md:px-8">
        <SubscriptionCard className="mx-auto max-w-md" />
      </div>
      <SalesAwardShowcase />
      <PerspectiveText />
      <div className="flex mt-5 justify-center items-center">
        <AnimatedThemeToggler />
      </div>
    </main>
  );
}