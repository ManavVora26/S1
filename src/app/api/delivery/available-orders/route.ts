import { requireApiUser } from "@/lib/auth/guards";
import { prisma } from "@/lib/db/prisma";
import { fail, ok } from "@/lib/http/response";
import {
  availableOrderSelect,
  availableOrderWhere,
  toAvailableOrderView,
} from "@/lib/delivery/available-orders";

export async function GET() {
  try {
    await requireApiUser(["DELIVERY_PARTNER"]);

    const orders = await prisma.order.findMany({
      where: availableOrderWhere,
      select: availableOrderSelect,
      orderBy: { createdAt: "asc" },
    });

    return ok({
      orders: orders.map(toAvailableOrderView),
    });
  } catch (err) {
    return fail(err);
  }
}
