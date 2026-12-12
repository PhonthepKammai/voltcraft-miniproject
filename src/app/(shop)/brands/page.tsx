// app/brands/page.tsx
import Link from "next/link";
import { Award } from "lucide-react";
import { connectDB } from "@/server/db/connect";
import { Brand } from "@/server/models";
import { toBrandView } from "@/server/services/catalog/brand.mapper";

export default async function BrandsDirectoryPage() {
  await connectDB();

  const rows = await Brand.find({ isActive: true })
    .sort({ sortOrder: 1, name: 1 })
    .lean();

  const brands = rows.map(toBrandView);

  return (
    <main className="mx-auto max-w-6xl space-y-6 px-3 py-6 sm:px-4 sm:py-8">
      <div className="flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-ink">แบรนด์ทั้งหมด</h1>
          <p className="text-sm text-ink-muted">
            เลือกแบรนด์เครื่องใช้ไฟฟ้าเพื่อดูรายการสินค้าทั้งหมด
          </p>
        </div>
        <span className="text-xs font-medium text-ink-muted">
          {brands.length.toLocaleString()} แบรนด์
        </span>
      </div>

      {brands.length === 0 ? (
        <div className="rounded-2xl border border-line bg-surface p-8 text-center text-sm text-ink-muted">
          ยังไม่มีแบรนด์ที่เปิดใช้งานในขณะนี้
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 sm:gap-4">
          {brands.map((brand) => (
            <Link
              key={brand.id}
              href={`/brand/${encodeURIComponent(brand.slug || brand.name)}`}
              className="group flex flex-col items-center rounded-2xl border border-line bg-white p-4 text-center shadow-2xs transition-all hover:border-brand-300 hover:shadow-xs"
            >
              <div className="flex h-14 w-full items-center justify-center px-2">
                {brand.logo ? (
                  <img
                    src={brand.logo}
                    alt={brand.name}
                    className="max-h-full max-w-full object-contain transition-transform duration-200 group-hover:scale-105"
                  />
                ) : (
                  <div className="flex size-11 items-center justify-center rounded-xl bg-brand-50 text-brand">
                    <Award className="size-5" />
                  </div>
                )}
              </div>

              <span className="mt-2.5 line-clamp-1 text-sm font-semibold text-ink transition-colors group-hover:text-brand">
                {brand.name}
              </span>

              {brand.description && (
                <p className="mt-1 line-clamp-2 text-xs text-ink-muted">
                  {brand.description}
                </p>
              )}
            </Link>
          ))}
        </div>
      )}
    </main>
  );
}