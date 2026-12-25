import { redirect } from "next/navigation";

/** Legacy alias — pricing now lives on /plans. */
export default function PricingPage() {
  redirect("/plans");
}
