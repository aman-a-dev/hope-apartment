import type { Metadata } from "next";

/** Admin pages carry title + description only (no extra SEO/OG tags). */
export const metadata: Metadata = {
  title: 'Admin dashboard',
  description: 'Overview of Hope Apartments — revenue, subscribers, apartments and recent payments.',
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
