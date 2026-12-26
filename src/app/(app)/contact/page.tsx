import ContactForm from "@/components/blocks/pages/contact-form";
import { publicPageMetadata } from "@/lib/seo";

export const metadata = publicPageMetadata({
  title: "Contact us",
  description:
    "Contact Hope Apartments in Addis Ababa — call 0910 279 260, message on Telegram or WhatsApp, or visit City Square Mall, 11th floor office 1106. Ask about apartments and commercial spaces.",
  path: "/contact",
  keywords: [
    "contact Hope Apartments",
    "Hope Apartments phone",
    "City Square Mall office",
    "apartments Addis Ababa enquiry",
  ],
});

export default function ContactPage() {
  return <main>
    <ContactForm />
  </main>
}
