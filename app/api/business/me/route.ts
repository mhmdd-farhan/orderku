export const dynamic = "force-dynamic";

import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";

export async function GET() {
  try {
    const user = await getCurrentUser();
    if (!user?.business)
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    return NextResponse.json({
      id: user.business.id,
      name: user.business.name,
      slug: user.business.slug,
      address: user.business.address,
      whatsapp: user.business.whatsapp,
      logoUrl: user.business.logoUrl,
    });
  } catch (error) {
    console.error("Business me error:", error);
    return NextResponse.json({ error: "Failed to fetch" }, { status: 500 });
  }
}
