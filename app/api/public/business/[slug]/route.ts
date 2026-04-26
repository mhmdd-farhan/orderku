export const dynamic = "force-dynamic";

import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";

export async function GET(
  _request: NextRequest,
  { params }: { params: { slug: string } }
) {
  try {
    const { slug } = params;

    const business = await db.business.findUnique({
      where: { slug },
      select: {
        id: true,
        name: true,
        slug: true,
        address: true,
        whatsapp: true,
        logoUrl: true,
        paymentMethods: {
          where: { isActive: true },
        },
      },
    });

    if (!business) {
      return NextResponse.json({ error: "Business not found" }, { status: 404 });
    }

    const products = await db.product.findMany({
      where: { businessId: business.id, available: true },
      orderBy: { name: "asc" },
    });

    return NextResponse.json({ business, products });
  } catch (error) {
    console.error("Public business error:", error);
    return NextResponse.json({ error: "Failed to load business" }, { status: 500 });
  }
}
