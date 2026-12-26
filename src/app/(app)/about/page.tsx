import About from "@/components/blocks/pages/about";
import { publicPageMetadata } from "@/lib/seo";

export const metadata = publicPageMetadata({
  title: "About us",
  description:
    "Meet Hope Apartments — affordable Mini, Meta, Medium and Mega homes plus commercial spaces in Addis Ababa, built on trust with flexible telebirr payment plans from 10,000 birr a month.",
  path: "/about",
  keywords: [
    "about Hope Apartments",
    "Amanuel Tesfaye real estate",
    "City Square Mall Addis Ababa",
    "apartments Ethiopia developer",
  ],
});

export default function Page() {
  return (
    <main className="flex-1">
      <About />
    </main>
  );
}
