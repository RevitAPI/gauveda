import type { Metadata } from "next";
import { AddressBook } from "@/components/store/address-book";
import { requireUser } from "@/server/auth/session";
import { db } from "@/server/db";

export const metadata: Metadata = { title: "Addresses", robots: { index: false } };

export default async function AddressesPage() {
  const user = await requireUser("/account/addresses");
  const addresses = await db.address.findMany({
    where: { userId: user.id },
    orderBy: [{ isDefault: "desc" }, { updatedAt: "desc" }],
  });

  return (
    <section>
      <h2 className="mb-6 text-2xl font-semibold">Saved addresses</h2>
      <AddressBook addresses={addresses} defaults={{ fullName: user.name, phone: user.phone }} />
    </section>
  );
}
