import { z } from "zod";
import { SCHEDULED_SLOTS } from "@/lib/utils/format";

export const loginSchema = z.object({
  email: z.string().trim().email("Please enter a valid email address."),
  password: z.string().min(6, "Password must be at least 6 characters."),
});

export const languageSchema = z.object({
  language: z.enum(["EN", "HI", "GU"]),
});

export const addressSchema = z.object({
  label: z.string().trim().min(1).max(30).default("Home"),
  recipientName: z.string().trim().min(2, "Recipient name is required.").max(80),
  phone: z
    .string()
    .trim()
    .regex(/^(\+91)?[6-9]\d{9}$/, "Enter a valid 10-digit Indian mobile number."),
  addressLine1: z.string().trim().min(5, "Full street address is required.").max(200),
  landmark: z.string().trim().max(120).optional().or(z.literal("")),
  city: z.string().trim().min(2).max(60).default("Surendranagar"),
  state: z.string().trim().min(2).max(60).default("Gujarat"),
  pincode: z.string().trim().regex(/^\d{6}$/, "Enter a valid 6-digit pincode."),
  isDefault: z.boolean().optional().default(false),
});

export const addCartItemSchema = z.object({
  productId: z.string().min(1, "Product ID is required."),
  quantity: z.number().int().min(1).max(50).default(1),
  replaceCart: z.boolean().optional().default(false),
});

export const updateCartItemSchema = z.object({
  quantity: z.number().int().min(0).max(50),
});

export const createOrderSchema = z
  .object({
    addressId: z.string().optional(),
    recipientName: z.string().trim().min(2).max(80).optional(),
    phone: z
      .string()
      .trim()
      .regex(/^(\+91)?[6-9]\d{9}$/, "Enter a valid 10-digit Indian mobile number.")
      .optional(),
    addressLine1: z.string().trim().min(5).max(200).optional(),
    landmark: z.string().trim().max(120).optional(),
    city: z.string().trim().min(2).max(60).optional(),
    pincode: z.string().trim().regex(/^\d{6}$/, "Enter a valid 6-digit pincode.").optional(),
    deliveryType: z.enum(["IMMEDIATE", "SCHEDULED"]),
    scheduledDate: z.string().optional(),
    scheduledSlot: z.string().optional(),
    paymentMethod: z.enum(["COD", "DEMO_UPI", "DEMO_ONLINE"]),
    simulatePaymentOutcome: z.enum(["SUCCESS", "FAILURE"]).optional().default("SUCCESS"),
    customerNote: z.string().trim().max(250).optional(),
    idempotencyKey: z.string().trim().min(8).max(100).optional(),
  })
  .superRefine((data, ctx) => {
    if (!data.addressId) {
      if (!data.recipientName || !data.phone || !data.addressLine1 || !data.city || !data.pincode) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: "Select a saved address or complete all delivery address fields.",
          path: ["addressLine1"],
        });
      }
    }
    if (data.deliveryType === "SCHEDULED") {
      if (!data.scheduledDate || !/^\d{4}-\d{2}-\d{2}$/.test(data.scheduledDate)) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: "Please choose a valid delivery date.",
          path: ["scheduledDate"],
        });
      }
      if (
        !data.scheduledSlot ||
        !(SCHEDULED_SLOTS as readonly string[]).includes(data.scheduledSlot)
      ) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: "Please select an available time slot.",
          path: ["scheduledSlot"],
        });
      }
    }
  });

export const merchantOrderStatusSchema = z.object({
  status: z.enum(["ACCEPTED", "REJECTED", "PREPARING", "READY_FOR_PICKUP"]),
  reason: z.string().trim().max(240).optional(),
});

export const productFormSchema = z.object({
  name: z.string().trim().min(2, "Product name is required.").max(120),
  description: z.string().trim().min(5, "Description is required.").max(500),
  categoryId: z.string().min(1, "Category is required."),
  sku: z.string().trim().min(2, "SKU is required.").max(40),
  priceRupees: z.coerce.number().positive("Selling price must be greater than 0.").max(100000),
  originalPriceRupees: z.coerce.number().nonnegative().max(100000).optional().nullable(),
  stock: z.coerce.number().int().min(0, "Stock cannot be negative.").max(100000),
  unit: z.string().trim().min(1, "Unit is required (e.g. 500 ml).").max(30),
  image: z.string().trim().min(1).default("/images/products/amul-taaza-milk.svg"),
  isAvailable: z.boolean().default(true),
  isActive: z.boolean().default(true),
});

export const productPatchSchema = z.object({
  name: z.string().trim().min(2).max(120).optional(),
  description: z.string().trim().min(5).max(500).optional(),
  categoryId: z.string().min(1).optional(),
  priceRupees: z.coerce.number().positive().max(100000).optional(),
  originalPriceRupees: z.coerce.number().nonnegative().max(100000).optional().nullable(),
  stock: z.coerce.number().int().min(0).max(100000).optional(),
  unit: z.string().trim().min(1).max(30).optional(),
  image: z.string().trim().min(1).optional(),
  isAvailable: z.boolean().optional(),
  isActive: z.boolean().optional(),
});

export const inventoryAdjustSchema = z.object({
  stock: z.coerce.number().int().min(0, "Stock cannot be negative.").max(100000),
  reason: z.string().trim().min(2).max(120).default("MERCHANT_STOCK_UPDATE"),
  isAvailable: z.boolean().optional(),
});

export const shopUpdateSchema = z.object({
  name: z.string().trim().min(2, "Store name is required.").max(100),
  description: z.string().trim().min(10, "Store description must be at least 10 characters.").max(500),
  phone: z.string().trim().min(8).max(20),
  address: z.string().trim().min(5).max(200),
  city: z.string().trim().min(2).max(60),
  pincode: z.string().trim().regex(/^\d{6}$/, "Valid 6-digit pincode required."),
  isOpen: z.boolean(),
  deliveryAvailable: z.boolean(),
  scheduledDeliveryAvailable: z.boolean(),
  minimumOrderRupees: z.coerce.number().min(0).max(10000),
  deliveryFeeRupees: z.coerce.number().min(0).max(1000),
  freeDeliveryThresholdRupees: z.coerce.number().min(0).max(50000),
  deliveryRangeKm: z.coerce.number().int().min(1).max(50),
  preparationMinutes: z.coerce.number().int().min(5).max(180),
  logo: z.string().trim().optional(),
  coverImage: z.string().trim().optional(),
});

export const deliveryCompleteSchema = z.object({
  deliveryCode: z
    .string()
    .trim()
    .regex(/^\d{4}$/, "Enter the 4-digit delivery confirmation code."),
});

export const adminShopStatusSchema = z.object({
  approvalStatus: z.enum(["PENDING", "APPROVED", "REJECTED", "SUSPENDED"]).optional(),
  isActive: z.boolean().optional(),
  reason: z.string().trim().max(200).optional(),
});

export const adminUserStatusSchema = z.object({
  isActive: z.boolean(),
  reason: z.string().trim().max(200).optional(),
});
