export const dynamic = "force-dynamic";

import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { db } from "@/lib/db";
import { registerSchema } from "@/lib/validations";
import { slugify } from "@/lib/utils";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const data = registerSchema.parse(body);

    const existingUser = await db.user.findUnique({
      where: { email: data.email },
    });

    if (existingUser) {
      return NextResponse.json(
        { error: "Email already registered" },
        { status: 400 }
      );
    }

    let slug = slugify(data.businessName);
    const existingSlug = await db.business.findUnique({
      where: { slug },
    });
    if (existingSlug) {
      slug = `${slug}-${Date.now().toString(36)}`;
    }

    const hashedPassword = await bcrypt.hash(data.password, 12);

    const trialEnd = new Date();
    trialEnd.setDate(trialEnd.getDate() + 3);

    const user = await db.user.create({
      data: {
        email: data.email,
        password: hashedPassword,
        name: data.ownerName,
        business: {
          create: {
            name: data.businessName,
            slug,
            address: data.address,
            whatsapp: data.whatsapp,
            logoUrl: data.logoUrl || null,
            subscription: {
              create: {
                plan: data.plan || "basic",
                status: "trial",
                endDate: trialEnd,
                price: 50000,
              },
            },
          },
        },
      },
      include: {
        business: {
          include: { subscription: true },
        },
      },
    });

    return NextResponse.json(
      {
        message: "Registration successful",
        user: { id: user.id, email: user.email, name: user.name },
      },
      { status: 201 }
    );
  } catch (error) {
    if (error instanceof Error && error.name === "ZodError") {
      return NextResponse.json({ error: "Invalid input data" }, { status: 400 });
    }
    console.error("Registration error:", error);
    return NextResponse.json(
      { error: "Registration failed. Please try again." },
      { status: 500 }
    );
  }
}
