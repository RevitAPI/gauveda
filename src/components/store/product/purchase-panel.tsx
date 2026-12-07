"use client";

import { useState } from "react";
import { Check, MessageSquareText, PackageCheck, RotateCcw, Truck, Wallet } from "lucide-react";
import { WhatsAppIcon } from "@/components/icons";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { cn, whatsappLink } from "@/lib/utils";
import { EnquiryForm } from "../enquiry-form";
import { Price } from "../price";
import { WishlistButton } from "../wishlist-button";
import { BuyBox } from "./buy-box";

type Variant = {
  id: string;
  name: string;
  pricePaise: number;
  mrpPaise: number | null;
  stock: number;
  isDefault: boolean;
};

export type PurchasePanelProps = {
  product: { id: string; name: string; slug: string };
  variants: Variant[];
  hidePrice: boolean;
  taxNote: string;
  wishlisted: boolean;
  whatsapp: string;
  deliveryLine: string;
  deliveryEstimate: string;
  codLine: string | null;
  returnLine: string | null;
  user: { name: string | null; phone: string | null; email: string | null } | null;
  orderingEnabled: boolean;
};

export function PurchasePanel({
  product,
  variants,
  hidePrice,
  taxNote,
  wishlisted,
  whatsapp,
  deliveryLine,
  deliveryEstimate,
  codLine,
  returnLine,
  user,
  orderingEnabled,
}: PurchasePanelProps) {
  const initial = variants.find((v) => v.isDefault) ?? variants[0];
  const [variantId, setVariantId] = useState(initial?.id);
  const [showForm, setShowForm] = useState(false);
  const variant = variants.find((v) => v.id === variantId) ?? initial;

  const inStock = (variant?.stock ?? 0) > 0;
  const waText = `Namaste Gauveda! I'm interested in ${product.name}${
    variant ? ` (${variant.name})` : ""
  }. Please share details.`;

  return (
    <div className="space-y-6">
      <div>
        <Price
          size="lg"
          pricePaise={variant?.pricePaise ?? null}
          mrpPaise={variant?.mrpPaise}
          hidden={hidePrice}
          loginHref={`/login?next=${encodeURIComponent(`/products/${product.slug}`)}`}
        />
        {!hidePrice && <p className="text-earth-500 mt-1 text-xs">{taxNote}</p>}
      </div>

      {variants.length > 1 && (
        <fieldset>
          <legend className="text-earth-800 mb-2.5 text-sm font-semibold">
            Size: <span className="font-normal">{variant?.name}</span>
          </legend>
          <div className="flex flex-wrap gap-2.5">
            {variants.map((v) => (
              <button
                key={v.id}
                type="button"
                onClick={() => setVariantId(v.id)}
                aria-pressed={v.id === variant?.id}
                className={cn(
                  "relative min-w-20 rounded-xl border px-4 py-2.5 text-sm font-medium transition-colors",
                  v.id === variant?.id
                    ? "border-earth-800 bg-earth-800 text-cream-50"
                    : "border-earth-800/15 text-earth-800 hover:border-earth-800/40 bg-white",
                  v.stock <= 0 && "opacity-60",
                )}
              >
                {v.name}
                {v.stock <= 0 && (
                  <span className="block text-[10px] font-normal">Out of stock</span>
                )}
              </button>
            ))}
          </div>
        </fieldset>
      )}

      <div className="flex items-center gap-2 text-sm">
        {inStock ? (
          <Badge tone="green">
            <Check className="h-3.5 w-3.5" /> In stock
          </Badge>
        ) : (
          <Badge tone="red">Currently out of stock</Badge>
        )}
        {!orderingEnabled && <span className="text-earth-500">Online ordering launching soon</span>}
      </div>

      {orderingEnabled && (
        <BuyBox
          key={variant?.id}
          variantId={variant?.id}
          stock={variant?.stock ?? 0}
          needsLogin={hidePrice}
          loginHref={`/login?next=${encodeURIComponent(`/products/${product.slug}`)}`}
        />
      )}

      {orderingEnabled ? (
        <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-sm">
          <span className="text-earth-500">Questions or bulk orders?</span>
          <a
            href={whatsappLink(whatsapp, waText)}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 font-medium text-[#1f9e4f] hover:underline"
          >
            <WhatsAppIcon className="h-4 w-4" /> WhatsApp us
          </a>
          <button
            type="button"
            onClick={() => setShowForm((v) => !v)}
            aria-expanded={showForm}
            className="text-earth-700 inline-flex items-center gap-1.5 font-medium hover:underline"
          >
            <MessageSquareText className="h-4 w-4" /> Request a call back
          </button>
        </div>
      ) : (
        <div className="flex flex-col gap-3 sm:flex-row">
          <a
            href={whatsappLink(whatsapp, waText)}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex h-12 items-center justify-center gap-2 rounded-full bg-[#1f9e4f] px-6 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#188543] sm:flex-1"
          >
            <WhatsAppIcon className="h-5 w-5" /> Enquire on WhatsApp
          </a>
          <Button
            variant="primary"
            size="lg"
            className="text-sm sm:flex-1"
            onClick={() => setShowForm((v) => !v)}
            aria-expanded={showForm}
          >
            <MessageSquareText className="h-4 w-4" /> Request a call back
          </Button>
        </div>
      )}
      <WishlistButton
        productId={product.id}
        initial={wishlisted}
        withLabel
        className="w-full sm:w-auto"
      />

      {showForm && (
        <div className="border-earth-800/10 animate-fade-in rounded-2xl border bg-white p-5">
          <EnquiryForm
            key={variant?.id}
            type="PRODUCT"
            productId={product.id}
            variantId={variant?.id}
            defaults={user ?? undefined}
            defaultMessage={`I would like to order ${product.name}${variant ? ` (${variant.name})` : ""}.`}
          />
        </div>
      )}

      <ul className="border-earth-800/10 divide-earth-800/10 divide-y rounded-2xl border bg-white text-sm">
        <li className="flex gap-3 p-4">
          <Truck className="text-leaf-600 h-5 w-5 shrink-0" />
          <span>
            <span className="text-earth-900 block font-medium">{deliveryLine}</span>
            <span className="text-earth-500">{deliveryEstimate}</span>
          </span>
        </li>
        {codLine && (
          <li className="flex gap-3 p-4">
            <Wallet className="text-leaf-600 h-5 w-5 shrink-0" />
            <span className="text-earth-900 font-medium">{codLine}</span>
          </li>
        )}
        {returnLine && (
          <li className="flex gap-3 p-4">
            <RotateCcw className="text-leaf-600 h-5 w-5 shrink-0" />
            <span className="text-earth-900 font-medium">{returnLine}</span>
          </li>
        )}
        <li className="flex gap-3 p-4">
          <PackageCheck className="text-leaf-600 h-5 w-5 shrink-0" />
          <span className="text-earth-900 font-medium">
            Eco-friendly, plastic-conscious packaging
          </span>
        </li>
      </ul>
    </div>
  );
}
