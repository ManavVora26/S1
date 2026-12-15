import type { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

export const DEMO_ACCOUNTS = [
  {
    role: "CUSTOMER" as const,
    name: "Aarav Shah",
    email: "customer@demo.local",
    phone: "+919876543210",
    passwordPlain: process.env.SEED_PASSWORD_CUSTOMER || "Customer@123",
  },
  {
    role: "MERCHANT" as const,
    name: "Kiran Patel",
    email: "merchant@demo.local",
    phone: "+919876543211",
    passwordPlain: process.env.SEED_PASSWORD_MERCHANT || "Merchant@123",
  },
  {
    role: "DELIVERY_PARTNER" as const,
    name: "Rakesh Parmar",
    email: "delivery@demo.local",
    phone: "+919876543212",
    passwordPlain: process.env.SEED_PASSWORD_DELIVERY || "Delivery@123",
  },
  {
    role: "ADMIN" as const,
    name: "Meera Desai",
    email: "admin@demo.local",
    phone: "+919876543213",
    passwordPlain: process.env.SEED_PASSWORD_ADMIN || "Admin@123",
  },
];

const CATEGORIES = [
  {
    slug: "grocery",
    nameEn: "Grocery",
    nameHi: "किराना",
    nameGu: "કરિયાણું",
    description: "Daily staples, grains, dairy, cooking oil, and pantry basics.",
    iconName: "ShoppingBasket",
    sortOrder: 1,
  },
  {
    slug: "stationery",
    nameEn: "Stationery",
    nameHi: "स्टेशनरी",
    nameGu: "સ્ટેશનરી",
    description: "Notebooks, pens, school supplies, and office essentials.",
    iconName: "PenTool",
    sortOrder: 2,
  },
  {
    slug: "home-essentials",
    nameEn: "Home Essentials",
    nameHi: "घरेलू सामान",
    nameGu: "ઘરગથ્થુ વસ્તુઓ",
    description: "Cleaning liquids, detergents, batteries, and utility items.",
    iconName: "Home",
    sortOrder: 3,
  },
  {
    slug: "personal-care",
    nameEn: "Personal Care",
    nameHi: "पर्सनल केयर",
    nameGu: "પર્સનલ કેર",
    description: "Soaps, oral care, hair oil, and daily hygiene.",
    iconName: "Sparkles",
    sortOrder: 4,
  },
  {
    slug: "snacks",
    nameEn: "Snacks",
    nameHi: "स्नैक्स",
    nameGu: "નાસ્તો",
    description: "Wafers, biscuits, namkeen, and evening tea-time snacks.",
    iconName: "Cookie",
    sortOrder: 5,
  },
  {
    slug: "beverages",
    nameEn: "Beverages",
    nameHi: "पेय पदार्थ",
    nameGu: "પીણાં",
    description: "Tea leaves, coffee, buttermilk, and refreshing drinks.",
    iconName: "Coffee",
    sortOrder: 6,
  },
];

interface SeedProductSpec {
  categorySlug: string;
  name: string;
  slug: string;
  description: string;
  image: string;
  sku: string;
  pricePaise: number;
  originalPricePaise?: number;
  stock: number;
  unit: string;
  isFeatured?: boolean;
}

const DEMO_PRODUCTS: SeedProductSpec[] = [
  // Grocery
  {
    categorySlug: "grocery",
    name: "Amul Taaza Toned Milk",
    slug: "amul-taaza-milk",
    description: "Fresh pasteurized toned milk pouch for daily tea, coffee, and kitchen use.",
    image: "/images/products/amul-taaza-milk.svg",
    sku: "NDS-GRC-001",
    pricePaise: 2800,
    stock: 48,
    unit: "500 ml",
    isFeatured: true,
  },
  {
    categorySlug: "grocery",
    name: "Aashirvaad Shudh Chakki Atta",
    slug: "aashirvaad-atta-5kg",
    description: "100% whole wheat chakki-ground atta for soft rotis and parathas.",
    image: "/images/products/aashirvaad-atta-5kg.svg",
    sku: "NDS-GRC-002",
    pricePaise: 24500,
    originalPricePaise: 26500,
    stock: 22,
    unit: "5 kg",
    isFeatured: true,
  },
  {
    categorySlug: "grocery",
    name: "Fortune Sunlite Refined Sunflower Oil",
    slug: "fortune-sunlite-oil",
    description: "Light, vitamin-enriched refined sunflower cooking oil pouch.",
    image: "/images/products/fortune-sunlite-oil.svg",
    sku: "NDS-GRC-003",
    pricePaise: 14500,
    stock: 30,
    unit: "1 L",
    isFeatured: true,
  },
  {
    categorySlug: "grocery",
    name: "Tata Salt Vacuum Evaporated Iodised",
    slug: "tata-salt-1kg",
    description: "Pure vacuum-evaporated iodised kitchen salt.",
    image: "/images/products/tata-salt-1kg.svg",
    sku: "NDS-GRC-004",
    pricePaise: 2800,
    stock: 60,
    unit: "1 kg",
  },
  {
    categorySlug: "grocery",
    name: "Daawat Rozana Gold Basmati Rice",
    slug: "daawat-basmati-rice",
    description: "Aged everyday basmati rice with slender grains for pulao and khichdi.",
    image: "/images/products/daawat-basmati-rice.svg",
    sku: "NDS-GRC-005",
    pricePaise: 11200,
    originalPricePaise: 12500,
    stock: 18,
    unit: "1 kg",
  },
  {
    categorySlug: "grocery",
    name: "Desi Unpolished Toor Dal",
    slug: "toor-dal-1kg",
    description: "Naturally cleaned, unpolished Gujarati-style toor dal.",
    image: "/images/products/toor-dal-1kg.svg",
    sku: "NDS-GRC-006",
    pricePaise: 16800,
    stock: 26,
    unit: "1 kg",
  },
  {
    categorySlug: "grocery",
    name: "Sulphur-Free Fine Crystal Sugar",
    slug: "sugar-1kg",
    description: "Clean, hygienic fine crystal sugar packed locally.",
    image: "/images/products/sugar-1kg.svg",
    sku: "NDS-GRC-007",
    pricePaise: 4800,
    stock: 40,
    unit: "1 kg",
  },
  // Stationery
  {
    categorySlug: "stationery",
    name: "Classmate Single Line Notebook",
    slug: "classmate-notebook",
    description: "172 ruled pages with smooth, bright paper for school and office notes.",
    image: "/images/products/classmate-notebook.svg",
    sku: "NDS-STN-001",
    pricePaise: 5500,
    stock: 45,
    unit: "172 Pages",
    isFeatured: true,
  },
  {
    categorySlug: "stationery",
    name: "Reynolds Trimax Blue Gel Pen Set",
    slug: "reynolds-ball-pens",
    description: "Smooth waterproof ink roller gel pens, pack of 5.",
    image: "/images/products/reynolds-ball-pens.svg",
    sku: "NDS-STN-002",
    pricePaise: 24000,
    stock: 16,
    unit: "Pack of 5",
  },
  {
    categorySlug: "stationery",
    name: "Apsara Platinum Extra Dark Pencils",
    slug: "apsara-pencils-box",
    description: "10 graphite pencils with free sharpener and non-dust eraser.",
    image: "/images/products/apsara-pencils-box.svg",
    sku: "NDS-STN-003",
    pricePaise: 6000,
    stock: 28,
    unit: "Box of 10",
  },
  {
    categorySlug: "stationery",
    name: "Fevicol MR White Craft Adhesive",
    slug: "fevicol-mr-100g",
    description: "Non-toxic squeeze bottle adhesive for paper, cardboard, and school projects.",
    image: "/images/products/fevicol-mr-100g.svg",
    sku: "NDS-STN-004",
    pricePaise: 4500,
    stock: 20,
    unit: "100 g",
  },
  {
    categorySlug: "stationery",
    name: "Post-it Yellow Sticky Notes Cube",
    slug: "sticky-notes-pack",
    description: "Self-stick reminder pads for desks and study tables.",
    image: "/images/products/sticky-notes-pack.svg",
    sku: "NDS-STN-005",
    pricePaise: 8500,
    stock: 4, // intentional low-stock demo item
    unit: "400 Sheets",
  },
  // Home Essentials
  {
    categorySlug: "home-essentials",
    name: "Vim Lemon Dishwash Gel",
    slug: "vim-dishwash-gel",
    description: "Concentrated lemon grease-cutting dishwash liquid bottle.",
    image: "/images/products/vim-dishwash-gel.svg",
    sku: "NDS-HOM-001",
    pricePaise: 10900,
    stock: 25,
    unit: "500 ml",
    isFeatured: true,
  },
  {
    categorySlug: "home-essentials",
    name: "Surf Excel Easy Wash Detergent",
    slug: "surf-excel-1kg",
    description: "Tough stain removal detergent powder for bucket and machine wash.",
    image: "/images/products/surf-excel-1kg.svg",
    sku: "NDS-HOM-002",
    pricePaise: 13200,
    originalPricePaise: 14500,
    stock: 19,
    unit: "1 kg",
  },
  {
    categorySlug: "home-essentials",
    name: "Harpic Power Plus Disinfectant",
    slug: "harpic-power-500ml",
    description: "Thick liquid toilet cleaner for 99.9% germ removal.",
    image: "/images/products/harpic-power-500ml.svg",
    sku: "NDS-HOM-003",
    pricePaise: 9900,
    stock: 17,
    unit: "500 ml",
  },
  {
    categorySlug: "home-essentials",
    name: "Duracell Alkaline AA Batteries",
    slug: "duracell-aa-4pack",
    description: "Long-lasting AA cells for remotes, wall clocks, and trimmers.",
    image: "/images/products/duracell-aa-4pack.svg",
    sku: "NDS-HOM-004",
    pricePaise: 16000,
    stock: 14,
    unit: "Pack of 4",
  },
  {
    categorySlug: "home-essentials",
    name: "Good Knight Gold Flash Liquid Refill",
    slug: "good-knight-refill",
    description: "Dual-mode mosquito repellent liquid vapouriser refill.",
    image: "/images/products/good-knight-refill.svg",
    sku: "NDS-HOM-005",
    pricePaise: 8200,
    stock: 3, // low-stock demo item
    unit: "45 ml",
  },
  // Personal Care
  {
    categorySlug: "personal-care",
    name: "Dettol Original Bathing Soap Multipack",
    slug: "dettol-soap-pack",
    description: "Trusted germ-protection bathing soap value pack of 3.",
    image: "/images/products/dettol-soap-pack.svg",
    sku: "NDS-PRC-001",
    pricePaise: 11800,
    originalPricePaise: 13000,
    stock: 24,
    unit: "3 x 125 g",
  },
  {
    categorySlug: "personal-care",
    name: "Colgate Strong Teeth Toothpaste",
    slug: "colgate-strong-teeth",
    description: "Calcium-boost toothpaste for daily cavity protection.",
    image: "/images/products/colgate-strong-teeth.svg",
    sku: "NDS-PRC-002",
    pricePaise: 10500,
    stock: 34,
    unit: "200 g",
  },
  {
    categorySlug: "personal-care",
    name: "Parachute 100% Pure Coconut Oil",
    slug: "parachute-coconut-oil",
    description: "Pure cold-pressed coconut hair and skin nourishment oil.",
    image: "/images/products/parachute-coconut-oil.svg",
    sku: "NDS-PRC-003",
    pricePaise: 12000,
    stock: 21,
    unit: "250 ml",
  },
  {
    categorySlug: "personal-care",
    name: "Dove Hair Fall Rescue Shampoo",
    slug: "dove-cream-shampoo",
    description: "Nourishing moisture shampoo for dry and fragile hair.",
    image: "/images/products/dove-cream-shampoo.svg",
    sku: "NDS-PRC-004",
    pricePaise: 16500,
    stock: 12,
    unit: "180 ml",
  },
  // Snacks
  {
    categorySlug: "snacks",
    name: "Balaji Masala Masti Wafers",
    slug: "balaji-masala-wafer",
    description: "Crispy Gujarati-favourite spiced potato wafers family pack.",
    image: "/images/products/balaji-masala-wafer.svg",
    sku: "NDS-SNK-001",
    pricePaise: 3000,
    stock: 55,
    unit: "135 g",
    isFeatured: true,
  },
  {
    categorySlug: "snacks",
    name: "Parle-G Gold Biscuits Family Pack",
    slug: "parle-g-family-pack",
    description: "Classic glucose tea biscuits rich in wheat and milk.",
    image: "/images/products/parle-g-family-pack.svg",
    sku: "NDS-SNK-002",
    pricePaise: 9000,
    stock: 38,
    unit: "800 g",
  },
  {
    categorySlug: "snacks",
    name: "Haldiram Bikaneri Bhujia Sev",
    slug: "haldiram-bhujia",
    description: "Authentic moth-bean crispy namkeen for tea-time and chaat.",
    image: "/images/products/haldiram-bhujia.svg",
    sku: "NDS-SNK-003",
    pricePaise: 10500,
    stock: 29,
    unit: "400 g",
  },
  // Beverages
  {
    categorySlug: "beverages",
    name: "Tata Tea Gold Assam Blend",
    slug: "tata-tea-gold-250g",
    description: "Rich Assam CTC tea with 15% gently rolled long leaves.",
    image: "/images/products/tata-tea-gold-250g.svg",
    sku: "NDS-BEV-001",
    pricePaise: 14000,
    stock: 27,
    unit: "250 g",
    isFeatured: true,
  },
  {
    categorySlug: "beverages",
    name: "Nescafe Classic Instant Coffee Jar",
    slug: "nescafe-classic-50g",
    description: "100% pure coffee granules in a resealable glass jar.",
    image: "/images/products/nescafe-classic-50g.svg",
    sku: "NDS-BEV-002",
    pricePaise: 17500,
    stock: 15,
    unit: "50 g",
  },
  {
    categorySlug: "beverages",
    name: "Amul Masti Spiced Buttermilk",
    slug: "amul-masti-buttermilk",
    description: "Refreshing jeera and mint spiced chaas tetrapack.",
    image: "/images/products/amul-masti-buttermilk.svg",
    sku: "NDS-BEV-003",
    pricePaise: 1500,
    stock: 64,
    unit: "200 ml",
  },
  {
    categorySlug: "beverages",
    name: "Paper Boat Aamras Mango Drink",
    slug: "paperboat-aamras",
    description: "Traditional Alphonso-style mango drink with no added preservatives.",
    image: "/images/products/paperboat-aamras.svg",
    sku: "NDS-BEV-004",
    pricePaise: 3000,
    stock: 32,
    unit: "250 ml",
  },
];

export async function seedDemoDatabase(prisma: PrismaClient, actorAdminId?: string) {
  // 1. Clean existing transactional & demo entities in dependency-safe order
  await prisma.auditLog.deleteMany({});
  await prisma.notification.deleteMany({});
  await prisma.review.deleteMany({});
  await prisma.payment.deleteMany({});
  await prisma.delivery.deleteMany({});
  await prisma.orderStatusHistory.deleteMany({});
  await prisma.orderItem.deleteMany({});
  await prisma.order.deleteMany({});
  await prisma.cartItem.deleteMany({});
  await prisma.cart.deleteMany({});
  await prisma.inventoryMovement.deleteMany({});
  await prisma.inventory.deleteMany({});
  await prisma.product.deleteMany({});
  await prisma.category.deleteMany({});
  await prisma.address.deleteMany({});
  await prisma.shop.deleteMany({});
  await prisma.deliveryPartner.deleteMany({});
  await prisma.merchant.deleteMany({});
  await prisma.customerProfile.deleteMany({});
  await prisma.user.deleteMany({});

  // 2. Create demo users with hashed passwords
  const passwordHashes = await Promise.all(
    DEMO_ACCOUNTS.map((acc) => bcrypt.hash(acc.passwordPlain, 10))
  );

  const createdUsers: Record<string, { id: string; name: string; email: string; phone: string }> = {};

  for (let i = 0; i < DEMO_ACCOUNTS.length; i++) {
    const acc = DEMO_ACCOUNTS[i];
    const user = await prisma.user.create({
      data: {
        name: acc.name,
        email: acc.email,
        phone: acc.phone,
        passwordHash: passwordHashes[i],
        role: acc.role,
        preferredLanguage: "EN",
        isActive: true,
      },
    });
    createdUsers[acc.role] = user;
  }

  const customerUser = createdUsers.CUSTOMER;
  const merchantUser = createdUsers.MERCHANT;
  const deliveryUser = createdUsers.DELIVERY_PARTNER;
  const adminUser = createdUsers.ADMIN;

  // 3. Customer profile & addresses (Surendranagar, Gujarat)
  const primaryAddress = await prisma.address.create({
    data: {
      userId: customerUser.id,
      label: "Home",
      recipientName: "Aarav Shah",
      phone: "+919876543210",
      addressLine1: "14 Shantinagar Society, Joravarnagar Main Road",
      landmark: "Near Bus Stand Circle",
      city: "Surendranagar",
      state: "Gujarat",
      pincode: "363020",
      latitude: 22.7196,
      longitude: 71.6377,
      isDefault: true,
    },
  });

  await prisma.address.create({
    data: {
      userId: customerUser.id,
      label: "Office",
      recipientName: "Aarav Shah",
      phone: "+919876543210",
      addressLine1: "2nd Floor, Commerce Point, Station Road",
      landmark: "Opposite Milan Cinema",
      city: "Surendranagar",
      state: "Gujarat",
      pincode: "363001",
      latitude: 22.7284,
      longitude: 71.6311,
      isDefault: false,
    },
  });

  await prisma.customerProfile.create({
    data: {
      userId: customerUser.id,
      defaultAddressId: primaryAddress.id,
      demoCity: "Surendranagar",
      demoState: "Gujarat",
    },
  });

  // 4. Merchant & Demo Shop
  const merchant = await prisma.merchant.create({
    data: {
      userId: merchantUser.id,
      businessName: "Patel Neighbourhood Retail",
      legalName: "Patel General & Provision Store",
      gstin: "24DEMOP0000A1Z5",
      verificationStatus: "APPROVED",
      approvedAt: new Date(),
      isActive: true,
    },
  });

  const shop = await prisma.shop.create({
    data: {
      merchantId: merchant.id,
      name: "Neighbourhood Demo Store",
      slug: "neighbourhood-demo-store",
      description:
        "Trusted local kirana, stationery, home care, and daily-needs store serving Surendranagar families with direct shop pricing and flexible delivery.",
      logo: "/images/shop/demo-store-logo.svg",
      coverImage: "/images/shop/demo-store-cover.svg",
      phone: "+91 98765 43211",
      address: "Shop 4, Ground Floor, Milan Complex, Main Bazaar Road",
      city: "Surendranagar",
      state: "Gujarat",
      pincode: "363001",
      latitude: 22.7279,
      longitude: 71.6352,
      openingHours: {
        monday: "08:00 - 21:30",
        tuesday: "08:00 - 21:30",
        wednesday: "08:00 - 21:30",
        thursday: "08:00 - 21:30",
        friday: "08:00 - 21:30",
        saturday: "08:00 - 22:00",
        sunday: "09:00 - 20:00",
      },
      isOpen: true,
      isActive: true,
      approvalStatus: "APPROVED",
      minimumOrderPaise: 9900, // ₹99
      deliveryFeePaise: 2500, // ₹25
      freeDeliveryThresholdPaise: 49900, // ₹499
      deliveryRangeKm: 5,
      deliveryAvailable: true,
      scheduledDeliveryAvailable: true,
      preparationMinutes: 20,
      categoriesSummary:
        "Grocery, Stationery, Home Essentials, Personal Care, Snacks, Beverages",
    },
  });

  // 5. Delivery Partner
  const deliveryPartner = await prisma.deliveryPartner.create({
    data: {
      userId: deliveryUser.id,
      vehicleType: "Two-Wheeler (Scooter)",
      vehicleNumber: "GJ-13-DM-4021",
      serviceArea: "Surendranagar & Joravarnagar",
      verificationStatus: "APPROVED",
      isOnline: true,
      isActive: true,
    },
  });

  // 6. Categories
  const categoryMap: Record<string, string> = {};
  for (const cat of CATEGORIES) {
    const created = await prisma.category.create({ data: cat });
    categoryMap[cat.slug] = created.id;
  }

  // 7. Products & Inventory
  const productMap: Record<string, { id: string; name: string; image: string; unit: string; pricePaise: number }> = {};
  for (const p of DEMO_PRODUCTS) {
    const createdProduct = await prisma.product.create({
      data: {
        shopId: shop.id,
        categoryId: categoryMap[p.categorySlug],
        name: p.name,
        slug: p.slug,
        description: p.description,
        image: p.image,
        sku: p.sku,
        pricePaise: p.pricePaise,
        originalPricePaise: p.originalPricePaise ?? null,
        stock: p.stock,
        unit: p.unit,
        isAvailable: p.stock > 0,
        isActive: true,
        isFeatured: p.isFeatured ?? false,
      },
    });

    const inv = await prisma.inventory.create({
      data: {
        productId: createdProduct.id,
        quantityAvailable: p.stock,
        quantityReserved: 0,
        lowStockThreshold: 5,
      },
    });

    await prisma.inventoryMovement.create({
      data: {
        inventoryId: inv.id,
        change: p.stock,
        reason: "DEMO_SEED_OPENING_STOCK",
      },
    });

    productMap[p.slug] = createdProduct;
  }

  // 8. Platform Settings (upsert so admin settings persist across resets)
  await prisma.platformSetting.upsert({
    where: { key: "delivery_pricing" },
    update: {},
    create: {
      key: "delivery_pricing",
      value: {
        baseDeliveryFeePaise: 2500,
        defaultMinimumOrderPaise: 9900,
        freeDeliveryThresholdPaise: 49900,
        demoNotice: "Sample pilot pricing for Surendranagar demonstration.",
      },
      description: "Configurable demo delivery fee and free-delivery threshold",
    },
  });

  await prisma.platformSetting.upsert({
    where: { key: "platform_profile" },
    update: {},
    create: {
      key: "platform_profile",
      value: {
        brandName: "Gen-Vyapar",
        tagline: "Your neighbourhood. Your shops. One network.",
        pilotCity: "Surendranagar, Gujarat",
        languages: ["EN", "HI", "GU"],
      },
      description: "Platform identity and active pilot configuration",
    },
  });

  // 9. Historical demo orders so dashboards look realistic from first launch
  const addressSnapshot = {
    label: primaryAddress.label,
    recipientName: primaryAddress.recipientName,
    phone: primaryAddress.phone,
    addressLine1: primaryAddress.addressLine1,
    landmark: primaryAddress.landmark,
    city: primaryAddress.city,
    state: primaryAddress.state,
    pincode: primaryAddress.pincode,
  };

  const shopSnapshot = {
    id: shop.id,
    name: shop.name,
    slug: shop.slug,
    address: shop.address,
    city: shop.city,
    pincode: shop.pincode,
    phone: shop.phone,
  };

  // Order 1: Completed / Delivered historical order
  const pMilk = productMap["amul-taaza-milk"];
  const pAtta = productMap["aashirvaad-atta-5kg"];
  const pTea = productMap["tata-tea-gold-250g"];
  const sub1 = pMilk.pricePaise * 2 + pAtta.pricePaise + pTea.pricePaise; // 56 + 245 + 140 = 441 INR = 44100 paise
  const fee1 = 2500;
  const tot1 = sub1 + fee1;

  const order1CreatedAt = new Date(Date.now() - 1000 * 60 * 60 * 22); // ~22h ago
  const order1 = await prisma.order.create({
    data: {
      orderNumber: "GV-2026-1001",
      customerId: customerUser.id,
      shopId: shop.id,
      deliveryPartnerId: deliveryPartner.id,
      deliveryAddressId: primaryAddress.id,
      addressSnapshot,
      shopSnapshot,
      subtotalPaise: sub1,
      deliveryFeePaise: fee1,
      discountPaise: 0,
      totalPaise: tot1,
      paymentMethod: "DEMO_UPI",
      paymentStatus: "PAID",
      orderStatus: "DELIVERED",
      deliveryType: "IMMEDIATE",
      deliveryCode: "4821",
      customerNote: "Demo historical order (delivered)",
      createdAt: order1CreatedAt,
      updatedAt: new Date(order1CreatedAt.getTime() + 1000 * 60 * 42),
      items: {
        create: [
          {
            productId: pMilk.id,
            productNameSnapshot: pMilk.name,
            productImageSnapshot: pMilk.image,
            unitSnapshot: pMilk.unit,
            unitPricePaise: pMilk.pricePaise,
            quantity: 2,
            lineTotalPaise: pMilk.pricePaise * 2,
          },
          {
            productId: pAtta.id,
            productNameSnapshot: pAtta.name,
            productImageSnapshot: pAtta.image,
            unitSnapshot: pAtta.unit,
            unitPricePaise: pAtta.pricePaise,
            quantity: 1,
            lineTotalPaise: pAtta.pricePaise,
          },
          {
            productId: pTea.id,
            productNameSnapshot: pTea.name,
            productImageSnapshot: pTea.image,
            unitSnapshot: pTea.unit,
            unitPricePaise: pTea.pricePaise,
            quantity: 1,
            lineTotalPaise: pTea.pricePaise,
          },
        ],
      },
      statusHistory: {
        create: [
          { previousStatus: null, newStatus: "PENDING", changedByUserId: customerUser.id, reason: "Demo order placed", createdAt: order1CreatedAt },
          { previousStatus: "PENDING", newStatus: "ACCEPTED", changedByUserId: merchantUser.id, createdAt: new Date(order1CreatedAt.getTime() + 1000 * 60 * 3) },
          { previousStatus: "ACCEPTED", newStatus: "PREPARING", changedByUserId: merchantUser.id, createdAt: new Date(order1CreatedAt.getTime() + 1000 * 60 * 8) },
          { previousStatus: "PREPARING", newStatus: "READY_FOR_PICKUP", changedByUserId: merchantUser.id, createdAt: new Date(order1CreatedAt.getTime() + 1000 * 60 * 16) },
          { previousStatus: "READY_FOR_PICKUP", newStatus: "DELIVERY_ASSIGNED", changedByUserId: deliveryUser.id, createdAt: new Date(order1CreatedAt.getTime() + 1000 * 60 * 19) },
          { previousStatus: "DELIVERY_ASSIGNED", newStatus: "PICKED_UP", changedByUserId: deliveryUser.id, createdAt: new Date(order1CreatedAt.getTime() + 1000 * 60 * 26) },
          { previousStatus: "PICKED_UP", newStatus: "OUT_FOR_DELIVERY", changedByUserId: deliveryUser.id, createdAt: new Date(order1CreatedAt.getTime() + 1000 * 60 * 29) },
          { previousStatus: "OUT_FOR_DELIVERY", newStatus: "DELIVERED", changedByUserId: deliveryUser.id, reason: "Verified with delivery code", createdAt: new Date(order1CreatedAt.getTime() + 1000 * 60 * 42) },
        ],
      },
      delivery: {
        create: {
          deliveryPartnerId: deliveryPartner.id,
          status: "DELIVERED",
          acceptedAt: new Date(order1CreatedAt.getTime() + 1000 * 60 * 19),
          pickupTime: new Date(order1CreatedAt.getTime() + 1000 * 60 * 26),
          outForDeliveryAt: new Date(order1CreatedAt.getTime() + 1000 * 60 * 29),
          deliveredAt: new Date(order1CreatedAt.getTime() + 1000 * 60 * 42),
          deliveryFeePaise: fee1,
          confirmationStatus: "VERIFIED_BY_CODE",
        },
      },
      payments: {
        create: {
          amountPaise: tot1,
          method: "DEMO_UPI",
          status: "PAID",
          transactionReference: "DEMO-UPI-1001",
          isDemo: true,
        },
      },
    },
  });

  await prisma.review.create({
    data: {
      orderId: order1.id,
      customerId: customerUser.id,
      shopId: shop.id,
      rating: 5,
      comment: "Fresh milk and neatly packed groceries delivered on time.",
    },
  });

  // Order 2: READY_FOR_PICKUP (so Delivery Partner immediately sees an eligible pickup request)
  const pWafers = productMap["balaji-masala-wafer"];
  const pBook = productMap["classmate-notebook"];
  const pChaas = productMap["amul-masti-buttermilk"];
  const sub2 = pWafers.pricePaise * 2 + pBook.pricePaise * 2 + pChaas.pricePaise * 2; // 60 + 110 + 30 = 200 INR = 20000 paise
  const fee2 = 2500;
  const tot2 = sub2 + fee2;
  const order2CreatedAt = new Date(Date.now() - 1000 * 60 * 35);

  await prisma.order.create({
    data: {
      orderNumber: "GV-2026-1002",
      customerId: customerUser.id,
      shopId: shop.id,
      deliveryAddressId: primaryAddress.id,
      addressSnapshot,
      shopSnapshot,
      subtotalPaise: sub2,
      deliveryFeePaise: fee2,
      discountPaise: 0,
      totalPaise: tot2,
      paymentMethod: "COD",
      paymentStatus: "CASH_ON_DELIVERY",
      orderStatus: "READY_FOR_PICKUP",
      deliveryType: "IMMEDIATE",
      deliveryCode: "7394",
      customerNote: "Demo order ready for delivery partner pickup",
      createdAt: order2CreatedAt,
      items: {
        create: [
          {
            productId: pWafers.id,
            productNameSnapshot: pWafers.name,
            productImageSnapshot: pWafers.image,
            unitSnapshot: pWafers.unit,
            unitPricePaise: pWafers.pricePaise,
            quantity: 2,
            lineTotalPaise: pWafers.pricePaise * 2,
          },
          {
            productId: pBook.id,
            productNameSnapshot: pBook.name,
            productImageSnapshot: pBook.image,
            unitSnapshot: pBook.unit,
            unitPricePaise: pBook.pricePaise,
            quantity: 2,
            lineTotalPaise: pBook.pricePaise * 2,
          },
          {
            productId: pChaas.id,
            productNameSnapshot: pChaas.name,
            productImageSnapshot: pChaas.image,
            unitSnapshot: pChaas.unit,
            unitPricePaise: pChaas.pricePaise,
            quantity: 2,
            lineTotalPaise: pChaas.pricePaise * 2,
          },
        ],
      },
      statusHistory: {
        create: [
          { previousStatus: null, newStatus: "PENDING", changedByUserId: customerUser.id, reason: "Demo order placed", createdAt: order2CreatedAt },
          { previousStatus: "PENDING", newStatus: "ACCEPTED", changedByUserId: merchantUser.id, createdAt: new Date(order2CreatedAt.getTime() + 1000 * 60 * 2) },
          { previousStatus: "ACCEPTED", newStatus: "PREPARING", changedByUserId: merchantUser.id, createdAt: new Date(order2CreatedAt.getTime() + 1000 * 60 * 6) },
          { previousStatus: "PREPARING", newStatus: "READY_FOR_PICKUP", changedByUserId: merchantUser.id, createdAt: new Date(order2CreatedAt.getTime() + 1000 * 60 * 14) },
        ],
      },
      payments: {
        create: {
          amountPaise: tot2,
          method: "COD",
          status: "CASH_ON_DELIVERY",
          transactionReference: "DEMO-COD-1002",
          isDemo: true,
        },
      },
    },
  });

  // Order 3: PENDING scheduled order (so Merchant immediately sees an incoming new order)
  const pOil = productMap["fortune-sunlite-oil"];
  const pSalt = productMap["tata-salt-1kg"];
  const pCoffee = productMap["nescafe-classic-50g"];
  const sub3 = pOil.pricePaise + pSalt.pricePaise + pCoffee.pricePaise; // 145 + 28 + 175 = 348 INR
  const fee3 = 2500;
  const tot3 = sub3 + fee3;
  const tomorrow = new Date(Date.now() + 1000 * 60 * 60 * 24).toISOString().slice(0, 10);

  await prisma.order.create({
    data: {
      orderNumber: "GV-2026-1003",
      customerId: customerUser.id,
      shopId: shop.id,
      deliveryAddressId: primaryAddress.id,
      addressSnapshot,
      shopSnapshot,
      subtotalPaise: sub3,
      deliveryFeePaise: fee3,
      discountPaise: 0,
      totalPaise: tot3,
      paymentMethod: "DEMO_ONLINE",
      paymentStatus: "PAID",
      orderStatus: "PENDING",
      deliveryType: "SCHEDULED",
      scheduledDate: tomorrow,
      scheduledSlot: "10:00 AM - 12:00 PM",
      deliveryCode: "5619",
      customerNote: "Demo scheduled morning order",
      items: {
        create: [
          {
            productId: pOil.id,
            productNameSnapshot: pOil.name,
            productImageSnapshot: pOil.image,
            unitSnapshot: pOil.unit,
            unitPricePaise: pOil.pricePaise,
            quantity: 1,
            lineTotalPaise: pOil.pricePaise,
          },
          {
            productId: pSalt.id,
            productNameSnapshot: pSalt.name,
            productImageSnapshot: pSalt.image,
            unitSnapshot: pSalt.unit,
            unitPricePaise: pSalt.pricePaise,
            quantity: 1,
            lineTotalPaise: pSalt.pricePaise,
          },
          {
            productId: pCoffee.id,
            productNameSnapshot: pCoffee.name,
            productImageSnapshot: pCoffee.image,
            unitSnapshot: pCoffee.unit,
            unitPricePaise: pCoffee.pricePaise,
            quantity: 1,
            lineTotalPaise: pCoffee.pricePaise,
          },
        ],
      },
      statusHistory: {
        create: [
          { previousStatus: null, newStatus: "PENDING", changedByUserId: customerUser.id, reason: "Demo scheduled order placed" },
        ],
      },
      payments: {
        create: {
          amountPaise: tot3,
          method: "DEMO_ONLINE",
          status: "PAID",
          transactionReference: "DEMO-ONLINE-1003",
          isDemo: true,
        },
      },
    },
  });

  // Notifications
  await prisma.notification.createMany({
    data: [
      {
        userId: merchantUser.id,
        title: "New Scheduled Order GV-2026-1003",
        message: `Aarav Shah placed a demo order for ₹${(tot3 / 100).toFixed(0)} (${tomorrow}, 10:00 AM - 12:00 PM).`,
        type: "ORDER_NEW",
        referenceId: "GV-2026-1003",
      },
      {
        userId: deliveryUser.id,
        title: "Pickup Ready at Neighbourhood Demo Store",
        message: "Order GV-2026-1002 is packed and eligible for pickup.",
        type: "DELIVERY_AVAILABLE",
        referenceId: "GV-2026-1002",
      },
    ],
  });

  await prisma.auditLog.create({
    data: {
      actorUserId: adminUser.id,
      action: actorAdminId ? "ADMIN_DEMO_RESET" : "SYSTEM_DEMO_SEED",
      entityType: "PLATFORM",
      entityId: "demo-seed",
      metadata: {
        shopSlug: shop.slug,
        productCount: DEMO_PRODUCTS.length,
        seededOrders: 3,
        ...(actorAdminId ? { triggeredByPreviousAdminId: actorAdminId } : {}),
      },
    },
  });

  return {
    usersCount: DEMO_ACCOUNTS.length,
    shopSlug: shop.slug,
    productsCount: DEMO_PRODUCTS.length,
    ordersCount: 3,
  };
}
