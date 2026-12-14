import { requireApiUser } from "@/lib/auth/guards";
import { prisma } from "@/lib/db/prisma";
import { fail, ok } from "@/lib/http/response";

export async function GET() {
  try {
    await requireApiUser(["ADMIN"]);
    const shops = await prisma.shop.findMany({
      include: {
        merchant: {
          include: {
            user: { select: { id: true, name: true, email: true, phone: true, isActive: true } },
          },
        },
        _count: { select: { products: true, orders: true } },
      },
      orderBy: { createdAt: "desc" },
    });

    return ok({ shops });
  } catch (err) {
    return fail(err);
  }
}
