import { requireApiUser } from "@/lib/auth/guards";
import { prisma } from "@/lib/db/prisma";
import { fail, ok } from "@/lib/http/response";
import { getMerchantAndPrimaryShop } from "@/services/merchant.service";

export async function GET() {
  try {
    const user = await requireApiUser(["MERCHANT"]);
    const { merchant, shop } = await getMerchantAndPrimaryShop(user.id);

    const startOfToday = new Date();
    startOfToday.setHours(0, 0, 0, 0);

    const [
      todaysOrdersCount,
      allOrders,
      activeProductsCount,
      lowStockProducts,
      recentOrders,
      topItemsRaw,
    ] = await Promise.all([
      prisma.order.count({
        where: { shopId: shop.id, createdAt: { gte: startOfToday } },
      }),
      prisma.order.findMany({
        where: { shopId: shop.id },
        select: {
          orderStatus: true,
          totalPaise: true,
          subtotalPaise: true,
          createdAt: true,
        },
      }),
      prisma.product.count({
        where: { shopId: shop.id, isActive: true },
      }),
      prisma.product.findMany({
        where: { shopId: shop.id, isActive: true, stock: { lte: 5 } },
        select: { id: true, name: true, sku: true, stock: true, unit: true },
        orderBy: { stock: "asc" },
      }),
      prisma.order.findMany({
        where: { shopId: shop.id },
        include: {
          customer: { select: { name: true, phone: true } },
          items: { select: { id: true, productNameSnapshot: true, quantity: true } },
          deliveryPartner: {
            select: { user: { select: { name: true, phone: true } }, vehicleType: true },
          },
        },
        orderBy: { createdAt: "desc" },
        take: 10,
      }),
      prisma.orderItem.groupBy({
        by: ["productNameSnapshot"],
        where: {
          order: { shopId: shop.id, orderStatus: { notIn: ["REJECTED", "CANCELLED"] } },
        },
        _sum: { quantity: true, lineTotalPaise: true },
        orderBy: { _sum: { lineTotalPaise: "desc" } },
        take: 5,
      }),
    ]);

    const pendingStatuses = new Set(["PENDING", "ACCEPTED", "PREPARING", "READY_FOR_PICKUP"]);
    let pendingOrdersCount = 0;
    let completedOrdersCount = 0;
    let totalSalesPaise = 0;

    for (const o of allOrders) {
      if (pendingStatuses.has(o.orderStatus)) pendingOrdersCount++;
      if (o.orderStatus === "DELIVERED") completedOrdersCount++;
      if (o.orderStatus !== "REJECTED" && o.orderStatus !== "CANCELLED") {
        totalSalesPaise += o.totalPaise;
      }
    }

    return ok({
      merchant,
      shop,
      metrics: {
        todaysOrdersCount,
        totalSalesPaise,
        pendingOrdersCount,
        completedOrdersCount,
        activeProductsCount,
        lowStockCount: lowStockProducts.length,
        totalOrdersCount: allOrders.length,
      },
      lowStockProducts,
      recentOrders,
      topProducts: topItemsRaw.map((row) => ({
        name: row.productNameSnapshot,
        unitsSold: row._sum.quantity ?? 0,
        revenuePaise: row._sum.lineTotalPaise ?? 0,
      })),
    });
  } catch (err) {
    return fail(err);
  }
}
