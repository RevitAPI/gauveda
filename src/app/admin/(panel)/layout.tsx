import type { Metadata } from "next";
import { AdminSidebar } from "@/components/admin/sidebar";
import { requireAdmin } from "@/server/auth/session";
import { db } from "@/server/db";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: { default: "Admin", template: "%s · Gauveda Admin" },
  robots: { index: false, follow: false },
};

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const admin = await requireAdmin();
  const [newEnquiries, newOrders] = await Promise.all([
    db.enquiry.count({ where: { status: "NEW" } }),
    db.order.count({ where: { status: "PLACED" } }),
  ]);

  return (
    <div className="bg-cream-50 min-h-dvh">
      <AdminSidebar
        adminName={admin.name ?? admin.email ?? "Admin"}
        newEnquiries={newEnquiries}
        newOrders={newOrders}
      />
      <main className="lg:pl-64">
        <div className="mx-auto max-w-6xl px-4 py-8 sm:px-8">{children}</div>
      </main>
    </div>
  );
}
