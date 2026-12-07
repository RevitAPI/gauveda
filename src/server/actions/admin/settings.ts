"use server";

import { fromZodError, type ActionState } from "@/lib/action-state";
import { settingsInput } from "@/lib/validations/admin";
import { requireAdmin } from "@/server/auth/session";
import { db } from "@/server/db";
import { revalidateStorefront } from "./utils";

export async function saveSettingsAction(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  await requireAdmin();
  const parsed = settingsInput.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return fromZodError(parsed.error);

  const {
    freeShippingThreshold,
    shippingFee,
    codFee,
    codMaxOrder,
    announcement,
    instagramUrl,
    facebookUrl,
    gstin,
    fssaiNumber,
    returnPolicy,
    ...rest
  } = parsed.data;

  const data = {
    ...rest,
    announcement: announcement ?? null,
    instagramUrl: instagramUrl ?? null,
    facebookUrl: facebookUrl ?? null,
    gstin: gstin ?? null,
    fssaiNumber: fssaiNumber ?? null,
    returnPolicy: returnPolicy ?? "",
    freeShippingThresholdPaise: freeShippingThreshold,
    shippingFeePaise: shippingFee,
    codFeePaise: codFee,
    codMaxOrderPaise: codMaxOrder ?? null,
  };

  await db.storeSettings.upsert({ where: { id: 1 }, update: data, create: { id: 1, ...data } });

  revalidateStorefront();
  return { ok: true, message: "Settings saved." };
}
