export const dynamic = "force-dynamic";

import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { formatCurrency, STATUS_LABELS, type OrderStatus } from "@/lib/utils";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";

export async function GET(request: NextRequest) {
  try {
    const user = await getCurrentUser();
    if (!user?.business)
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const { searchParams } = new URL(request.url);
    const status = searchParams.get("status");
    const search = searchParams.get("search");

    const where: Record<string, unknown> = { businessId: user.business.id };
    if (status && status !== "all") where.status = status;
    if (search) {
      where.OR = [
        { customerName: { contains: search, mode: "insensitive" } },
        { orderNumber: { contains: search, mode: "insensitive" } },
      ];
    }

    const orders = await db.order.findMany({
      where,
      orderBy: { createdAt: "desc" },
      include: {
        items: { include: { product: true } },
      },
    });

    const doc = new jsPDF();

    // Title
    doc.setFontSize(18);
    doc.setTextColor(126, 34, 206);
    doc.text(`${user.business.name} - Orders Report`, 14, 22);

    doc.setFontSize(10);
    doc.setTextColor(100, 100, 100);
    doc.text(`Generated: ${new Date().toLocaleDateString("id-ID")}`, 14, 30);
    doc.text(`Total orders: ${orders.length}`, 14, 36);

    // Table
    const tableData = orders.map((order) => [
      order.orderNumber,
      order.customerName,
      order.items.map((i) => `${i.product.name} x${i.quantity}`).join(", "),
      formatCurrency(order.totalPrice),
      STATUS_LABELS[order.status as OrderStatus] || order.status,
      new Date(order.createdAt).toLocaleDateString("id-ID"),
    ]);

    autoTable(doc, {
      head: [["Order ID", "Customer", "Products", "Total", "Status", "Date"]],
      body: tableData,
      startY: 42,
      styles: {
        fontSize: 8,
        cellPadding: 3,
      },
      headStyles: {
        fillColor: [126, 34, 206],
        textColor: 255,
        fontStyle: "bold",
      },
      alternateRowStyles: {
        fillColor: [250, 245, 255],
      },
    });

    const pdfBuffer = Buffer.from(doc.output("arraybuffer"));

    return new NextResponse(pdfBuffer, {
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `attachment; filename="orders-${new Date().toISOString().split("T")[0]}.pdf"`,
      },
    });
  } catch (error) {
    console.error("Export error:", error);
    return NextResponse.json({ error: "Failed to export" }, { status: 500 });
  }
}
