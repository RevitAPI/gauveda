"use client";

import { useActionState, useState, useTransition } from "react";
import { AlertTriangle, Loader2, MapPin, Plus, Tag, X } from "lucide-react";
import { ActionForm, FormAlert, Input, SubmitButton, Textarea } from "@/components/ui/form";
import { SmartImage } from "@/components/ui/smart-image";
import { initialActionState } from "@/lib/action-state";
import { cn, formatPrice } from "@/lib/utils";
import { placeOrderAction, quoteCheckoutAction } from "@/server/actions/checkout";
import type { PaymentOption } from "@/server/payments";
import { AddressForm, AddressText, type AddressValues } from "./address-form";
import { SummaryRows, type SummaryTotals } from "./order-summary";

type Line = {
  variantId: string;
  name: string;
  variantName: string;
  imageUrl: string | null;
  quantity: number;
  lineTotalPaise: number;
};

export function CheckoutForm({
  addresses,
  userDefaults,
  lines,
  initialTotals,
  issues,
  pricesIncludeTax,
  paymentOptions,
}: {
  addresses: AddressValues[];
  userDefaults: { fullName: string | null; phone: string | null };
  lines: Line[];
  initialTotals: SummaryTotals;
  issues: string[];
  pricesIncludeTax: boolean;
  paymentOptions: PaymentOption[];
}) {
  const [addressId, setAddressId] = useState(addresses[0]?.id ?? "");
  const [addingAddress, setAddingAddress] = useState(addresses.length === 0);
  const [paymentMethod, setPaymentMethod] = useState<"COD" | "ONLINE">("COD");
  const [couponInput, setCouponInput] = useState("");
  const [appliedCoupon, setAppliedCoupon] = useState<string | null>(null);
  const [couponError, setCouponError] = useState<string | null>(null);
  const [totals, setTotals] = useState(initialTotals);
  const [cod, setCod] = useState(() => {
    const o = paymentOptions.find((p) => p.method === "COD");
    return { available: o?.available ?? false, reason: o?.reason ?? null };
  });
  const [quoting, startQuote] = useTransition();
  const [state, action, pending] = useActionState(placeOrderAction, initialActionState);

  function requote(code: string, method: "COD" | "ONLINE") {
    startQuote(async () => {
      const q = await quoteCheckoutAction(code, method);
      setTotals(q);
      setCod({ available: q.codAvailable, reason: q.codReason });
      if (code && q.coupon) {
        setAppliedCoupon(q.coupon.code);
        setCouponError(null);
      } else if (code) {
        setAppliedCoupon(null);
        setCouponError(q.couponError ?? "This coupon code is not valid.");
      } else {
        setAppliedCoupon(null);
        setCouponError(null);
      }
    });
  }

  const blocked = issues.length > 0 || !addressId || (paymentMethod === "COD" && !cod.available);

  return (
    <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_400px]">
      <div className="min-w-0 space-y-6">
        {/* 1. Address */}
        <section className="border-earth-800/10 rounded-2xl border bg-white p-6">
          <h2 className="flex items-center gap-2 font-sans text-lg font-semibold">
            <MapPin className="text-leaf-600 h-5 w-5" /> Delivery address
          </h2>
          {addresses.length > 0 && (
            <div
              className="mt-4 grid gap-3 sm:grid-cols-2"
              role="radiogroup"
              aria-label="Saved addresses"
            >
              {addresses.map((a) => (
                <label
                  key={a.id}
                  className={cn(
                    "flex cursor-pointer gap-3 rounded-xl border p-4 transition-colors",
                    addressId === a.id
                      ? "border-earth-800 bg-cream-50 ring-earth-800 ring-1"
                      : "border-earth-800/15 hover:border-earth-800/40",
                  )}
                >
                  <input
                    type="radio"
                    name="address-choice"
                    className="accent-earth-800 mt-1"
                    checked={addressId === a.id}
                    onChange={() => setAddressId(a.id)}
                  />
                  <span>
                    <AddressText a={a} />
                  </span>
                </label>
              ))}
            </div>
          )}
          {addingAddress ? (
            <div className="border-earth-800/10 mt-5 border-t pt-5">
              <h3 className="mb-4 font-sans text-sm font-semibold">New address</h3>
              <AddressForm
                defaults={userDefaults}
                submitLabel="Save and deliver here"
                onSaved={(id) => {
                  setAddressId(id);
                  setAddingAddress(false);
                }}
                onCancel={addresses.length > 0 ? () => setAddingAddress(false) : undefined}
              />
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setAddingAddress(true)}
              className="text-leaf-600 mt-4 inline-flex items-center gap-1.5 text-sm font-medium"
            >
              <Plus className="h-4 w-4" /> Add a new address
            </button>
          )}
        </section>

        {/* 2. Payment */}
        <section className="border-earth-800/10 rounded-2xl border bg-white p-6">
          <h2 className="font-sans text-lg font-semibold">Payment method</h2>
          <div className="mt-4 space-y-3">
            {paymentOptions.map((o) => {
              const available = o.method === "COD" ? cod.available : o.available;
              const reason = o.method === "COD" ? cod.reason : o.reason;
              return (
                <label
                  key={o.method}
                  className={cn(
                    "flex gap-3 rounded-xl border p-4",
                    available ? "cursor-pointer" : "cursor-not-allowed opacity-60",
                    paymentMethod === o.method && available
                      ? "border-earth-800 ring-earth-800 ring-1"
                      : "border-earth-800/15",
                  )}
                >
                  <input
                    type="radio"
                    name="payment-choice"
                    className="accent-earth-800 mt-1"
                    disabled={!available}
                    checked={paymentMethod === o.method && available}
                    onChange={() => {
                      setPaymentMethod(o.method);
                      requote(appliedCoupon ?? "", o.method);
                    }}
                  />
                  <span>
                    <span className="text-earth-900 block font-semibold">{o.label}</span>
                    <span className="text-earth-500 block text-sm">
                      {available ? o.description : reason}
                    </span>
                  </span>
                </label>
              );
            })}
          </div>
        </section>
      </div>

      {/* Summary */}
      <aside className="lg:sticky lg:top-28 lg:self-start">
        <div className="border-earth-800/10 rounded-2xl border bg-white p-6">
          <h2 className="font-sans text-lg font-semibold">Order summary</h2>
          <ul className="divide-earth-800/5 mt-4 divide-y">
            {lines.map((l) => (
              <li key={l.variantId} className="flex items-center gap-3 py-3">
                <span className="bg-cream-100 relative h-14 w-14 shrink-0 overflow-hidden rounded-lg">
                  {l.imageUrl && (
                    <SmartImage
                      src={l.imageUrl}
                      alt=""
                      fill
                      sizes="56px"
                      className="object-cover"
                    />
                  )}
                  <span className="bg-earth-800 text-cream-50 absolute -top-0 -right-0 rounded-bl-lg px-1.5 text-[11px] font-bold">
                    ×{l.quantity}
                  </span>
                </span>
                <span className="min-w-0 flex-1">
                  <span className="text-earth-900 block truncate text-sm font-medium">
                    {l.name}
                  </span>
                  <span className="text-earth-500 block text-xs">{l.variantName}</span>
                </span>
                <span className="text-earth-900 text-sm font-medium">
                  {formatPrice(l.lineTotalPaise)}
                </span>
              </li>
            ))}
          </ul>

          {/* Coupon */}
          <div className="border-earth-800/10 my-4 border-y py-4">
            {appliedCoupon ? (
              <div className="bg-leaf-50 text-leaf-700 flex items-center justify-between rounded-xl px-3 py-2 text-sm">
                <span className="flex items-center gap-2 font-medium">
                  <Tag className="h-4 w-4" /> {appliedCoupon} applied
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setCouponInput("");
                    requote("", paymentMethod);
                  }}
                  aria-label="Remove coupon"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            ) : (
              <div className="flex gap-2">
                <Input
                  value={couponInput}
                  onChange={(e) => setCouponInput(e.target.value.toUpperCase())}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      if (couponInput.trim()) requote(couponInput.trim(), paymentMethod);
                    }
                  }}
                  placeholder="Coupon code"
                  aria-label="Coupon code"
                  className="h-10 uppercase"
                />
                <button
                  type="button"
                  disabled={!couponInput.trim() || quoting}
                  onClick={() => requote(couponInput.trim(), paymentMethod)}
                  className="border-earth-800/20 text-earth-800 hover:bg-earth-800/5 h-10 shrink-0 rounded-xl border px-4 text-sm font-semibold disabled:opacity-50"
                >
                  {quoting ? <Loader2 className="h-4 w-4 animate-spin" /> : "Apply"}
                </button>
              </div>
            )}
            {couponError && <p className="text-kumkum-600 mt-2 text-xs">{couponError}</p>}
          </div>

          <div className={cn("transition-opacity", quoting && "opacity-50")}>
            <SummaryRows
              totals={totals}
              pricesIncludeTax={pricesIncludeTax}
              couponCode={appliedCoupon}
            />
          </div>

          <ActionForm action={action} pending={pending} className="mt-6 space-y-4">
            <input type="hidden" name="addressId" value={addressId} />
            <input type="hidden" name="paymentMethod" value={paymentMethod} />
            <input type="hidden" name="couponCode" value={appliedCoupon ?? ""} />
            <Textarea
              name="customerNote"
              rows={2}
              maxLength={500}
              placeholder="Delivery instructions (optional)"
              aria-label="Delivery instructions"
            />
            {issues.map((i) => (
              <p key={i} className="text-kumkum-600 flex gap-2 text-sm">
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" /> {i}
              </p>
            ))}
            {!addressId && !issues.length && (
              <p className="text-earth-500 text-sm">Add a delivery address to continue.</p>
            )}
            <FormAlert state={{ error: state.error ?? state.fieldErrors?.addressId?.[0] }} />
            {blocked ? (
              <button
                type="button"
                disabled
                className="bg-earth-800 text-cream-50 h-12 w-full rounded-full text-sm font-semibold opacity-50"
              >
                Place order · {formatPrice(totals.totalPaise)}
              </button>
            ) : (
              <SubmitButton size="lg" className="w-full" pendingText="Placing your order…">
                Place order · {formatPrice(totals.totalPaise)}
              </SubmitButton>
            )}
            <p className="text-earth-500 text-center text-xs">
              By placing your order you agree to our Terms and Return policy.
            </p>
          </ActionForm>
        </div>
      </aside>
    </div>
  );
}
