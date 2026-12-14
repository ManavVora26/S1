import { prisma } from "@/lib/db/prisma";
import { requireApiUser } from "@/lib/auth/guards";
import { fail, ok } from "@/lib/http/response";

export async function GET() {
  try {
    const user = await requireApiUser();
    const notifications = await prisma.notification.findMany({
      where: { userId: user.id },
      orderBy: { createdAt: "desc" },
      take: 25,
    });
    const unreadCount = notifications.filter((n) => !n.isRead).length;
    return ok({ notifications, unreadCount });
  } catch (err) {
    return fail(err);
  }
}

export async function PATCH() {
  try {
    const user = await requireApiUser();
    await prisma.notification.updateMany({
      where: { userId: user.id, isRead: false },
      data: { isRead: true },
    });
    return ok({ updated: true });
  } catch (err) {
    return fail(err);
  }
}
