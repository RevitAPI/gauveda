import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { LoginForm } from "@/components/store/login-form";
import { LogoFull } from "@/components/store/logo";
import { safeRedirectPath } from "@/lib/safe-redirect";
import { otpLoginOptions } from "@/server/auth/otp";
import { getCurrentUser } from "@/server/auth/session";

export const metadata: Metadata = {
  title: "Login",
  robots: { index: false },
};

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string }>;
}) {
  const { next } = await searchParams;
  const nextPath = safeRedirectPath(next, "/account");
  if (await getCurrentUser()) redirect(nextPath);

  const { allowEmail, isTestMode, codeLength } = otpLoginOptions();

  return (
    <div className="bg-jute flex min-h-[70vh] items-center py-16">
      <div className="container-page">
        <div className="border-earth-800/10 mx-auto max-w-md rounded-[1.75rem] border bg-white p-8 shadow-sm sm:p-10">
          <LogoFull className="mx-auto mb-6 w-40" />
          <h1 className="text-center text-3xl font-semibold">Welcome to Gauveda</h1>
          <p className="text-earth-600 mt-2 text-center text-sm">
            Login or create an account with your{" "}
            {allowEmail ? "mobile number or email" : "mobile number"} — no password needed.
          </p>
          <div className="mt-8">
            <LoginForm
              next={nextPath}
              showDevHint={isTestMode}
              allowEmail={allowEmail}
              codeLength={codeLength}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
