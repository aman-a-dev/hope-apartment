import type { Metadata } from "next";

/** Admin pages carry title + description only (no extra SEO/OG tags). */
export const metadata: Metadata = {
  title: 'Installments',
  description: 'Track monthly installment schedules and due payments.',
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
