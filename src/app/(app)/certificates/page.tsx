import CertificatesBlock from "@/components/blocks/pages/certificate-block";
import { publicPageMetadata } from "@/lib/seo";

export const metadata = publicPageMetadata({
  title: "Certificates & awards",
  description:
    "Certificates and awards behind Hope Apartments — Amanuel Tesfaye's competency in real property valuation, sales supervision honours, and professional training in Addis Ababa.",
  path: "/certificates",
  keywords: [
    "Amanuel Tesfaye certificates",
    "real property valuation Ethiopia",
    "Hope Apartments awards",
  ],
});

export default function Page() {
  return (
    <main className="flex-1">
      <CertificatesBlock />
    </main>
  );
}
