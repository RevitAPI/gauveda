import { cn, formatPrice } from "@/lib/utils";

export type SummaryTotals = {
  subtotalPaise: number;
  discountPaise: number;
  shippingPaise: number;
  codFeePaise: number;
  taxPaise: number;
  totalPaise: number;
};

/** Price breakdown used by cart, checkout, order details and invoices. */
export function SummaryRows({
  totals,
  pricesIncludeTax,
  couponCode,
  shippingPending = false,
  className,
}: {
  totals: SummaryTotals;
  pricesIncludeTax: boolean;
  couponCode?: string | null;
  /** Cart page: delivery is final only at checkout */
  shippingPending?: boolean;
  className?: string;
}) {
  return (
    <dl className={cn("space-y-2.5 text-sm", className)}>
      <Row label="Subtotal" value={formatPrice(totals.subtotalPaise)} />
      {totals.discountPaise > 0 && (
        <Row
          label={couponCode ? `Coupon (${couponCode})` : "Discount"}
          value={`− ${formatPrice(totals.discountPaise)}`}
          tone="green"
        />
      )}
      {!pricesIncludeTax && totals.taxPaise > 0 && (
        <Row label="GST" value={formatPrice(totals.taxPaise)} />
      )}
      <Row
        label="Delivery"
        value={totals.shippingPaise === 0 ? "FREE" : formatPrice(totals.shippingPaise)}
        tone={totals.shippingPaise === 0 ? "green" : undefined}
        hint={shippingPending ? "Confirmed at checkout" : undefined}
      />
      {totals.codFeePaise > 0 && <Row label="COD fee" value={formatPrice(totals.codFeePaise)} />}
      <div className="border-earth-800/10 flex items-baseline justify-between border-t pt-3">
        <dt className="text-earth-900 font-semibold">Total</dt>
        <dd className="font-display text-earth-900 text-2xl font-semibold">
          {formatPrice(totals.totalPaise)}
        </dd>
      </div>
      {pricesIncludeTax && totals.taxPaise > 0 && (
        <p className="text-earth-500 text-right text-xs">
          Includes {formatPrice(totals.taxPaise)} GST
        </p>
      )}
    </dl>
  );
}

function Row({
  label,
  value,
  tone,
  hint,
}: {
  label: string;
  value: string;
  tone?: "green";
  hint?: string;
}) {
  return (
    <div className="flex items-baseline justify-between gap-4">
      <dt className="text-earth-600">
        {label}
        {hint && <span className="text-earth-400 block text-xs">{hint}</span>}
      </dt>
      <dd className={cn("font-medium", tone === "green" ? "text-leaf-600" : "text-earth-900")}>
        {value}
      </dd>
    </div>
  );
}
