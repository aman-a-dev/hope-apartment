import type { Metadata } from "next";

/** Admin pages carry title + description only (no extra SEO/OG tags). */
export const metadata: Metadata = {
  title: 'Payment plans',
  description: 'Manage Mini, Meta, Medium, Mega and commercial payment plans.',
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
