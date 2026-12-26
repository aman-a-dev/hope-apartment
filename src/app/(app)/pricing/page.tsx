import { redirect } from "next/navigation";
import { publicPageMetadata } from "@/lib/seo";

/** Legacy alias — pricing now lives on /plans. */
export const metadata = publicPageMetadata({
  title: "Pricing",
  description:
    "See Hope Apartments pricing — residences from 10,000 birr/month over 5–30 years, plus commercial spaces on a 1-year plan. Full plans live on the payment plans page.",
  path: "/plans",
});

export default function PricingPage() {
  redirect("/plans");
}
