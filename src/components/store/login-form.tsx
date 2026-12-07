"use client";

import { useActionState, useEffect, useState } from "react";
import { ArrowLeft, Info } from "lucide-react";
import { Field, FormAlert, Input, SubmitButton } from "@/components/ui/form";
import { initialActionState } from "@/lib/action-state";
import { requestOtpAction, verifyOtpAction } from "@/server/actions/auth";

const RESEND_SECONDS = 30;

export function LoginForm({
  next,
  showDevHint,
  allowEmail,
  codeLength,
}: {
  next: string;
  showDevHint: boolean;
  /** False when OTPs go by SMS only */
  allowEmail: boolean;
  /** Digits in the OTP (4 by SMS, 6 in test mode) */
  codeLength: number;
}) {
  const [identifier, setIdentifier] = useState("");
  const [step, setStep] = useState<"identify" | "verify">("identify");
  const [cooldown, setCooldown] = useState(0);

  const [requestState, requestAction] = useActionState(requestOtpAction, initialActionState);
  const [verifyState, verifyAction] = useActionState(verifyOtpAction, initialActionState);

  // Move to OTP step once the server confirms the OTP was issued
  useEffect(() => {
    if (requestState.ok) {
      setStep("verify");
      setCooldown(RESEND_SECONDS);
    }
  }, [requestState]);

  useEffect(() => {
    if (cooldown <= 0) return;
    const t = setTimeout(() => setCooldown((c) => c - 1), 1000);
    return () => clearTimeout(t);
  }, [cooldown]);

  if (step === "identify") {
    return (
      <form action={requestAction} className="space-y-5" noValidate>
        <FormAlert state={{ error: requestState.error }} />
        <Field
          label={allowEmail ? "Mobile number or email" : "Mobile number"}
          name="identifier"
          errors={requestState.fieldErrors?.identifier}
        >
          <Input
            id="identifier"
            name="identifier"
            value={identifier}
            onChange={(e) => setIdentifier(e.target.value)}
            placeholder={allowEmail ? "98765 43210 or you@example.com" : "98765 43210"}
            type={allowEmail ? "text" : "tel"}
            inputMode={allowEmail ? "text" : "numeric"}
            autoComplete={allowEmail ? "username" : "tel-national"}
            autoFocus
            required
          />
        </Field>
        <SubmitButton className="w-full" size="lg" pendingText="Sending OTP…">
          Continue
        </SubmitButton>
        <p className="text-earth-500 text-center text-xs">
          By continuing you agree to our Terms &amp; Privacy Policy.
        </p>
      </form>
    );
  }

  return (
    <div className="space-y-5">
      <button
        type="button"
        onClick={() => setStep("identify")}
        className="text-earth-600 hover:text-earth-900 inline-flex items-center gap-1.5 text-sm"
      >
        <ArrowLeft className="h-4 w-4" /> Change
      </button>
      <p className="text-earth-700 text-sm">
        {requestState.message} Enter the {codeLength}-digit code sent to{" "}
        <span className="text-earth-900 font-semibold">{identifier}</span>.
      </p>

      {showDevHint && (
        <p className="bg-ghee-300/30 text-earth-800 flex gap-2 rounded-xl px-3 py-2 text-xs">
          <Info className="mt-0.5 h-3.5 w-3.5 shrink-0" />
          Test mode: no SMS is sent. Use the static OTP configured for this environment.
        </p>
      )}

      <form action={verifyAction} className="space-y-5" noValidate>
        <input type="hidden" name="identifier" value={identifier} />
        <input type="hidden" name="next" value={next} />
        <FormAlert state={{ error: verifyState.error }} />
        <Field label="OTP" name="otp" errors={verifyState.fieldErrors?.otp}>
          <Input
            id="otp"
            name="otp"
            inputMode="numeric"
            autoComplete="one-time-code"
            maxLength={codeLength}
            pattern={`[0-9]{${codeLength}}`}
            placeholder={"•".repeat(codeLength)}
            className="text-center text-2xl tracking-[0.5em]"
            autoFocus
            required
          />
        </Field>
        <SubmitButton className="w-full" size="lg" pendingText="Verifying…">
          Verify &amp; continue
        </SubmitButton>
      </form>

      <form action={requestAction} className="text-center">
        <input type="hidden" name="identifier" value={identifier} />
        {cooldown > 0 ? (
          <p className="text-earth-500 text-sm">Resend OTP in {cooldown}s</p>
        ) : (
          <button type="submit" className="text-leaf-600 text-sm font-medium hover:underline">
            Resend OTP
          </button>
        )}
      </form>
    </div>
  );
}
