import { NextRequest } from "next/server";
import { requireApiUser } from "@/lib/auth/guards";
import { prisma } from "@/lib/db/prisma";
import { productFormSchema } from "@/lib/validation/schemas";
import { AppError, fail, ok } from "@/lib/http/response";
import { getMerchantAndPrimaryShop } from "@/services/merchant.service";
import { slugify } from "@/lib/utils/format";

export async function GET(request: NextRequest) {
  try {
    const user = await requireApiUser(["MERCHANT"]);
    const { shop } = await getMerchantAndPrimaryShop(user.id);

    const q = request.nextUrl.searchParams.get("q")?.trim();
    const categoryId = request.nextUrl.searchParams.get("categoryId")?.trim();

    const products = await prisma.product.findMany({
      where: {
        shopId: shop.id,
        ...(categoryId ? { categoryId } : {}),
        ...(q
          ? {
              OR: [
                { name: { contains: q, mode: "insensitive" } },
                { sku: { contains: q, mode: "insensitive" } },
              ],
            }
          : {}),
      },
      include: {
        category: true,
        inventory: true,
      },
      orderBy: [{ createdAt: "desc" }],
    });

    return ok({ products });
  } catch (err) {
    return fail(err);
  }
}

export async function POST(request: NextRequest) {
  try {
    const user = await requireApiUser(["MERCHANT"]);
    const { shop } = await getMerchantAndPrimaryShop(user.id);

    const body = await request.json().catch(() => null);
    const parsed = productFormSchema.safeParse(body);
    if (!parsed.success) {
      throw new AppError(
        "VALIDATION_ERROR",
        parsed.error.issues[0]?.message || "Invalid product details.",
        400
      );
    }

    const d = parsed.data;
    const pricePaise = Math.round(d.priceRupees * 100);
    const originalPricePaise =
      d.originalPriceRupees && d.originalPriceRupees > d.priceRupees
        ? Math.round(d.originalPriceRupees * 100)
        : null;

    const baseSlug = slugify(d.name) || `product-${Date.now()}`;
    const existingSlug = await prisma.product.findFirst({
      where: { shopId: shop.id, slug: baseSlug },
    });
    const finalSlug = existingSlug ? `${baseSlug}-${Date.now().toString().slice(-4)}` : baseSlug;

    const existingSku = await prisma.product.findFirst({
      where: { shopId: shop.id, sku: d.sku },
    });
    if (existingSku) {
      throw new AppError("DUPLICATE_SKU", `SKU ${d.sku} already exists in your store.`, 409);
    }

    const product = await prisma.product.create({
      data: {
        shopId: shop.id,
        categoryId: d.categoryId,
        name: d.name,
        slug: finalSlug,
        description: d.description,
        image: d.image,
        sku: d.sku.toUpperCase(),
        pricePaise,
        originalPricePaise,
        stock: d.stock,
        unit: d.unit,
        isAvailable: d.isAvailable && d.stock > 0,
        isActive: d.isActive,
        inventory: {
          create: {
            quantityAvailable: d.stock,
            quantityReserved: 0,
            lowStockThreshold: 5,
            movements: {
              create: {
                change: d.stock,
                reason: "MERCHANT_PRODUCT_CREATED",
              },
            },
          },
        },
      },
      include: { category: true, inventory: true },
    });

    return ok({ product }, 201);
  } catch (err) {
    return fail(err);
  }
}
