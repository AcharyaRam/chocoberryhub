import { NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/auth";
import type { SiteContent } from "@/lib/store-types";
import { getAdminStoreData, updateSiteContent } from "@/lib/storefront";

export async function GET() {
  const user = await requireAdminApi();
  if (!user) return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  return NextResponse.json({ content: getAdminStoreData().content });
}

export async function PUT(request: Request) {
  const user = await requireAdminApi();
  if (!user) return NextResponse.json({ error: "Authentication required." }, { status: 401 });

  try {
    const body = (await request.json()) as Partial<SiteContent>;
    const current = getAdminStoreData().content;
    const content = updateSiteContent({
      heroEyebrow: body.heroEyebrow ?? current.heroEyebrow,
      heroTitle: body.heroTitle ?? current.heroTitle,
      heroFormula: body.heroFormula ?? current.heroFormula,
      heroTagline: body.heroTagline ?? current.heroTagline,
      heroCtaLabel: body.heroCtaLabel ?? current.heroCtaLabel,
      heroImageUrl: body.heroImageUrl ?? current.heroImageUrl,
      statementPrefix: body.statementPrefix ?? current.statementPrefix,
      statementSuffix: body.statementSuffix ?? current.statementSuffix,
      statementNote: body.statementNote ?? current.statementNote,
      dessertsHeading: body.dessertsHeading ?? current.dessertsHeading,
      dessertsTagline: body.dessertsTagline ?? current.dessertsTagline,
      coneEnabled: body.coneEnabled ?? current.coneEnabled,
      partyInviteHeading: body.partyInviteHeading ?? current.partyInviteHeading,
      partyInviteNote: body.partyInviteNote ?? current.partyInviteNote,
      partyInviteCta: body.partyInviteCta ?? current.partyInviteCta,
      partiesHeading: body.partiesHeading ?? current.partiesHeading,
      partiesNote: body.partiesNote ?? current.partiesNote,
      partiesImageUrl: body.partiesImageUrl ?? current.partiesImageUrl,
      partiesIdeasHeading: body.partiesIdeasHeading ?? current.partiesIdeasHeading,
      partiesEnquiryNote: body.partiesEnquiryNote ?? current.partiesEnquiryNote,
      partiesCtaLabel: body.partiesCtaLabel ?? current.partiesCtaLabel,
    });
    return NextResponse.json({ content });
  } catch {
    return NextResponse.json({ error: "Unable to save site content." }, { status: 400 });
  }
}
