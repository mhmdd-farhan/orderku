export const dynamic = "force-dynamic";

import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import { orderSchema } from "@/lib/validations";
import { generateOrderNumber } from "@/lib/utils";

export async function GET(request: NextRequest) {
  try {
    const user = await getCurrentUser();
    if (!user?.business)
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const { searchParams } = new URL(request.url);
    const status = searchParams.get("status");
    const search = searchParams.get("search");
    const sortBy = searchParams.get("sortBy") || "createdAt";
    const sortOrder = (searchParams.get("sortOrder") || "desc") as "asc" | "desc";

    const where: Record<string, unknown> = { businessId: user.business.id };
    if (status && status !== "all") where.status = status;
    if (search) {
      where.OR = [
        { customerName: { contains: search, mode: "insensitive" } },
        { orderNumber: { contains: search, mode: "insensitive" } },
        { customerPhone: { contains: search } },
      ];
    }

    const orders = await db.order.findMany({
      where,
      orderBy: { [sortBy]: sortOrder },
      include: {
        items: { include: { product: true } },
      },
    });

    return NextResponse.json(orders);
  } catch (error) {
    console.error("Get orders error:", error);
    return NextResponse.json(
      { error: "Failed to fetch orders" },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { businessSlug, ...orderData } = body;

    const business = await db.business.findUnique({
      where: { slug: businessSlug },
    });
    if (!business) {
      return NextResponse.json({ error: "Business not found" }, { status: 404 });
    }

    const data = orderSchema.parse(orderData);

    const products = await db.product.findMany({
      where: {
        id: { in: data.items.map((i) => i.productId) },
        businessId: business.id,
        available: true,
      },
    });

    const productMap = new Map(products.map((p) => [p.id, p]));
    let totalPrice = 0;
    const orderItems = data.items
      .map((item) => {
        const product = productMap.get(item.productId);
        if (!product) return null;
        const subtotal = product.price * item.quantity;
        totalPrice += subtotal;
        return {
          productId: item.productId,
          quantity: item.quantity,
          price: product.price,
          subtotal,
        };
      })
      .filter(Boolean) as {
      productId: string;
      quantity: number;
      price: number;
      subtotal: number;
    }[];

    if (orderItems.length === 0) {
      return NextResponse.json(
        { error: "No valid products selected" },
        { status: 400 }
      );
    }

    const order = await db.order.create({
      data: {
        orderNumber: generateOrderNumber(),
        customerName: data.customerName,
        customerPhone: data.customerPhone,
        address: data.address,
        deliveryOption: data.deliveryOption,
        paymentMethod: data.paymentMethod,
        totalPrice,
        notes: data.notes,
        paymentProofUrl: data.paymentProofUrl || null,
        businessId: business.id,
        items: {
          create: orderItems,
        },
      },
      include: {
        items: { include: { product: true } },
        business: true,
      },
    });

    return NextResponse.json(order, { status: 201 });
  } catch (error) {
    if (error instanceof Error && error.name === "ZodError") {
      return NextResponse.json({ error: "Invalid order data" }, { status: 400 });
    }
    console.error("Create order error:", error);
    return NextResponse.json(
      { error: "Failed to create order" },
      { status: 500 }
    );
  }
}

export async function PATCH(request: NextRequest) {
  try {
    const user = await getCurrentUser();
    if (!user?.business)
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const { id, status } = await request.json();

    const order = await db.order.findFirst({
      where: { id, businessId: user.business.id },
    });
    if (!order) {
      return NextResponse.json({ error: "Order not found" }, { status: 404 });
    }

    const updated = await db.order.update({
      where: { id },
      data: { status },
      include: { items: { include: { product: true } }, business: { select: { slug: true, whatsapp: true, name: true } } },
    });

    return NextResponse.json(updated);
  } catch (error) {
    console.error("Update order error:", error);
    return NextResponse.json(
      { error: "Failed to update order" },
      { status: 500 }
    );
  }
}
