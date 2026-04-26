export const dynamic = "force-dynamic";

import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";

export async function GET() {
  try {
    const user = await getCurrentUser();
    if (!user?.business)
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const methods = await db.paymentMethod.findMany({
      where: { businessId: user.business.id },
      orderBy: { type: "asc" },
    });

    return NextResponse.json(methods);
  } catch (error) {
    console.error("Get payment methods error:", error);
    return NextResponse.json({ error: "Failed to fetch" }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const user = await getCurrentUser();
    if (!user?.business)
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const body = await request.json();

    const method = await db.paymentMethod.create({
      data: {
        type: body.type,
        bankName: body.bankName || null,
        accountNumber: body.accountNumber || null,
        accountHolder: body.accountHolder || null,
        qrisImageUrl: body.qrisImageUrl || null,
        businessId: user.business.id,
      },
    });

    return NextResponse.json(method, { status: 201 });
  } catch (error) {
    console.error("Create payment method error:", error);
    return NextResponse.json({ error: "Failed to create" }, { status: 500 });
  }
}

export async function PUT(request: NextRequest) {
  try {
    const user = await getCurrentUser();
    if (!user?.business)
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const body = await request.json();
    const { id, ...data } = body;

    const existing = await db.paymentMethod.findFirst({
      where: { id, businessId: user.business.id },
    });
    if (!existing) {
      return NextResponse.json({ error: "Not found" }, { status: 404 });
    }

    const updated = await db.paymentMethod.update({
      where: { id },
      data: {
        bankName: data.bankName,
        accountNumber: data.accountNumber,
        accountHolder: data.accountHolder,
        qrisImageUrl: data.qrisImageUrl,
        isActive: data.isActive,
      },
    });

    return NextResponse.json(updated);
  } catch (error) {
    console.error("Update payment method error:", error);
    return NextResponse.json({ error: "Failed to update" }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const user = await getCurrentUser();
    if (!user?.business)
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id");
    if (!id) return NextResponse.json({ error: "ID required" }, { status: 400 });

    const existing = await db.paymentMethod.findFirst({
      where: { id, businessId: user.business.id },
    });
    if (!existing) {
      return NextResponse.json({ error: "Not found" }, { status: 404 });
    }

    await db.paymentMethod.delete({ where: { id } });
    return NextResponse.json({ message: "Deleted" });
  } catch (error) {
    console.error("Delete payment method error:", error);
    return NextResponse.json({ error: "Failed to delete" }, { status: 500 });
  }
}
