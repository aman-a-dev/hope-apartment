import { getCatalogue } from "@/actions/user";
import ApartmentListings from "@/components/blocks/pages/apartment-listings";
import { hopeApartmentsData } from "@/lib/data";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Apartments",
  description:
    "Explore Mini, Meta, Medium and Mega apartments at Hope Apartments, Addis Ababa — with flexible telebirr payment plans.",
};

export const dynamic = "force-dynamic";

function toLegacyShape(apartments: Awaited<ReturnType<typeof getCatalogue>>) {
  return apartments.map((apt) => ({
    id: apt.code,
    name: apt.name,
    sizeSqm: apt.sizeSqm ?? 0,
    description: apt.description ?? undefined,
    imageUrl: apt.imageUrl ?? undefined,
    plans: apt.plans.map((p) => ({
      id: p.id,
      label: p.label,
      termMonths: p.termMonths,
      monthlyPrice: p.monthlyPrice.toNumber(),
      totalPrice: p.totalPrice.toNumber(),
    })),
    paymentPlans: apt.plans.map((p) => ({
      totalPriceBirr: p.totalPrice.toNumber(),
      monthlyPaymentBirr: p.monthlyPrice.toNumber(),
      durationYears: Math.round(p.termMonths / 12),
    })),
  }));
}

export default async function Page() {
  let apartments: ReturnType<typeof toLegacyShape> = [];
  try {
    const dbApartments = await getCatalogue();
    apartments = toLegacyShape(dbApartments);
  } catch {
    apartments = [];
  }

  // Fallback: static catalogue if the database has not been seeded yet.
  const data =
    apartments.length > 0
      ? apartments
      : hopeApartmentsData.apartmentTypes.map((apt) => ({
          ...apt,
          plans: apt.paymentPlans.map((p, i) => ({
            id: `${apt.id}-${i}`,
            label: `${apt.name} · ${p.durationYears} Years`,
            termMonths: p.durationYears * 12,
            monthlyPrice: p.monthlyPaymentBirr,
            totalPrice: p.totalPriceBirr,
          })),
        }));

  return (
    <main className="flex-1">
      <ApartmentListings apartments={data} />
    </main>
  );
}
