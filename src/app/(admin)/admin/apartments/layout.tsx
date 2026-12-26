import type { Metadata } from "next";

/** Admin pages carry title + description only (no extra SEO/OG tags). */
export const metadata: Metadata = {
  title: 'Apartments',
  description: 'Manage apartment and commercial space listings, prices and availability.',
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
