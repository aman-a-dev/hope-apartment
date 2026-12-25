import { PrismaClient } from "../src/generated/prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import { hopeApartmentsData } from "../src/lib/data";

/**
 * Seeds the Apartment + Plan catalogue from the static
 * `hopeApartmentsData` in src/lib/data.ts.
 * Run: npx prisma db seed (DATABASE_URL must be set). Idempotent.
 */
const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL! });
const prisma = new PrismaClient({ adapter });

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
