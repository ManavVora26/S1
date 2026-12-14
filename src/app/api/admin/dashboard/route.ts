import { requireApiUser } from "@/lib/auth/guards";
import { prisma } from "@/lib/db/prisma";
import { fail, ok } from "@/lib/http/response";

export async function GET() {
  try {
    await requireApiUser(["ADMIN"]);

    const [
      shopsCount,
      customersCount,
      partnersCount,
      orders,
      recentAuditLogs,
      settings,
    ] = await Promise.all([
      prisma.shop.count(),
      prisma.user.count({ where: { role: "CUSTOMER" } }),
      prisma.deliveryPartner.count(),
      prisma.order.findMany({
        select: {
          id: true,
          orderNumber: true,
          orderStatus: true,
          paymentStatus: true,
          totalPaise: true,
          deliveryFeePaise: true,
          createdAt: true,
          customer: { select: { name: true } },
          shop: { select: { name: true } },
        },
        orderBy: { createdAt: "desc" },
      }),
      prisma.auditLog.findMany({
        orderBy: { createdAt: "desc" },
        take: 15,
        include: { actor: { select: { name: true, role: true } } },
      }),
      prisma.platformSetting.findMany(),
    ]);

    let completedOrdersCount = 0;
    let cancelledOrdersCount = 0;
    let demoGmvPaise = 0;
    let demoPlatformRevenuePaise = 0;

    for (const o of orders) {
      if (o.orderStatus === "DELIVERED") {
        completedOrdersCount++;
        demoGmvPaise += o.totalPaise;
        // Illustrative 5% demo platform fee calculation on completed orders
        demoPlatformRevenuePaise += Math.round(o.totalPaise * 0.05);
      } else if (o.orderStatus === "CANCELLED" || o.orderStatus === "REJECTED") {
        cancelledOrdersCount++;
      }
    }

    return ok({
      metrics: {
        shopsCount,
        customersCount,
        partnersCount,
        totalOrdersCount: orders.length,
        completedOrdersCount,
        cancelledOrdersCount,
        demoGmvPaise,
        demoPlatformRevenuePaise,
      },
      recentOrders: orders.slice(0, 8),
      recentAuditLogs,
      settings,
    });
  } catch (err) {
    return fail(err);
  }
}
