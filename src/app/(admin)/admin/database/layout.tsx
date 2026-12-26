import type { Metadata } from "next";

/** Admin pages carry title + description only (no extra SEO/OG tags). */
export const metadata: Metadata = {
  title: 'Database',
  description: 'Inspect and manage the Hope Apartments database.',
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
