import { NextRequest, NextResponse } from "next/server";
import { Prisma, RetailerCity } from "@prisma/client";
import { canManageOrders, getRequestUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET(request: NextRequest) {
  const user = await getRequestUser(request);
  if (!user) return NextResponse.json({ error: "Sign in as an administrator." }, { status: 401 });
  if (!canManageOrders(user.email)) return NextResponse.json({ error: "Store owner access is required." }, { status: 403 });

  const city = request.nextUrl.searchParams.get("city");
  if (city && !Object.values(RetailerCity).includes(city as RetailerCity)) {
    return NextResponse.json({ error: "Choose a supported delivery city." }, { status: 400 });
  }

  try {
    const orders = await prisma.order.findMany({
      where: city ? { deliveryCity: city as RetailerCity } : undefined,
      orderBy: { createdAt: "desc" },
      take: 200,
      include: {
        user: { select: { name: true, email: true } },
        items: {
          select: {
            productName: true,
            quantity: true,
            unitPriceCents: true,
            unitCostCents: true,
          },
        },
      },
    });

    return NextResponse.json({
      orders: orders.map((order) => ({
        id: order.id,
        status: order.status,
        currency: order.currency,
        totalCents: order.totalCents,
        customerName: order.customerName,
        phoneNumber: order.phoneNumber,
        deliveryAddress: order.deliveryAddress,
        deliveryCity: order.deliveryCity,
        createdAt: order.createdAt,
        retailer: order.user,
        items: order.items.map((item) => ({
          ...item,
          profitCents: (item.unitPriceCents - item.unitCostCents) * item.quantity,
        })),
        profitCents: order.items.reduce(
          (total, item) => total + (item.unitPriceCents - item.unitCostCents) * item.quantity,
          0,
        ),
      })),
    });
  } catch (error) {
    const errorCode = error instanceof Prisma.PrismaClientKnownRequestError ? error.code : undefined;
    console.error("Failed to load the administrator order list.", { errorCode, error });

    if (errorCode === "P2021" || errorCode === "P2022") {
      return NextResponse.json(
        {
          errorCode: "ORDERS_SCHEMA_MISMATCH",
          error: "Orders cannot be loaded because the database schema is outdated. Apply pending Prisma migrations.",
        },
        { status: 500 },
      );
    }

    if (errorCode === "P1010") {
      return NextResponse.json(
        {
          errorCode: "ORDERS_DATABASE_ACCESS",
          error: "Orders cannot be loaded because the server database role lacks access. Check database permissions.",
        },
        { status: 500 },
      );
    }

    return NextResponse.json(
      {
        errorCode: "ORDERS_LOAD_FAILED",
        error: "Unable to load orders because the server could not query the database. Check database connectivity and permissions, then try again.",
      },
      { status: 500 },
    );
  }
}
