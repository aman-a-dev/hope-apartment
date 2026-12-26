import type { Metadata } from "next";

/** Admin pages carry title + description only (no extra SEO/OG tags). */
export const metadata: Metadata = {
  title: 'Users',
  description: 'Search Telegram users, view their relations and manage admin roles.',
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
