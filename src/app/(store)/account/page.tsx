import type { Metadata } from "next";
import { ProfileForm } from "@/components/store/profile-form";
import { requireUser } from "@/server/auth/session";

export const metadata: Metadata = { title: "My Account", robots: { index: false } };

export default async function AccountPage({
  searchParams,
}: {
  searchParams: Promise<{ welcome?: string }>;
}) {
  const [user, { welcome }] = await Promise.all([requireUser(), searchParams]);

  return (
    <section className="border-earth-800/10 rounded-[var(--radius-card)] border bg-white p-6 sm:p-8">
      <h2 className="text-2xl font-semibold">Profile</h2>
      {welcome && !user.name && (
        <p className="bg-leaf-50 text-leaf-700 mt-4 rounded-xl px-4 py-3 text-sm">
          Welcome to the Gauveda family! Please tell us your name to complete your profile.
        </p>
      )}
      <div className="mt-6 max-w-xl">
        <ProfileForm
          user={{
            name: user.name ?? "",
            email: user.email ?? "",
            phone: user.phone ? user.phone.replace(/^91/, "") : "",
          }}
        />
      </div>
    </section>
  );
}
