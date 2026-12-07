"use client";

import { useActionState, useState } from "react";
import {
  ActionForm,
  Checkbox,
  Field,
  FormAlert,
  Input,
  Select,
  SubmitButton,
  Textarea,
} from "@/components/ui/form";
import { initialActionState } from "@/lib/action-state";
import { saveSettingsAction } from "@/server/actions/admin/settings";
import { Panel } from "./ui";

type Values = {
  storeName: string;
  legalName: string;
  tagline: string;
  announcement: string;
  phone: string;
  whatsapp: string;
  supportEmail: string;
  salesEmail: string;
  address: string;
  instagramUrl: string;
  facebookUrl: string;
  gstin: string;
  fssaiNumber: string;
  pricesIncludeTax: boolean;
  defaultGstRate: number;
  showPricesToGuests: boolean;
  orderingEnabled: boolean;
  freeShippingMode: "ALL_ORDERS" | "ABOVE_THRESHOLD" | "NONE";
  freeShippingThreshold: number;
  shippingFee: number;
  deliveryEstimate: string;
  codEnabled: boolean;
  codFee: number;
  codMaxOrder: string;
  returnsEnabled: boolean;
  returnWindowDays: number;
  returnPolicy: string;
};

export function SettingsForm({ initial }: { initial: Values }) {
  const [state, formAction, pending] = useActionState(saveSettingsAction, initialActionState);
  const e = state.fieldErrors ?? {};
  const [shippingMode, setShippingMode] = useState(initial.freeShippingMode);
  const [codEnabled, setCodEnabled] = useState(initial.codEnabled);
  const [returnsEnabled, setReturnsEnabled] = useState(initial.returnsEnabled);

  return (
    <ActionForm action={formAction} pending={pending} className="space-y-6">
      <div className="bg-cream-50/95 sticky top-14 z-10 -mx-1 flex items-center justify-between gap-4 px-1 py-2 backdrop-blur lg:top-0">
        <div className="flex-1">
          <FormAlert state={state} />
        </div>
        <SubmitButton pendingText="Saving…">Save settings</SubmitButton>
      </div>

      <div className="grid gap-6 xl:grid-cols-2">
        <Panel title="Business & contact">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Store name" name="storeName" errors={e.storeName} required>
              <Input id="storeName" name="storeName" defaultValue={initial.storeName} />
            </Field>
            <Field label="Legal entity name" name="legalName" errors={e.legalName} required>
              <Input id="legalName" name="legalName" defaultValue={initial.legalName} />
            </Field>
            <Field
              label="Tagline"
              name="tagline"
              errors={e.tagline}
              required
              className="sm:col-span-2"
            >
              <Input id="tagline" name="tagline" defaultValue={initial.tagline} />
            </Field>
            <Field label="Phone (display)" name="phone" errors={e.phone} required>
              <Input id="phone" name="phone" defaultValue={initial.phone} />
            </Field>
            <Field
              label="WhatsApp number"
              name="whatsapp"
              errors={e.whatsapp}
              hint="With country code, e.g. 919053383383"
              required
            >
              <Input id="whatsapp" name="whatsapp" defaultValue={initial.whatsapp} />
            </Field>
            <Field label="Support email" name="supportEmail" errors={e.supportEmail} required>
              <Input
                id="supportEmail"
                name="supportEmail"
                type="email"
                defaultValue={initial.supportEmail}
              />
            </Field>
            <Field label="Sales email" name="salesEmail" errors={e.salesEmail} required>
              <Input
                id="salesEmail"
                name="salesEmail"
                type="email"
                defaultValue={initial.salesEmail}
              />
            </Field>
            <Field
              label="Address"
              name="address"
              errors={e.address}
              required
              className="sm:col-span-2"
            >
              <Textarea id="address" name="address" rows={2} defaultValue={initial.address} />
            </Field>
            <Field label="Instagram URL" name="instagramUrl" errors={e.instagramUrl}>
              <Input id="instagramUrl" name="instagramUrl" defaultValue={initial.instagramUrl} />
            </Field>
            <Field label="Facebook URL" name="facebookUrl" errors={e.facebookUrl}>
              <Input id="facebookUrl" name="facebookUrl" defaultValue={initial.facebookUrl} />
            </Field>
            <Field
              label="GSTIN"
              name="gstin"
              errors={e.gstin}
              hint="Shown in footer; required for invoices in Phase 2"
            >
              <Input
                id="gstin"
                name="gstin"
                defaultValue={initial.gstin}
                placeholder="Not registered yet"
              />
            </Field>
            <Field
              label="FSSAI licence no."
              name="fssaiNumber"
              errors={e.fssaiNumber}
              hint="14 digits — mandatory before selling ghee online"
            >
              <Input
                id="fssaiNumber"
                name="fssaiNumber"
                defaultValue={initial.fssaiNumber}
                placeholder="Not available yet"
              />
            </Field>
          </div>
        </Panel>

        <div className="space-y-6">
          <Panel title="Storefront">
            <div className="space-y-4">
              <Field
                label="Announcement bar"
                name="announcement"
                errors={e.announcement}
                hint="Leave empty to hide the bar"
              >
                <Input id="announcement" name="announcement" defaultValue={initial.announcement} />
              </Field>
              <Checkbox
                name="orderingEnabled"
                label="Online ordering"
                hint="Customers can add to cart and place orders. When off, products show enquiry buttons only."
                defaultChecked={initial.orderingEnabled}
              />
              <Checkbox
                name="showPricesToGuests"
                label="Show prices to visitors who are not logged in"
                hint="When off, visitors see “Login to see price”"
                defaultChecked={initial.showPricesToGuests}
              />
            </div>
          </Panel>

          <Panel title="Pricing & tax">
            <div className="grid gap-4 sm:grid-cols-2">
              <Field
                label="Default GST rate (%)"
                name="defaultGstRate"
                errors={e.defaultGstRate}
                hint="Used when a product has no GST rate of its own"
              >
                <Input
                  id="defaultGstRate"
                  name="defaultGstRate"
                  type="number"
                  step="0.01"
                  min={0}
                  max={28}
                  defaultValue={initial.defaultGstRate}
                />
              </Field>
              <div className="flex items-end pb-2">
                <Checkbox
                  name="pricesIncludeTax"
                  label="Prices include GST"
                  hint="Shows “Inclusive of all taxes”"
                  defaultChecked={initial.pricesIncludeTax}
                />
              </div>
            </div>
          </Panel>
        </div>

        <Panel
          title="Delivery"
          description="Shown on product pages now; applied at checkout from Phase 2."
        >
          <div className="grid gap-4 sm:grid-cols-2">
            <Field
              label="Free delivery"
              name="freeShippingMode"
              errors={e.freeShippingMode}
              className="sm:col-span-2"
            >
              <Select
                id="freeShippingMode"
                name="freeShippingMode"
                value={shippingMode}
                onChange={(ev) => setShippingMode(ev.target.value as Values["freeShippingMode"])}
              >
                <option value="ALL_ORDERS">Free delivery on all orders</option>
                <option value="ABOVE_THRESHOLD">Free delivery above an order value</option>
                <option value="NONE">No free delivery (always charge)</option>
              </Select>
            </Field>
            <Field
              label="Free delivery above (₹)"
              name="freeShippingThreshold"
              errors={e.freeShippingThreshold}
              className={shippingMode === "ABOVE_THRESHOLD" ? undefined : "opacity-50"}
            >
              <Input
                id="freeShippingThreshold"
                name="freeShippingThreshold"
                type="number"
                min={0}
                step="any"
                defaultValue={initial.freeShippingThreshold}
                readOnly={shippingMode !== "ABOVE_THRESHOLD"}
              />
            </Field>
            <Field
              label="Delivery charge (₹)"
              name="shippingFee"
              errors={e.shippingFee}
              className={shippingMode === "ALL_ORDERS" ? "opacity-50" : undefined}
            >
              <Input
                id="shippingFee"
                name="shippingFee"
                type="number"
                min={0}
                step="any"
                defaultValue={initial.shippingFee}
                readOnly={shippingMode === "ALL_ORDERS"}
              />
            </Field>
            <Field
              label="Delivery estimate"
              name="deliveryEstimate"
              errors={e.deliveryEstimate}
              className="sm:col-span-2"
            >
              <Input
                id="deliveryEstimate"
                name="deliveryEstimate"
                defaultValue={initial.deliveryEstimate}
              />
            </Field>
          </div>
        </Panel>

        <Panel title="Cash on Delivery" description="Applied at checkout from Phase 2.">
          <div className="grid gap-4 sm:grid-cols-2">
            <Checkbox
              name="codEnabled"
              label="Allow Cash on Delivery"
              checked={codEnabled}
              onChange={(ev) => setCodEnabled(ev.target.checked)}
              className="sm:col-span-2"
            />
            <Field
              label="COD fee (₹)"
              name="codFee"
              errors={e.codFee}
              className={codEnabled ? undefined : "opacity-50"}
            >
              <Input
                id="codFee"
                name="codFee"
                type="number"
                min={0}
                step="any"
                defaultValue={initial.codFee}
                readOnly={!codEnabled}
              />
            </Field>
            <Field
              label="Max COD order value (₹)"
              name="codMaxOrder"
              errors={e.codMaxOrder}
              hint="Leave blank for no limit"
              className={codEnabled ? undefined : "opacity-50"}
            >
              <Input
                id="codMaxOrder"
                name="codMaxOrder"
                type="number"
                min={0}
                step="any"
                defaultValue={initial.codMaxOrder}
                readOnly={!codEnabled}
              />
            </Field>
          </div>
        </Panel>

        <Panel title="Returns & replacements" className="xl:col-span-2">
          <div className="grid gap-4 sm:grid-cols-[1fr_200px]">
            <Checkbox
              name="returnsEnabled"
              label="Accept returns / replacements"
              hint="When off, the Returns page and product-page return line are hidden"
              checked={returnsEnabled}
              onChange={(ev) => setReturnsEnabled(ev.target.checked)}
            />
            <Field label="Return window (days)" name="returnWindowDays" errors={e.returnWindowDays}>
              <Input
                id="returnWindowDays"
                name="returnWindowDays"
                type="number"
                min={0}
                max={90}
                defaultValue={initial.returnWindowDays}
              />
            </Field>
            <Field
              label="Return policy"
              name="returnPolicy"
              errors={e.returnPolicy}
              className="sm:col-span-2"
              hint="Shown at /policies/returns and on product pages. Supports ## headings, - bullets, **bold**."
            >
              <Textarea
                id="returnPolicy"
                name="returnPolicy"
                rows={10}
                defaultValue={initial.returnPolicy}
                className="font-mono text-sm"
              />
            </Field>
          </div>
        </Panel>
      </div>
    </ActionForm>
  );
}
