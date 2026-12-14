import { requireApiUser } from "@/lib/auth/guards";
import { prisma } from "@/lib/db/prisma";
import { fail, ok } from "@/lib/http/response";

export async function GET() {
  try {
    await requireApiUser(["ADMIN"]);

    const partners = await prisma.deliveryPartner.findMany({
      include: {
        user: { select: { id: true, name: true, email: true, phone: true, isActive: true } },
        deliveries: {
          include: {
            order: {
              select: {
                id: true,
                orderNumber: true,
                orderStatus: true,
                totalPaise: true,
                shop: { select: { name: true } },
              },
            },
          },
          orderBy: { createdAt: "desc" },
          take: 15,
        },
      },
      orderBy: { createdAt: "desc" },
    });

    return ok({ partners });
  } catch (err) {
    return fail(err);
  }
}
