import { AccountNav } from "@/components/store/account-nav";
import { requireUser } from "@/server/auth/session";

export default async function AccountLayout({ children }: { children: React.ReactNode }) {
  const user = await requireUser();

  return (
    <div className="container-page py-10 sm:py-14">
      <div className="mb-8">
        <p className="text-leaf-600 text-xs font-semibold tracking-[0.2em] uppercase">My account</p>
        <h1 className="mt-1 text-3xl font-semibold sm:text-4xl">
          Namaste{user.name ? `, ${user.name.split(" ")[0]}` : ""} 🙏
        </h1>
      </div>
      <div className="grid gap-8 lg:grid-cols-[240px_1fr]">
        <AccountNav />
        <div className="min-w-0">{children}</div>
      </div>
    </div>
  );
}
