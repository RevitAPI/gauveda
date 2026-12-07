import Link from "next/link";
import { DiyaDivider } from "@/components/icons";
import { buttonClasses } from "@/components/ui/button";

export default function NotFound() {
  return (
    <main className="bg-jute flex min-h-dvh items-center justify-center px-4 py-20 text-center">
      <div>
        <p className="font-display text-ghee-500 text-7xl font-semibold">404</p>
        <DiyaDivider className="mt-4" />
        <h1 className="mt-4 text-3xl font-semibold">This page could not be found</h1>
        <p className="text-earth-600 mt-2">It may have moved, or the link may be incorrect.</p>
        <div className="mt-8 flex justify-center gap-3">
          <Link href="/" className={buttonClasses()}>
            Go home
          </Link>
          <Link href="/shop" className={buttonClasses({ variant: "outline" })}>
            Browse products
          </Link>
        </div>
      </div>
    </main>
  );
}
