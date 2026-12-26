import { getCatalogue } from "@/actions/user";
import ApartmentListings from "@/components/blocks/pages/apartment-listings";
import { getApartmentTypeById, hopeApartmentsData } from "@/lib/data";
import { publicPageMetadata } from "@/lib/seo";

export const metadata = publicPageMetadata({
  title: "Apartments",
  description:
    "Explore Mini, Meta, Medium and Mega apartments plus commercial shop spaces at Hope Apartments, Addis Ababa — with flexible telebirr payment plans.",
  path: "/apartments",
  keywords: [
    "apartments in Addis Ababa",
    "Mini Meta Medium Mega apartments",
    "commercial shop spaces Addis Ababa",
    "Hope Apartments catalogue",
  ],
});

export const dynamic = "force-dynamic";

/**
 * DB rows (Apartment/Plan) carry price + name/size only — no kind, photos,
 * features or cover. Enrich each row from the merged static catalogue in
 * src/lib/data.ts by code/id so commercial (code "commercial", once
 * seeded) renders with its badge, photos and per-m² price exactly like
 * the residences. DB name/description/imageUrl still win when present.
 */
function toLegacyShape(apartments: Awaited<ReturnType<typeof getCatalogue>>) {
  return apartments.map((apt) => {
    const meta = getApartmentTypeById(apt.code);
    return {
      id: apt.code,
      name: apt.name,
      sizeSqm: apt.sizeSqm ?? meta?.sizeSqm ?? 0,
      kind: meta?.kind ?? (apt.code === "commercial" ? ("commercial" as const) : ("residence" as const)),
      tagline: meta?.tagline,
      pricePerSqm: meta?.pricePerSqm,
      features: meta?.features,
      photos: meta?.photos,
      coverImage: meta?.coverImage,
      description: apt.description ?? meta?.description,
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
    };
  });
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
  // This now includes the commercial entry (merged in src/lib/data.ts),
  // so commercial shows even before `prisma db seed` is re-run.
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
