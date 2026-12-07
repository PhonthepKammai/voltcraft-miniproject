"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import {
  ExternalLink,
  Heart,
  Minus,
  Package,
  Plus,
  ShieldCheck,
  ShoppingCart,
  Star,
  Truck,
  Wrench,
  Zap,
} from "lucide-react";
import { Modal } from "@/shared/components/modal/Modal";
import { useToast } from "@/shared/ui/ToastProvider";
import { StorefrontProduct } from "./ProductCard";

interface StorefrontProductModalProps {
  product: StorefrontProduct | null;
  open: boolean;
  isWishlisted?: boolean;
  onClose: () => void;
  onToggleWishlist?: (product: StorefrontProduct) => void;
  onAddToCart?: (product: StorefrontProduct, quantity: number) => void;
}

export function StorefrontProductModal({
  product,
  open,
  isWishlisted = false,
  onClose,
  onToggleWishlist,
  onAddToCart,
}: StorefrontProductModalProps) {
  const toast = useToast();
  const [selectedImgIdx, setSelectedImgIdx] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [liked, setLiked] = useState(isWishlisted);

  useEffect(() => {
    setSelectedImgIdx(0);
    setQuantity(1);
    setLiked(isWishlisted);
  }, [product, isWishlisted]);

  if (!product) return null;

  const isOutOfStock = product.stock <= 0;
  const maxStock = Math.max(1, product.stock);
  const hasDiscount =
    typeof product.originalPrice === "number" &&
    product.originalPrice > product.price;
  const discountPercent = hasDiscount
    ? Math.round(
        ((product.originalPrice! - product.price) / product.originalPrice!) * 100
      )
    : 0;

  const images = product.images.filter(Boolean);
  const activeImage = images[selectedImgIdx] || "";
  const productHref = `/products/${encodeURIComponent(product.slug || product._id)}`;

  const handleToggleLike = () => {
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

  const handleConfirmAddToCart = () => {
    if (isOutOfStock) return;
    if (onAddToCart) {
      onAddToCart(product, quantity);
    }
    toast.success(`เพิ่ม "${product.name}" จำนวน ${quantity} ชิ้น ลงตะกร้าแล้ว`);
    onClose();
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={product.brandName ? `${product.brandName} • ${product.sku}` : product.sku}
      description={product.categoryName || "รายละเอียดเครื่องใช้ไฟฟ้า VoltCraft"}
      icon={<Package className="size-5" />}
      footer={
        <div className="flex w-full flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <Link
            href={productHref}
            onClick={onClose}
            className="btn-outline w-full justify-center sm:w-auto"
          >
            <ExternalLink className="size-4" />
            <span>ดูหน้าสินค้าเต็ม</span>
          </Link>

          <div className="flex w-full items-center gap-2 sm:w-auto">
            <button
              type="button"
              onClick={handleToggleLike}
              aria-label={liked ? "นำออกจากรายการโปรด" : "เพิ่มในรายการโปรด"}
              className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border transition-colors ${
                liked
                  ? "border-brand-200 bg-brand-50 text-brand"
                  : "border-line bg-white text-slate-500 hover:border-brand-200 hover:text-brand"
              }`}
            >
              <Heart className={`size-4.5 ${liked ? "fill-brand" : ""}`} />
            </button>

            <button
              type="button"
              disabled={isOutOfStock}
              onClick={handleConfirmAddToCart}
              className="btn-primary flex-1 justify-center sm:w-auto sm:px-6 disabled:opacity-50"
            >
              <ShoppingCart className="size-4" />
              <span>
                {isOutOfStock
                  ? "สินค้าหมดชั่วคราว"
                  : `เพิ่มลงตะกร้า • ฿${(product.price * quantity).toLocaleString()}`}
              </span>
            </button>
          </div>
        </div>
      }
    >
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-12">
        {/* ฝั่งซ้าย: แกลเลอรีรูปสินค้า */}
        <div className="space-y-2.5 sm:col-span-5">
          <div className="relative aspect-square w-full overflow-hidden rounded-2xl border border-line bg-canvas p-4">
            {hasDiscount && (
              <span className="absolute left-3 top-3 z-10 rounded-lg bg-brand px-2.5 py-0.5 text-xs font-extrabold text-white shadow-2xs">
                -{discountPercent}%
              </span>
            )}

            {activeImage ? (
              <img
                src={activeImage}
                alt={product.name}
                className="h-full w-full object-contain"
              />
            ) : (
              <div className="flex h-full w-full flex-col items-center justify-center rounded-xl border border-dashed border-brand-200 bg-brand-50/40 p-4 text-center">
                <Zap className="size-10 text-brand-400" />
                <span className="mt-2 font-mono text-xs font-bold text-brand-700">
                  {product.sku}
                </span>
                {product.categoryName && (
                  <span className="mt-0.5 text-[11px] text-ink-muted">
                    {product.categoryName}
                  </span>
                )}
              </div>
            )}
          </div>

          {images.length > 1 && (
            <div className="flex gap-2 overflow-x-auto pb-1 no-scrollbar">
              {images.map((img, i) => (
                <button
                  key={`${img}-${i}`}
                  type="button"
                  onClick={() => setSelectedImgIdx(i)}
                  className={`size-14 shrink-0 overflow-hidden rounded-xl border bg-canvas p-1 transition-all ${
                    selectedImgIdx === i
                      ? "border-brand ring-2 ring-brand/20"
                      : "border-line opacity-75 hover:opacity-100"
                  }`}
                >
                  <img
                    src={img}
                    alt={`${product.name} รูปที่ ${i + 1}`}
                    className="h-full w-full object-contain"
                  />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* ฝั่งขวา: ข้อมูลสินค้า สเปก และตัวเลือกจำนวน */}
        <div className="flex flex-col justify-between space-y-4 sm:col-span-7">
          <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-2 text-xs">
              {product.categoryName && (
                <span className="rounded-lg bg-brand-50 px-2.5 py-0.5 font-semibold text-brand-700">
                  {product.categoryName}
                </span>
              )}

              {product.ratingCount > 0 && (
                <span className="inline-flex items-center gap-1 font-semibold text-ink">
                  <Star className="size-3.5 fill-amber-400 text-amber-400" />
                  <span>{product.ratingAvg.toFixed(1)}</span>
                  <span className="font-normal text-ink-muted">
                    ({product.ratingCount} รีวิว)
                  </span>
                </span>
              )}

              <span
                className={`ml-auto rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                  isOutOfStock
                    ? "bg-slate-100 text-slate-600"
                    : "bg-emerald-50 text-emerald-700"
                }`}
              >
                {isOutOfStock ? "หมดสต็อก" : `พร้อมส่ง ${product.stock} ชิ้น`}
              </span>
            </div>

            <h2 className="text-base font-extrabold leading-snug text-ink sm:text-lg">
              {product.name}
            </h2>

            <div className="rounded-xl border border-brand-100 bg-brand-50/45 px-3.5 py-2.5">
              <div className="flex items-baseline gap-2">
                <span className="text-2xl font-extrabold text-brand">
                  ฿{product.price.toLocaleString()}
                </span>
                {hasDiscount && (
                  <span className="text-sm text-ink-muted line-through">
                    ฿{product.originalPrice!.toLocaleString()}
                  </span>
                )}
              </div>
              {hasDiscount && (
                <p className="mt-0.5 text-[11px] font-medium text-brand-700">
                  ประหยัดไป ฿
                  {(product.originalPrice! - product.price).toLocaleString()}
                </p>
              )}
            </div>

            {product.attributes && product.attributes.length > 0 && (
              <div className="space-y-1.5">
                <div className="text-xs font-bold text-ink">ข้อมูลจำเพาะสินค้า</div>
                <div className="divide-y divide-line rounded-xl border border-line bg-canvas/60 text-xs">
                  {product.attributes.map((attr, idx) => (
                    <div
                      key={`${attr.key}-${idx}`}
                      className="flex items-center justify-between gap-3 px-3 py-2"
                    >
                      <span className="text-ink-muted">{attr.key}</span>
                      <span className="text-right font-semibold text-ink">
                        {attr.value}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="grid grid-cols-1 gap-1.5 rounded-xl border border-line bg-white p-3 text-xs text-ink-muted sm:grid-cols-3">
              <div className="flex items-center gap-1.5">
                <Truck className="size-4 shrink-0 text-brand" />
                <span>
                  {product.price >= 1500 ? "ส่งฟรีทั่วประเทศ" : "ค่าส่งมาตรฐาน"}
                </span>
              </div>
              <div className="flex items-center gap-1.5">
                <ShieldCheck className="size-4 shrink-0 text-brand" />
                <span>ประกันศูนย์แท้ 100%</span>
              </div>
              <div className="flex items-center gap-1.5">
                <Wrench className="size-4 shrink-0 text-brand" />
                <span>รองรับบริการติดตั้ง</span>
              </div>
            </div>
          </div>

          {!isOutOfStock && (
            <div className="flex items-center justify-between border-t border-line pt-3">
              <span className="text-xs font-bold text-ink">จำนวนที่ต้องการ</span>
              <div className="inline-flex items-center rounded-xl border border-line bg-white p-0.5">
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  disabled={quantity <= 1}
                  aria-label="ลดจำนวน"
                  className="flex size-8 items-center justify-center rounded-lg text-ink hover:bg-canvas disabled:opacity-40"
                >
                  <Minus className="size-3.5" />
                </button>
                <span className="min-w-[2.5rem] text-center text-sm font-bold text-ink">
                  {quantity}
                </span>
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.min(maxStock, q + 1))}
                  disabled={quantity >= maxStock}
                  aria-label="เพิ่มจำนวน"
                  className="flex size-8 items-center justify-center rounded-lg text-ink hover:bg-canvas disabled:opacity-40"
                >
                  <Plus className="size-3.5" />
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </Modal>
  );
}