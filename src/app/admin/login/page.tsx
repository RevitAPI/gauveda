import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AdminLoginForm } from "@/components/admin/login-form";
import { LogoFull } from "@/components/store/logo";
import { getCurrentAdmin } from "@/server/auth/session";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Admin Login", robots: { index: false } };

export default async function AdminLoginPage() {
  if (await getCurrentAdmin()) redirect("/admin");

  return (
    <main className="bg-earth-900 flex min-h-dvh items-center justify-center px-4">
      <div className="bg-cream-50 w-full max-w-sm rounded-3xl p-8 shadow-2xl">
        <LogoFull className="mx-auto w-36" />
        <h1 className="mt-4 text-center font-sans text-lg font-semibold">Admin sign in</h1>
        <div className="mt-6">
          <AdminLoginForm />
        </div>
      </div>
    </main>
  );
}
