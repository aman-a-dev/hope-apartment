import type { Metadata } from "next";

/** Admin pages carry title + description only (no extra SEO/OG tags). */
export const metadata: Metadata = {
  title: 'Subscriptions',
  description: 'Review member subscriptions, installment progress and statuses.',
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
