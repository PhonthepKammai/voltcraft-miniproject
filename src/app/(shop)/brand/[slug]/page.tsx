// app/brand/[slug]/page.tsx
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Award, PackageSearch } from "lucide-react";
import { connectDB } from "@/server/db/connect";
import { Brand, Product } from "@/server/models"; // ปรับชื่อ model สินค้าให้ตรงกับโปรเจกต์
import { toBrandView } from "@/server/services/catalog/brand.mapper";
import { EmptyState } from "@/shared/ui/EmptyState";

type BrandProductsPageProps = {
  params: Promise<{ slug: string }>;
};

export default async function BrandProductsPage({
  params,
}: BrandProductsPageProps) {
    
  const { slug } = await params;
  const decodedSlug = decodeURIComponent(slug);

  await connectDB();

  const brandDoc = await Brand.findOne({
    slug: decodedSlug,
    isActive: true,
  }).lean();

  if (!brandDoc) {
    notFound();
  }

  const brand = toBrandView(brandDoc);

  // ปรับเงื่อนไข filter สินค้าให้ตรงกับ schema ของ Product (เช่น brandId หรือ brandSlug)
  const products = await Product.find({
    isActive: true,
    $or: [{ brandId: brandDoc._id }, { brandSlug: brand.slug }],
  })
    .sort({ createdAt: -1 })
    .lean();

  return (
    <main className="mx-auto max-w-6xl space-y-6 px-3 py-6 sm:px-4 sm:py-8">
      {/* Breadcrumb / Back */}
      <div className="flex items-center justify-between gap-3">
        <Link
          href="/brands"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-ink-muted transition-colors hover:text-ink"
        >
          <ArrowLeft className="size-4" />
          <span>กลับไปหน้ารวมแบรนด์</span>
        </Link>
      </div>

      {/* ส่วนหัวข้อมูลแบรนด์ */}
      <section className="rounded-2xl border border-line bg-surface p-5 shadow-xs sm:p-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-4">
            <div className="flex size-16 shrink-0 items-center justify-center rounded-2xl border border-line bg-white p-2.5">
              {brand.logo ? (
                <img
                  src={brand.logo}
                  alt={brand.name}
                  className="max-h-full max-w-full object-contain"
                />
              ) : (
                <Award className="size-7 text-brand" />
              )}
            </div>

            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-xl font-bold text-ink sm:text-2xl">
                  {brand.name}
                </h1>
                {brand.isFeatured && (
                  <span className="rounded-full bg-brand-50 px-2.5 py-0.5 text-xs font-semibold text-brand-700">
                    แบรนด์แนะนำ
                  </span>
                )}
              </div>
              {brand.description && (
                <p className="mt-1 text-sm text-ink-muted">
                  {brand.description}
                </p>
              )}
            </div>
          </div>

          <div className="rounded-xl border border-line bg-white px-4 py-2.5 text-sm font-semibold text-ink">
            พบสินค้า {products.length.toLocaleString()} รายการ
          </div>
        </div>
      </section>

      {/* รายการสินค้าของแบรนด์ */}
      <section className="space-y-3">
        <h2 className="text-base font-bold text-ink sm:text-lg">
          สินค้าจากแบรนด์ {brand.name}
        </h2>

        {products.length === 0 ? (
        <section className="rounded-2xl border border-line bg-surface p-5 shadow-xs h-full sm:p-6">
          <EmptyState
            preset="empty"
          />
        </section>

        ) : (
        //   <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 sm:gap-4">
        //     {products.map((item) => {
        //       const id = String(item._id);
        //       const title = String(item.name ?? item.title ?? "สินค้า");
        //       const slugValue = String(item.slug ?? id);
        //       const price =
        //         typeof item.price === "number" ? item.price : undefined;
        //       const image =
        //         Array.isArray(item.images) && item.images[0]
        //           ? String(item.images[0])
        //           : typeof item.image === "string"
        //             ? item.image
        //             : "";

        //       return (
        //         <Link
        //           key={id}
        //           href={`/products/${encodeURIComponent(slugValue)}`}
        //           className="group flex flex-col overflow-hidden rounded-2xl border border-line bg-white shadow-2xs transition-all hover:border-brand-300 hover:shadow-xs"
        //         >
        //           <div className="flex aspect-square items-center justify-center bg-canvas p-4">
        //             {image ? (
        //               <img
        //                 src={image}
        //                 alt={title}
        //                 className="max-h-full max-w-full object-contain transition-transform duration-200 group-hover:scale-105"
        //               />
        //             ) : (
        //               <span className="text-xs text-ink-muted">ไม่มีรูปภาพ</span>
        //             )}
        //           </div>

        //           <div className="flex flex-1 flex-col justify-between p-3.5">
        //             <h3 className="line-clamp-2 text-sm font-semibold text-ink transition-colors group-hover:text-brand">
        //               {title}
        //             </h3>

        //             {typeof price === "number" && (
        //               <p className="mt-2 text-sm font-bold text-brand">
        //                 ฿{price.toLocaleString()}
        //               </p>
        //             )}
        //           </div>
        //         </Link>
        //       );
        //     })}
        //   </div>
        null
        )}
      </section>
    </main>
  );
}