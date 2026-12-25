
export interface PaymentPlan {
  totalPriceBirr: number;
  monthlyPaymentBirr: number;
  durationYears: number;
}

export interface ApartmentType {
  id: string;
  name: string;
  sizeSqm: number;
  paymentPlans: PaymentPlan[];
}

export interface HopeApartmentsData {
  apartmentTypes: ApartmentType[];
}

export const hopeApartmentsData: HopeApartmentsData = {
  apartmentTypes: [
    {
      id: "mini",
      name: "Mini Apartments",
      sizeSqm: 30,
      paymentPlans: [
        { totalPriceBirr: 3_600_000, monthlyPaymentBirr: 10_000, durationYears: 30 },
        { totalPriceBirr: 3_060_000, monthlyPaymentBirr: 17_000, durationYears: 15 },
        { totalPriceBirr: 3_000_000, monthlyPaymentBirr: 25_000, durationYears: 10 },
        { totalPriceBirr: 2_700_000, monthlyPaymentBirr: 45_000, durationYears: 5 },
      ],
    },
    {
      id: "meta",
      name: "Meta Apartments",
      sizeSqm: 60,
      paymentPlans: [
        { totalPriceBirr: 5_400_000, monthlyPaymentBirr: 15_000, durationYears: 30 },
        { totalPriceBirr: 4_500_000, monthlyPaymentBirr: 25_000, durationYears: 15 },
        { totalPriceBirr: 4_440_000, monthlyPaymentBirr: 37_000, durationYears: 10 },
        { totalPriceBirr: 4_200_000, monthlyPaymentBirr: 70_000, durationYears: 5 },
      ],
    },
    {
      id: "medium",
      name: "Medium Apartments",
      sizeSqm: 90,
      paymentPlans: [
        { totalPriceBirr: 7_200_000, monthlyPaymentBirr: 20_000, durationYears: 30 },
        { totalPriceBirr: 6_660_000, monthlyPaymentBirr: 37_000, durationYears: 15 },
        { totalPriceBirr: 6_600_000, monthlyPaymentBirr: 55_000, durationYears: 10 },
        { totalPriceBirr: 5_940_000, monthlyPaymentBirr: 99_000, durationYears: 5 },
      ],
    },
    {
      id: "mega",
      name: "Mega Apartments",
      sizeSqm: 120,
      paymentPlans: [
        { totalPriceBirr: 9_000_000, monthlyPaymentBirr: 25_000, durationYears: 30 },
        { totalPriceBirr: 8_100_000, monthlyPaymentBirr: 45_000, durationYears: 15 },
        { totalPriceBirr: 8_040_000, monthlyPaymentBirr: 67_000, durationYears: 10 },
        { totalPriceBirr: 7_980_000, monthlyPaymentBirr: 133_000, durationYears: 5 },
      ],
    },
  ],
};



import prisma from "@/lib/prisma";
/**
 * Seeds the Apartment + Plan catalogue from the static
 * `hopeApartmentsData` in src/lib/data.ts.
 * Run: npx prisma db seed (DATABASE_URL must be set). Idempotent.
 */

async function main() {
  for (const [index, apt] of hopeApartmentsData.apartmentTypes.entries()) {
    const apartment = await prisma.apartment.upsert({
      where: { code: apt.id },
      update: { name: apt.name, sizeSqm: apt.sizeSqm, isActive: true },
      create: {
        code: apt.id,
        name: apt.name,
        sizeSqm: apt.sizeSqm,
        description: `${apt.name} — ${apt.sizeSqm} m² at Hope Apartments, Addis Ababa.`,
        sortOrder: index,
      },
    });
    for (const plan of apt.paymentPlans) {
      const termMonths = plan.durationYears * 12;
      const label = `${apt.name.replace(" Apartments", "")} · ${plan.durationYears} Years`;
      await prisma.plan.upsert({
        where: { apartmentId_termMonths: { apartmentId: apartment.id, termMonths } },
        update: { label, monthlyPrice: plan.monthlyPaymentBirr, totalPrice: plan.totalPriceBirr, isActive: true },
        create: { apartmentId: apartment.id, label, termMonths, monthlyPrice: plan.monthlyPaymentBirr, totalPrice: plan.totalPriceBirr },
      });
    }
    console.log(`Seeded ${apt.id} (${apt.name}) with ${apt.paymentPlans.length} plans`);
  }
}

main()
  .then(() => prisma.$disconnect())
  .catch(async (error) => {
    console.error(error);
    await prisma.$disconnect();
    process.exit(1);
  });
