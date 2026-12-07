/**
 * Seed data for development and first launch. Safe to re-run: existing rows (matched by
 * slug / email) are left untouched, so admin edits are never overwritten.
 * Catalog and content live in ./seed-data.ts.
 */
import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";
import {
  banners,
  categories,
  pages,
  products,
  returnPolicy,
  testimonials,
  variantCreateData,
} from "./seed-data";

const db = new PrismaClient();

async function main() {
  console.log("🌱 Seeding Gauveda…");

  await db.storeSettings.upsert({
    where: { id: 1 },
    update: {},
    create: { id: 1, returnPolicy },
  });

  const adminEmail = (process.env.ADMIN_EMAIL ?? "admin@gauvedaenterprises.com").toLowerCase();
  const adminPassword = process.env.ADMIN_PASSWORD;
  if (!adminPassword) throw new Error("ADMIN_PASSWORD must be set to seed the admin user");
  await db.user.upsert({
    where: { email: adminEmail },
    update: {},
    create: {
      email: adminEmail,
      name: process.env.ADMIN_NAME ?? "Gauveda Admin",
      role: "ADMIN",
      passwordHash: await bcrypt.hash(adminPassword, 12),
    },
  });

  const categoryIds = new Map<string, string>();
  for (const c of categories) {
    const row = await db.category.upsert({ where: { slug: c.slug }, update: {}, create: c });
    categoryIds.set(c.slug, row.id);
  }

  for (const { category, variants, images, specs, ...p } of products) {
    const categoryId = categoryIds.get(category);
    if (!categoryId) throw new Error(`Unknown category ${category}`);
    if (await db.product.findUnique({ where: { slug: p.slug } })) continue;
    await db.product.create({
      data: {
        ...p,
        specs,
        category: { connect: { id: categoryId } },
        variants: { create: variantCreateData(variants) },
        images: { create: images.map((img, i) => ({ ...img, sortOrder: i })) },
      },
    });
  }

  if ((await db.banner.count()) === 0) await db.banner.createMany({ data: banners });
  if ((await db.testimonial.count()) === 0) await db.testimonial.createMany({ data: testimonials });
  for (const page of pages) {
    await db.page.upsert({ where: { slug: page.slug }, update: {}, create: page });
  }

  console.log(`✅ Seeded. Admin login: ${adminEmail}`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => db.$disconnect());
