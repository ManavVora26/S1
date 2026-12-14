import { prisma } from "@/lib/db/prisma";
import { AppError } from "@/lib/http/response";
import { calculateOrderQuote } from "@/lib/pricing/calculator";

export async function getCustomerCartSummary(customerId: string) {
  const cart = await prisma.cart.findUnique({
    where: { customerId },
    include: {
      shop: {
        select: {
          id: true,
          name: true,
          slug: true,
          address: true,
          city: true,
          isOpen: true,
          isActive: true,
          approvalStatus: true,
          minimumOrderPaise: true,
          deliveryFeePaise: true,
          freeDeliveryThresholdPaise: true,
          deliveryAvailable: true,
          scheduledDeliveryAvailable: true,
          preparationMinutes: true,
        },
      },
      items: {
        orderBy: { createdAt: "asc" },
        include: {
          product: {
            select: {
              id: true,
              name: true,
              slug: true,
              image: true,
              unit: true,
              pricePaise: true,
              originalPricePaise: true,
              stock: true,
              isAvailable: true,
              isActive: true,
              shopId: true,
            },
          },
        },
      },
    },
  });

  if (!cart || cart.items.length === 0 || !cart.shop) {
    return {
      id: cart?.id ?? null,
      shop: null,
      items: [],
      itemCount: 0,
      quote: calculateOrderQuote([], {
        minimumOrderPaise: 0,
        deliveryFeePaise: 0,
        freeDeliveryThresholdPaise: 0,
      }),
    };
  }

  const lines = cart.items.map((item) => ({
    unitPricePaise: item.product.pricePaise,
    quantity: item.quantity,
  }));

  const quote = calculateOrderQuote(lines, {
    minimumOrderPaise: cart.shop.minimumOrderPaise,
    deliveryFeePaise: cart.shop.deliveryFeePaise,
    freeDeliveryThresholdPaise: cart.shop.freeDeliveryThresholdPaise,
  });

  const itemCount = cart.items.reduce((sum, item) => sum + item.quantity, 0);

  return {
    id: cart.id,
    shop: cart.shop,
    items: cart.items.map((item) => ({
      id: item.id,
      productId: item.productId,
      quantity: item.quantity,
      lineTotalPaise: item.product.pricePaise * item.quantity,
      product: item.product,
    })),
    itemCount,
    quote,
  };
}

export async function addItemToCart(
  customerId: string,
  productId: string,
  quantity: number,
  replaceCart = false
) {
  const product = await prisma.product.findUnique({
    where: { id: productId },
    include: {
      shop: {
        select: {
          id: true,
          name: true,
          isActive: true,
          approvalStatus: true,
        },
      },
    },
  });

  if (!product || !product.isActive) {
    throw new AppError("PRODUCT_NOT_FOUND", "This product is no longer available.", 404);
  }

  if (!product.shop.isActive || product.shop.approvalStatus !== "APPROVED") {
    throw new AppError("SHOP_UNAVAILABLE", "This shop is currently unavailable.", 400);
  }

  if (!product.isAvailable || product.stock <= 0) {
    throw new AppError("OUT_OF_STOCK", `${product.name} is currently out of stock.`, 400);
  }

  await prisma.$transaction(async (tx) => {
    let cart = await tx.cart.findUnique({
      where: { customerId },
      include: { items: true, shop: { select: { id: true, name: true } } },
    });

    if (!cart) {
      cart = await tx.cart.create({
        data: { customerId, shopId: product.shopId },
        include: { items: true, shop: { select: { id: true, name: true } } },
      });
    }

    if (cart.shopId && cart.shopId !== product.shopId && cart.items.length > 0) {
      if (!replaceCart) {
        throw new AppError(
          "DIFFERENT_SHOP_CART",
          `Your cart currently has items from ${cart.shop?.name ?? "another shop"}. Only one shop per order is supported in this demo.`,
          409,
          { currentShopId: cart.shopId, currentShopName: cart.shop?.name }
        );
      }

      await tx.cartItem.deleteMany({ where: { cartId: cart.id } });
      await tx.cart.update({
        where: { id: cart.id },
        data: { shopId: product.shopId },
      });
    } else if (!cart.shopId) {
      await tx.cart.update({
        where: { id: cart.id },
        data: { shopId: product.shopId },
      });
    }

    const existingItem = await tx.cartItem.findUnique({
      where: { cartId_productId: { cartId: cart.id, productId } },
    });

    const newQuantity = (existingItem?.quantity ?? 0) + quantity;
    if (newQuantity > product.stock) {
      throw new AppError(
        "INSUFFICIENT_STOCK",
        `Only ${product.stock} unit(s) of ${product.name} available in stock.`,
        400
      );
    }

    if (existingItem) {
      await tx.cartItem.update({
        where: { id: existingItem.id },
        data: { quantity: newQuantity },
      });
    } else {
      await tx.cartItem.create({
        data: { cartId: cart.id, productId, quantity },
      });
    }
  });

  return getCustomerCartSummary(customerId);
}

export async function updateCartItemQuantity(
  customerId: string,
  cartItemId: string,
  quantity: number
) {
  const item = await prisma.cartItem.findUnique({
    where: { id: cartItemId },
    include: {
      cart: true,
      product: true,
    },
  });

  if (!item || item.cart.customerId !== customerId) {
    throw new AppError("CART_ITEM_NOT_FOUND", "Cart item not found.", 404);
  }

  if (quantity <= 0) {
    await prisma.cartItem.delete({ where: { id: cartItemId } });
    const remaining = await prisma.cartItem.count({ where: { cartId: item.cartId } });
    if (remaining === 0) {
      await prisma.cart.update({ where: { id: item.cartId }, data: { shopId: null } });
    }
    return getCustomerCartSummary(customerId);
  }

  if (!item.product.isActive || !item.product.isAvailable || quantity > item.product.stock) {
    throw new AppError(
      "INSUFFICIENT_STOCK",
      `Only ${item.product.stock} unit(s) of ${item.product.name} available.`,
      400
    );
  }

  await prisma.cartItem.update({
    where: { id: cartItemId },
    data: { quantity },
  });

  return getCustomerCartSummary(customerId);
}

export async function removeCartItem(customerId: string, cartItemId: string) {
  return updateCartItemQuantity(customerId, cartItemId, 0);
}
