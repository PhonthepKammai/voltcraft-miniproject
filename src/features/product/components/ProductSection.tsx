"use client";

import React, { useState, useMemo } from "react";
import Link from "next/link";
import { ChevronRight, PackageSearch, Sparkles } from "lucide-react";
import { ProductCard, StorefrontProduct } from "./ProductCard";
import { StorefrontProductModal } from "./StorefrontProductModal";

type ProductTabKey = "recommended" | "bestseller" | "new" | "discount";

const PRODUCT_TABS: { key: ProductTabKey; label: string }[] = [
  { key: "recommended", label: "สินค้าแนะนำ" },
  { key: "bestseller", label: "ขายดี" },
  { key: "new", label: "มาใหม่" },
  { key: "discount", label: "ราคาพิเศษ" },
];

export const DEFAULT_STOREFRONT_PRODUCTS: StorefrontProduct[] = [
  {
    _id: "prod_1",
    sku: "VC-AC-12K",
    name: "แอร์ติดผนัง Daikin Inverter 12,000 BTU รุ่น FTKQ12YV2S",
    slug: "daikin-inverter-12000-btu",
    price: 15900,
    originalPrice: 18900,
    images: [],
    attributes: [{ key: "ขนาดห้อง", value: "14-18 ตร.ม." }],
    brandName: "Daikin",
    categoryName: "เครื่องปรับอากาศ",
    ratingAvg: 4.9,
    ratingCount: 42,
    stock: 15,
    isBestSeller: true,
  },
  {
    _id: "prod_2",
    sku: "VC-FR-2D92",
    name: "ตู้เย็น 2 ประตู Mitsubishi Electric 9.2 คิว ระบบ Inverter",
    slug: "mitsubishi-fridge-92q",
    price: 9490,
    originalPrice: 11500,
    images: [],
    attributes: [{ key: "ความจุ", value: "260 ลิตร / 9.2 คิว" }],
    brandName: "Mitsubishi Electric",
    categoryName: "ตู้เย็น",
    ratingAvg: 4.8,
    ratingCount: 31,
    stock: 9,
    isBestSeller: true,
  },
  {
    _id: "prod_3",
    sku: "VC-WM-10KG",
    name: "เครื่องซักผ้าฝาหน้า LG AI DD 10 กก. ซักอบในตัว",
    slug: "lg-front-load-washer-10kg",
    price: 14500,
    images: [],
    attributes: [{ key: "ความจุซัก", value: "10 กิโลกรัม" }],
    brandName: "LG",
    categoryName: "เครื่องซักผ้า",
    ratingAvg: 4.7,
    ratingCount: 18,
    stock: 6,
    isNew: true,
  },
  {
    _id: "prod_4",
    sku: "VC-AP-H13",
    name: "เครื่องฟอกอากาศ Sharp Plasmacluster กรองฝุ่น PM2.5",
    slug: "sharp-air-purifier-pm25",
    price: 3690,
    originalPrice: 4590,
    images: [],
    attributes: [{ key: "พื้นที่ใช้งาน", value: "สูงสุด 30 ตร.ม." }],
    brandName: "Sharp",
    categoryName: "เครื่องฟอกอากาศ",
    ratingAvg: 4.8,
    ratingCount: 27,
    stock: 4,
    isBestSeller: true,
  },
  {
    _id: "prod_5",
    sku: "VC-AF-55L",
    name: "หม้อทอดไร้น้ำมัน Philips Digital Rapid Air 5.5 ลิตร",
    slug: "philips-air-fryer-55l",
    price: 2390,
    originalPrice: 2990,
    images: [],
    attributes: [{ key: "กำลังไฟ", value: "1,700 วัตต์" }],
    brandName: "Philips",
    categoryName: "เครื่องใช้ในครัว",
    ratingAvg: 4.9,
    ratingCount: 54,
    stock: 22,
    isNew: true,
  },
  {
    _id: "prod_6",
    sku: "VC-VC-STICK",
    name: "เครื่องดูดฝุ่นไร้สาย Samsung Jet 60 แรงดูด 150W",
    slug: "samsung-jet-60-cordless",
    price: 5990,
    originalPrice: 7490,
    images: [],
    attributes: [{ key: "ใช้งานต่อเนื่อง", value: "สูงสุด 40 นาที" }],
    brandName: "Samsung",
    categoryName: "เครื่องทำความสะอาด",
    ratingAvg: 4.6,
    ratingCount: 15,
    stock: 11,
  },
  {
    _id: "prod_7",
    sku: "VC-AC-18K",
    name: "แอร์ติดผนัง Mitsubishi Heavy Duty 18,000 BTU",
    slug: "mitsubishi-heavy-18000-btu",
    price: 21900,
    images: [],
    attributes: [{ key: "ขนาดห้อง", value: "20-26 ตร.ม." }],
    brandName: "Mitsubishi Electric",
    categoryName: "เครื่องปรับอากาศ",
    ratingAvg: 4.9,
    ratingCount: 19,
    stock: 7,
    isNew: true,
  },
  {
    _id: "prod_8",
    sku: "VC-MW-25L",
    name: "เตาไมโครเวฟอุ่นและย่าง LG NeoChef 25 ลิตร",
    slug: "lg-neochef-microwave-25l",
    price: 3290,
    originalPrice: 3890,
    images: [],
    attributes: [{ key: "ระบบ", value: "Smart Inverter" }],
    brandName: "LG",
    categoryName: "เครื่องใช้ในครัว",
    ratingAvg: 4.7,
    ratingCount: 23,
    stock: 0,
  },
];

interface ProductSectionProps {
  products?: StorefrontProduct[];
  allProductsHref?: string;
  onAddToCart?: (product: StorefrontProduct, quantity?: number) => void;
  onToggleWishlist?: (product: StorefrontProduct) => void;
}

export function ProductSection({
  products = DEFAULT_STOREFRONT_PRODUCTS,
  allProductsHref = "/products",
  onAddToCart,
  onToggleWishlist,
}: ProductSectionProps) {
  const [activeTab, setActiveTab] = useState<"recommended" | "bestseller" | "new" | "discount">("recommended");
  const [selectedProduct, setSelectedProduct] = useState<StorefrontProduct | null>(null);

  const filteredProducts = useMemo(() => {
    switch (activeTab) {
      case "bestseller":
        return products.filter((p) => p.isBestSeller);
      case "new":
        return products.filter((p) => p.isNew);
      case "discount":
        return products.filter(
          (p) => typeof p.originalPrice === "number" && p.originalPrice > p.price
        );
      default:
        return products;
    }
  }, [products, activeTab]);

  return (
    <section
      id="products"
      aria-label="รายการสินค้าเครื่องใช้ไฟฟ้า"
      className="mx-auto max-w-6xl px-3 pt-4 pb-8 sm:px-4 sm:pt-6 sm:pb-12"
    >
      {/* Header + Filter Tabs (เหมือนเดิม) */}
      {/* ... */}

      {/* Grid สินค้า */}
      {filteredProducts.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-line bg-surface px-4 py-12 text-center">
          <PackageSearch className="size-9 text-ink-muted" />
          <p className="mt-2 text-sm font-semibold text-ink">
            ยังไม่มีสินค้าในหมวดนี้
          </p>
          <button
            type="button"
            onClick={() => setActiveTab("recommended")}
            className="btn-outline mt-3 px-4 py-1.5 text-xs"
          >
            ดูสินค้าแนะนำทั้งหมด
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 lg:grid-cols-4">
          {filteredProducts.map((product, index) => (
            <ProductCard
              key={product._id}
              product={product}
              index={index}
              onSelectProduct={(item) => setSelectedProduct(item)}
              onAddToCart={onAddToCart}
              onToggleWishlist={onToggleWishlist}
            />
          ))}
        </div>
      )}

      {/* ปุ่มดูสินค้าทั้งหมดด้านล่าง */}
      <div className="mt-6 flex justify-center">
        <Link
          href={allProductsHref}
          className="inline-flex items-center gap-1.5 rounded-xl border border-brand-200 bg-white px-6 py-2.5 text-xs font-bold text-brand shadow-2xs transition-colors hover:bg-brand hover:text-white sm:text-sm"
        >
          <span>ดูเครื่องใช้ไฟฟ้าทั้งหมด</span>
          <ChevronRight className="size-4" />
        </Link>
      </div>

      {/* Modal รายละเอียดสินค้าฝั่งหน้าร้าน */}
      <StorefrontProductModal
        product={selectedProduct}
        open={Boolean(selectedProduct)}
        onClose={() => setSelectedProduct(null)}
        onAddToCart={onAddToCart}
        onToggleWishlist={onToggleWishlist}
      />
    </section>
  );
}