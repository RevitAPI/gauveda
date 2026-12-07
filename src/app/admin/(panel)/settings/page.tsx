import type { Metadata } from "next";
import { SettingsForm } from "@/components/admin/settings-form";
import { PageHeader } from "@/components/admin/ui";
import { paiseToRupees } from "@/lib/utils";
import { getSettings } from "@/server/queries/settings";

export const metadata: Metadata = { title: "Settings" };

export default async function SettingsPage() {
  const s = await getSettings();

  return (
    <>
      <PageHeader
        title="Store settings"
        description="Business details, pricing & tax, delivery, COD and returns. Changes apply to the website immediately."
      />
      <SettingsForm
        initial={{
          ...s,
          announcement: s.announcement ?? "",
          instagramUrl: s.instagramUrl ?? "",
          facebookUrl: s.facebookUrl ?? "",
          gstin: s.gstin ?? "",
          fssaiNumber: s.fssaiNumber ?? "",
          freeShippingThreshold: paiseToRupees(s.freeShippingThresholdPaise),
          shippingFee: paiseToRupees(s.shippingFeePaise),
          codFee: paiseToRupees(s.codFeePaise),
          codMaxOrder: s.codMaxOrderPaise === null ? "" : String(paiseToRupees(s.codMaxOrderPaise)),
        }}
      />
    </>
  );
}
