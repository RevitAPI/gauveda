/**
 * Write the legal pages in prisma/policies.ts to the database (overwrites their text).
 *   npx tsx prisma/update-policies.ts
 * Safe to re-run. Seeding only creates missing pages, so use this after changing the wording.
 */
import { PrismaClient } from "@prisma/client";
import { privacyPolicy, returnRefundPolicy, shippingPolicy, termsAndConditions } from "./policies";

const db = new PrismaClient();

async function main() {
  for (const page of [privacyPolicy, termsAndConditions, shippingPolicy]) {
    await db.page.upsert({
      where: { slug: page.slug },
      update: {
        title: page.title,
        content: page.content,
        seoDescription: page.seoDescription,
        isPublished: true,
      },
      create: { ...page, isPublished: true },
    });
    console.log(`✓ /policies/${page.slug} — ${page.title}`);
  }

  await db.storeSettings.upsert({
    where: { id: 1 },
    update: { returnPolicy: returnRefundPolicy.content },
    create: { id: 1, returnPolicy: returnRefundPolicy.content },
  });
  console.log(`✓ /policies/returns — ${returnRefundPolicy.title}`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => db.$disconnect());
