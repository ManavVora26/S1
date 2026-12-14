import React from "react";
import { requirePageUser } from "@/lib/auth/guards";
import { prisma } from "@/lib/db/prisma";
import { AdminPortalShell } from "@/components/admin/AdminPortalShell";
import { formatINR } from "@/lib/utils/format";

export const dynamic = "force-dynamic";

export default async function AdminProductsPage() {
  const user = await requirePageUser(["ADMIN"]);

  const [products, unreadNotifications] = await Promise.all([
    prisma.product.findMany({
      include: {
        shop: { select: { name: true } },
        category: { select: { nameEn: true } },
      },
      orderBy: { name: "asc" },
    }),
    prisma.notification.count({ where: { userId: user.id, isRead: false } }),
  ]);

  return (
    <AdminPortalShell userName={user.name} unreadNotifications={unreadNotifications}>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-[#101828] sm:text-3xl">
            Catalogue Oversight ({products.length})
          </h1>
          <p className="mt-1 text-sm text-[#667085]">
            All products listed across approved independent shops.
          </p>
        </div>

        <div className="rounded-xl border border-[#EAECF0] bg-white">
          <div tabIndex={0} role="region" aria-label="Platform products overview" className="gv-table-region">
            <table className="w-full border-collapse text-left text-sm">
              <thead className="border-b border-[#EAECF0] bg-[#F8FAFC] text-xs font-semibold text-[#667085]">
                <tr>
                  <th className="px-4 py-3">Product</th>
                  <th className="px-4 py-3">Shop</th>
                  <th className="px-4 py-3">Category</th>
                  <th className="px-4 py-3">SKU</th>
                  <th className="px-4 py-3">Price</th>
                  <th className="px-4 py-3">Stock</th>
                  <th className="px-4 py-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EAECF0]">
                {products.map((p) => (
                  <tr key={p.id} className="hover:bg-[#F8FAFC]">
                    <td className="px-4 py-3 font-semibold text-[#101828]">
                      {p.name}
                      <span className="block text-xs font-normal text-[#667085]">
                        {p.unit}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-xs text-[#344054]">{p.shop.name}</td>
                    <td className="px-4 py-3 text-xs text-[#475467]">{p.category.nameEn}</td>
                    <td className="px-4 py-3 font-mono text-xs text-[#475467]">{p.sku}</td>
                    <td className="px-4 py-3 font-semibold text-[#101828]">
                      {formatINR(p.pricePaise)}
                    </td>
                    <td className="px-4 py-3 font-semibold">{p.stock}</td>
                    <td className="px-4 py-3 text-xs">
                      {p.isActive && p.isAvailable ? (
                        <span className="rounded-full bg-[#ECFDF3] px-2.5 py-0.5 font-medium text-[#067647]">
                          Active
                        </span>
                      ) : (
                        <span className="rounded-full bg-[#FEF3F2] px-2.5 py-0.5 font-medium text-[#B42318]">
                          Unavailable
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </AdminPortalShell>
  );
}
