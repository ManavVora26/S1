import { intParam } from "@/lib/utils/query";
import { NextRequest } from "next/server";
import { prisma } from "@/lib/db/prisma";
import { fail, ok } from "@/lib/http/response";

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const q = searchParams.get("q")?.trim();
    const category = searchParams.get("category")?.trim();
    const shopSlug = searchParams.get("shopSlug")?.trim();
    const page = intParam(searchParams.get("page"), 1, 1, 100000);
    const limit = intParam(searchParams.get("limit"), 30, 1, 50);

    const where = {
      isActive: true,
      shop: {
        isActive: true,
        approvalStatus: "APPROVED" as const,
        ...(shopSlug ? { slug: shopSlug } : {}),
      },
      ...(category ? { category: { slug: category } } : {}),
      ...(q
        ? {
            OR: [
              { name: { contains: q, mode: "insensitive" as const } },
              { description: { contains: q, mode: "insensitive" as const } },
              { sku: { contains: q, mode: "insensitive" as const } },
            ],
          }
        : {}),
    };

    const [products, total] = await Promise.all([
      prisma.product.findMany({
        where,
        include: {
          category: {
            select: { id: true, slug: true, nameEn: true, nameHi: true, nameGu: true },
          },
          shop: {
            select: { id: true, name: true, slug: true, isOpen: true },
          },
        },
        orderBy: [{ isFeatured: "desc" }, { createdAt: "desc" }],
        skip: (page - 1) * limit,
        take: limit,
      }),
      prisma.product.count({ where }),
    ]);

    return ok({
      products,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (err) {
    return fail(err);
  }
}
