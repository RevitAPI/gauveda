"use client";

import { useActionState } from "react";
import { CheckCircle2 } from "lucide-react";
import { ActionForm, Field, FormAlert, Input, SubmitButton, Textarea } from "@/components/ui/form";
import { initialActionState } from "@/lib/action-state";
import { submitEnquiryAction } from "@/server/actions/enquiry";

type Defaults = { name?: string | null; phone?: string | null; email?: string | null };

export function EnquiryForm({
  type,
  productId,
  variantId,
  defaultMessage,
  defaults,
  showQuantity = type !== "CONTACT",
  submitLabel = "Send enquiry",
}: {
  type: "PRODUCT" | "BULK" | "CONTACT";
  productId?: string;
  variantId?: string;
  defaultMessage?: string;
  defaults?: Defaults;
  showQuantity?: boolean;
  submitLabel?: string;
}) {
  const [state, action, pending] = useActionState(submitEnquiryAction, initialActionState);
  const errors = state.fieldErrors ?? {};

  if (state.ok) {
    return (
      <div className="border-leaf-100 bg-leaf-50 rounded-2xl border p-6 text-center" role="status">
        <CheckCircle2 className="text-leaf-600 mx-auto h-10 w-10" />
        <p className="text-earth-900 mt-3 font-semibold">Enquiry received</p>
        <p className="text-earth-600 mt-1 text-sm">{state.message}</p>
      </div>
    );
  }

  const phoneDefault = defaults?.phone?.startsWith("91")
    ? defaults.phone.slice(2)
    : defaults?.phone;

  return (
    <ActionForm action={action} pending={pending} className="space-y-4">
      <input type="hidden" name="type" value={type} />
      {productId && <input type="hidden" name="productId" value={productId} />}
      {variantId && <input type="hidden" name="variantId" value={variantId} />}
      {/* Honeypot */}
      <input
        type="text"
        name="website"
        tabIndex={-1}
        autoComplete="off"
        className="hidden"
        aria-hidden
      />

      <FormAlert state={state} />

      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Your name" name="name" errors={errors.name} required>
          <Input
            id="name"
            name="name"
            autoComplete="name"
            defaultValue={defaults?.name ?? ""}
            required
          />
        </Field>
        <Field label="Mobile number" name="phone" errors={errors.phone} required>
          <Input
            id="phone"
            name="phone"
            type="tel"
            inputMode="tel"
            autoComplete="tel"
            placeholder="10-digit mobile"
            defaultValue={phoneDefault ?? ""}
            required
          />
        </Field>
        <Field label="Email" name="email" errors={errors.email}>
          <Input
            id="email"
            name="email"
            type="email"
            autoComplete="email"
            defaultValue={defaults?.email ?? ""}
          />
        </Field>
        <Field label="City" name="city" errors={errors.city}>
          <Input id="city" name="city" autoComplete="address-level2" />
        </Field>
        {showQuantity && (
          <Field
            label="Quantity required"
            name="quantity"
            errors={errors.quantity}
            className="sm:col-span-2"
          >
            <Input id="quantity" name="quantity" placeholder="e.g. 5 jars of 500 g, 200 diyas" />
          </Field>
        )}
      </div>
      <Field label="Message" name="message" errors={errors.message} required>
        <Textarea id="message" name="message" rows={4} defaultValue={defaultMessage} required />
      </Field>
      <SubmitButton pendingText="Sending…" className="w-full sm:w-auto">
        {submitLabel}
      </SubmitButton>
    </ActionForm>
  );
}
