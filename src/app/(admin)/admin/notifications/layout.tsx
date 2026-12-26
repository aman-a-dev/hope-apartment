import type { Metadata } from "next";

/** Admin pages carry title + description only (no extra SEO/OG tags). */
export const metadata: Metadata = {
  title: 'Notifications',
  description: 'Send Telegram announcements and review delivery history.',
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
