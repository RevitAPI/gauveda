"use client";

import { useActionState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import {
  ActionForm,
  Checkbox,
  Field,
  FormAlert,
  Input,
  Select,
  SubmitButton,
} from "@/components/ui/form";
import { initialActionState } from "@/lib/action-state";
import { INDIAN_STATES } from "@/lib/india";
import { saveAddressAction } from "@/server/actions/addresses";

export type AddressValues = {
  id: string;
  fullName: string;
  phone: string;
  line1: string;
  line2: string | null;
  landmark: string | null;
  city: string;
  state: string;
  pincode: string;
  isDefault: boolean;
};

export function AddressForm({
  address,
  defaults,
  onSaved,
  onCancel,
  submitLabel = "Save address",
}: {
  address?: AddressValues;
  /** Prefill for a new address (e.g. the customer's name and phone) */
  defaults?: { fullName?: string | null; phone?: string | null };
  onSaved?: (addressId: string) => void;
  onCancel?: () => void;
  submitLabel?: string;
}) {
  const [state, action, pending] = useActionState(
    saveAddressAction.bind(null, address?.id ?? null),
    initialActionState,
  );
  const e = state.fieldErrors ?? {};
  const router = useRouter();
  const handled = useRef<typeof state | null>(null);

  useEffect(() => {
    if (state.ok && state.data?.addressId && handled.current !== state) {
      handled.current = state;
      onSaved?.(state.data.addressId);
      router.refresh();
    }
  }, [state, onSaved, router]);

  const phone = (address?.phone ?? defaults?.phone ?? "").replace(/^91(?=\d{10}$)/, "");

  return (
    <ActionForm action={action} pending={pending} className="space-y-4">
      <FormAlert state={{ error: state.error }} />
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Full name" name="fullName" errors={e.fullName} required>
          <Input
            id="fullName"
            name="fullName"
            autoComplete="name"
            defaultValue={address?.fullName ?? defaults?.fullName ?? ""}
          />
        </Field>
        <Field label="Mobile number" name="phone" errors={e.phone} required>
          <Input
            id="phone"
            name="phone"
            type="tel"
            inputMode="tel"
            autoComplete="tel"
            defaultValue={phone}
          />
        </Field>
        <Field
          label="House / flat no., building, street"
          name="line1"
          errors={e.line1}
          required
          className="sm:col-span-2"
        >
          <Input
            id="line1"
            name="line1"
            autoComplete="address-line1"
            defaultValue={address?.line1}
          />
        </Field>
        <Field
          label="Area, colony, village"
          name="line2"
          errors={e.line2}
          className="sm:col-span-2"
        >
          <Input
            id="line2"
            name="line2"
            autoComplete="address-line2"
            defaultValue={address?.line2 ?? ""}
          />
        </Field>
        <Field label="Landmark" name="landmark" errors={e.landmark}>
          <Input id="landmark" name="landmark" defaultValue={address?.landmark ?? ""} />
        </Field>
        <Field label="PIN code" name="pincode" errors={e.pincode} required>
          <Input
            id="pincode"
            name="pincode"
            inputMode="numeric"
            maxLength={6}
            autoComplete="postal-code"
            defaultValue={address?.pincode}
          />
        </Field>
        <Field label="City / town" name="city" errors={e.city} required>
          <Input id="city" name="city" autoComplete="address-level2" defaultValue={address?.city} />
        </Field>
        <Field label="State" name="state" errors={e.state} required>
          <Select
            id="state"
            name="state"
            defaultValue={address?.state ?? ""}
            autoComplete="address-level1"
          >
            <option value="" disabled>
              Select state
            </option>
            {INDIAN_STATES.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </Select>
        </Field>
      </div>
      <Checkbox
        name="isDefault"
        label="Make this my default address"
        defaultChecked={address?.isDefault}
      />
      <div className="flex gap-3">
        <SubmitButton pendingText="Saving…">{submitLabel}</SubmitButton>
        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            className="text-earth-600 px-3 text-sm font-medium"
          >
            Cancel
          </button>
        )}
      </div>
    </ActionForm>
  );
}

export function AddressText({ a }: { a: Omit<AddressValues, "id" | "isDefault"> }) {
  return (
    <>
      <span className="text-earth-900 block font-semibold">{a.fullName}</span>
      <span className="text-earth-600 block text-sm">
        {a.line1}
        {a.line2 && `, ${a.line2}`}
        {a.landmark && ` (near ${a.landmark})`}
        <br />
        {a.city}, {a.state} – {a.pincode}
        <br />
        Phone: +91 {a.phone.replace(/^91/, "")}
      </span>
    </>
  );
}
