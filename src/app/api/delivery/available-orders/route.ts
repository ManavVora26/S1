import { requireApiUser } from "@/lib/auth/guards";
import { prisma } from "@/lib/db/prisma";
import { fail, ok } from "@/lib/http/response";

export async function GET() {
  try {
    await requireApiUser(["DELIVERY_PARTNER"]);

    const orders = await prisma.order.findMany({
      where: {
        orderStatus: "READY_FOR_PICKUP",
        deliveryPartnerId: null,
      },
      include: {
        shop: {
          select: {
            id: true,
            name: true,
            address: true,
            city: true,
            pincode: true,
            phone: true,
          },
        },
        items: { select: { id: true, productNameSnapshot: true, quantity: true } },
      },
      orderBy: { createdAt: "asc" },
    });

    return ok({
      orders: orders.map((o) => ({ ...o, deliveryCode: undefined })),
    });
  } catch (err) {
    return fail(err);
  }
}
