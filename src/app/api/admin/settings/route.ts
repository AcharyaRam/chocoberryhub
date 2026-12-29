import { NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/auth";
import type { StoreSettings } from "@/lib/store-types";
import { getAdminStoreData, updateStoreSettings } from "@/lib/storefront";

export async function GET() {
  const user = await requireAdminApi();
  if (!user) return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  return NextResponse.json({ settings: getAdminStoreData().settings });
}

export async function PUT(request: Request) {
  const user = await requireAdminApi();
  if (!user) return NextResponse.json({ error: "Authentication required." }, { status: 401 });

  try {
    const body = (await request.json()) as Partial<StoreSettings>;
    const current = getAdminStoreData().settings;
    if (body.fssai && !/^(\d{14})?$/.test(body.fssai.trim())) {
      return NextResponse.json({ error: "FSSAI number must be empty or 14 digits." }, { status: 400 });
    }
    const settings = updateStoreSettings({
      storeName: body.storeName ?? current.storeName,
      address: body.address ?? current.address,
      hoursLabel: body.hoursLabel ?? current.hoursLabel,
      openHour: body.openHour ?? current.openHour,
      openMinute: body.openMinute ?? current.openMinute,
      closeHour: body.closeHour ?? current.closeHour,
      closeMinute: body.closeMinute ?? current.closeMinute,
      availabilityMode: body.availabilityMode ?? current.availabilityMode,
      closedNote: body.closedNote ?? current.closedNote,
      whatsappPhone: body.whatsappPhone ?? current.whatsappPhone,
      ordersContactName: body.ordersContactName ?? current.ordersContactName,
      instagramHandle: body.instagramHandle ?? current.instagramHandle,
      instagramUrl: body.instagramUrl ?? current.instagramUrl,
      mapsUrl: body.mapsUrl ?? current.mapsUrl,
      fssai: body.fssai ?? current.fssai,
      makers: Array.isArray(body.makers) ? body.makers : current.makers,
    });
    return NextResponse.json({ settings });
  } catch {
    return NextResponse.json({ error: "Unable to save store settings." }, { status: 400 });
  }
}
