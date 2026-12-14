import { NextRequest } from "next/server";
import { requireApiUser } from "@/lib/auth/guards";
import { prisma } from "@/lib/db/prisma";
import { addressSchema } from "@/lib/validation/schemas";
import { AppError, fail, ok } from "@/lib/http/response";

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const user = await requireApiUser(["CUSTOMER"]);
    const { id } = await context.params;
    const existing = await prisma.address.findUnique({ where: { id } });
    if (!existing || existing.userId !== user.id) {
      throw new AppError("ADDRESS_NOT_FOUND", "Address not found.", 404);
    }

    const body = await request.json().catch(() => null);
    const parsed = addressSchema.partial().safeParse(body);
    if (!parsed.success) {
      throw new AppError("VALIDATION_ERROR", parsed.error.issues[0]?.message || "Invalid input.", 400);
    }

    const updated = await prisma.$transaction(async (tx) => {
      if (parsed.data.isDefault) {
        await tx.address.updateMany({
          where: { userId: user.id },
          data: { isDefault: false },
        });
      }
      return tx.address.update({
        where: { id },
        data: parsed.data,
      });
    });

    return ok({ address: updated });
  } catch (err) {
    return fail(err);
  }
}

export async function DELETE(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const user = await requireApiUser(["CUSTOMER"]);
    const { id } = await context.params;
    const existing = await prisma.address.findUnique({ where: { id } });
    if (!existing || existing.userId !== user.id) {
      throw new AppError("ADDRESS_NOT_FOUND", "Address not found.", 404);
    }

    await prisma.address.delete({ where: { id } });
    return ok({ deleted: true });
  } catch (err) {
    return fail(err);
  }
}
