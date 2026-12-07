"use client";

import React, { useState } from "react";
import { Eye, Heart, ShoppingCart, Star, Zap } from "lucide-react";
import { useToast } from "@/shared/ui/ToastProvider";
import { StorefrontProductModal } from "./StorefrontProductModal";

export interface StorefrontProduct {
  _id: string;
  sku: string;
  name: string;
  slug: string;
  price: number;
  originalPrice?: number;
  images: string[];
  attributes?: { key: string; value: string }[];
  brandName?: string;
  categoryName?: string;
  ratingAvg: number;
  ratingCount: number;
  stock: number;
  isBestSeller?: boolean;
  isNew?: boolean;
}

interface ProductCardProps {
  product: StorefrontProduct;
  index?: number;
  isWishlisted?: boolean;
  onSelectProduct?: (product: StorefrontProduct) => void;
  onToggleWishlist?: (product: StorefrontProduct) => void;
  onAddToCart?: (product: StorefrontProduct, quantity?: number) => void;
}

export function ProductCard({
  product,
  index = 0,
  isWishlisted = false,
  onSelectProduct,
  onToggleWishlist,
  onAddToCart,
}: ProductCardProps) {
  const toast = useToast();
  const [liked, setLiked] = useState(isWishlisted);
  const [imgBroken, setImgBroken] = useState(false);
  const [detailOpen, setDetailOpen] = useState(false);

  const isOutOfStock = product.stock <= 0;
  const hasDiscount =
    typeof product.originalPrice === "number" &&
    product.originalPrice > product.price;
  const discountPercent = hasDiscount
    ? Math.round(
        ((product.originalPrice! - product.price) / product.originalPrice!) * 100
      )
    : 0;

  const primaryImage = !imgBroken ? product.images[0] : "";
  const highlightSpec = product.attributes?.[0];

  const handleOpenDetail = () => {
    if (onSelectProduct) {
      onSelectProduct(product);
      return;
    }
    setDetailOpen(true);
  };

  const handleWishlistClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    const next = !liked;
    setLiked(next);
    if (onToggleWishlist) {
      onToggleWishlist(product);
    }
    toast.success(
      next
        ? `เพิ่ม "${product.name}" ในรายการโปรดแล้ว`
        : `นำ "${product.name}" ออกจากรายการโปรดแล้ว`
    );
  };

  const handleAddCartClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (isOutOfStock) return;
    if (onAddToCart) {
      onAddToCart(product, 1);
    }
    toast.success(`เพิ่ม "${product.name}" ลงตะกร้าแล้ว`);
  };

  return (
    <>
      <article
        role="button"
        tabIndex={0}
        onClick={handleOpenDetail}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            handleOpenDetail();
          }
        }}
        style={{ animationDelay: `${(index % 8) * 40}ms` }}
        className="group relative flex cursor-pointer flex-col justify-between overflow-hidden rounded-2xl border border-line bg-white text-left outline-none transition-all duration-200 hover:-translate-y-0.5 hover:border-brand-300 hover:shadow-md focus-visible:ring-2 focus-visible:ring-brand/50 animate-card-in"
      >
        <div className="flex flex-1 flex-col">
          {/* กรอบรูปสินค้า 1:1 */}
          <div className="relative aspect-square w-full overflow-hidden bg-canvas p-3 sm:p-4">
            <div className="absolute left-2.5 top-2.5 z-10 flex flex-col gap-1">
              {hasDiscount && (
                <span className="rounded-lg bg-brand px-2 py-0.5 text-[11px] font-extrabold text-white shadow-2xs">
                  -{discountPercent}%
                </span>
              )}
              {product.isBestSeller && (
                <span className="rounded-lg bg-ink/85 px-2 py-0.5 text-[10px] font-bold text-white backdrop-blur-xs">
                  ขายดี
                </span>
              )}
              {!product.isBestSeller && product.isNew && (
                <span className="rounded-lg bg-emerald-600 px-2 py-0.5 text-[10px] font-bold text-white">
                  ใหม่
                </span>
              )}
            </div>

            <button
              type="button"
              onClick={handleWishlistClick}
              aria-label={liked ? "นำออกจากรายการโปรด" : "เพิ่มในรายการโปรด"}
              className={`absolute right-2.5 top-2.5 z-10 flex size-8 items-center justify-center rounded-full border transition-all ${
                liked
                  ? "border-brand-200 bg-brand-50 text-brand"
                  : "border-line bg-white/90 text-slate-400 hover:border-brand-200 hover:text-brand"
              }`}
            >
              <Heart className={`size-4 ${liked ? "fill-brand" : ""}`} />
            </button>

            {primaryImage ? (
              <img
                src={primaryImage}
                alt={product.name}
                onError={() => setImgBroken(true)}
                className="h-full w-full object-contain transition-transform duration-300 group-hover:scale-105"
              />
            ) : (
              <div className="flex h-full w-full flex-col items-center justify-center rounded-xl border border-dashed border-brand-200 bg-brand-50/35 p-3 text-center">
                <Zap className="size-8 text-brand-400" />
                <span className="mt-1.5 font-mono text-[11px] font-bold text-brand-700">
                  {product.sku}
                </span>
                {product.categoryName && (
                  <span className="mt-0.5 text-[10px] text-ink-muted">
                    {product.categoryName}
                  </span>
                )}
              </div>
            )}

            {!isOutOfStock && (
              <span className="pointer-events-none absolute bottom-2.5 right-2.5 z-10 hidden items-center gap-1 rounded-lg bg-ink/80 px-2 py-1 text-[10px] font-semibold text-white opacity-0 backdrop-blur-xs transition-opacity group-hover:opacity-100 sm:inline-flex">
                <Eye className="size-3" />
                <span>ดูรายละเอียด</span>
              </span>
            )}

            {isOutOfStock && (
              <div className="absolute inset-0 z-20 flex items-center justify-center bg-ink/60 backdrop-blur-[1px]">
                <span className="rounded-full bg-white px-3.5 py-1 text-xs font-extrabold text-ink">
                  สินค้าหมดชั่วคราว
                </span>
              </div>
            )}
          </div>

          {/* รายละเอียดสินค้า */}
          <div className="flex flex-1 flex-col justify-between p-3 sm:p-3.5">
            <div>
              <div className="flex items-center justify-between gap-1.5 text-[11px]">
                <span className="truncate font-semibold uppercase tracking-wide text-ink-muted">
                  {product.brandName || product.sku}
                </span>

                {product.ratingCount > 0 && (
                  <span className="inline-flex shrink-0 items-center gap-0.5 font-semibold text-ink">
                    <Star className="size-3 fill-amber-400 text-amber-400" />
                    <span>{product.ratingAvg.toFixed(1)}</span>
                    <span className="text-ink-muted">({product.ratingCount})</span>
                  </span>
                )}
              </div>

              <h3 className="mt-1 line-clamp-2 min-h-[2.35rem] text-xs font-semibold leading-snug text-ink transition-colors group-hover:text-brand sm:text-sm">
                {product.name}
              </h3>

              {highlightSpec && (
                <div className="mt-1.5 inline-block max-w-full truncate rounded-md bg-canvas px-2 py-0.5 text-[11px] text-ink-muted">
                  {highlightSpec.key}:{" "}
                  <strong className="font-medium text-ink">
                    {highlightSpec.value}
                  </strong>
                </div>
              )}
            </div>

            <div className="mt-3 border-t border-line/60 pt-2">
              <div className="flex flex-wrap items-baseline gap-1.5">
                <span className="text-base font-extrabold text-brand sm:text-lg">
                  ฿{product.price.toLocaleString()}
                </span>
                {hasDiscount && (
                  <span className="text-xs text-ink-muted line-through">
                    ฿{product.originalPrice!.toLocaleString()}
                  </span>
                )}
              </div>

              <div className="mt-1 flex items-center justify-between gap-1 text-[10px] font-medium">
                <span
                  className={
                    product.price >= 1500 ? "text-emerald-700" : "text-ink-muted"
                  }
                >
                  {product.price >= 1500 ? "ส่งฟรีทั่วประเทศ" : "ค่าส่งมาตรฐาน"}
                </span>
                {!isOutOfStock && product.stock <= 5 && (
                  <span className="font-semibold text-brand">
                    เหลือ {product.stock} ชิ้น
                  </span>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* ปุ่มเพิ่มลงตะกร้า */}
        <div className="px-3 pb-3 sm:px-3.5 sm:pb-3.5">
          <button
            type="button"
            disabled={isOutOfStock}
            onClick={handleAddCartClick}
            className={`flex w-full items-center justify-center gap-1.5 rounded-xl py-2 text-xs font-bold transition-colors ${
              isOutOfStock
                ? "cursor-not-allowed bg-slate-100 text-slate-400"
                : "border border-brand-200 bg-brand-50 text-brand-700 hover:bg-brand hover:text-white active:scale-[0.99]"
            }`}
          >
            <ShoppingCart className="size-3.5" />
            <span>{isOutOfStock ? "สินค้าหมด" : "เพิ่มลงตะกร้า"}</span>
          </button>
        </div>
      </article>

      {/* Fallback Modal กรณีใช้งาน ProductCard เดี่ยวๆ โดยไม่ได้ส่ง onSelectProduct */}
      {!onSelectProduct && (
        <StorefrontProductModal
          product={product}
          open={detailOpen}
          isWishlisted={liked}
          onClose={() => setDetailOpen(false)}
          onAddToCart={onAddToCart}
          onToggleWishlist={(item) => {
            setLiked((v) => !v);
            onToggleWishlist?.(item);
          }}
        />
      )}
    </>
  );
}