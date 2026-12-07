"use client";

import React from "react";
import { Package, Pencil, Star } from "lucide-react";
import { Modal } from "@/shared/components/modal/Modal";
import { Product } from "@/features/product/types";

interface Props {
  product: Product | null;
  onClose: () => void;
  onEdit: (product: Product) => void;
}

export function ProductDetailModal({ product, onClose, onEdit }: Props) {
  if (!product) return null;

  return (
    <Modal
      open={!!product}
      onClose={onClose}
      title={product.name}
      description={`SKU: ${product.sku} • Slug: /${product.slug}`}
      icon={<Package className="size-5" />}
      footer={
        <button
          type="button"
          onClick={() => {
            const target = product;
            onClose();
            onEdit(target);
          }}
          className="btn-primary w-full sm:w-auto"
        >
          <Pencil className="size-4" />
          <span>แก้ไขสินค้า</span>
        </button>
      }
    >
      <div className="space-y-4 text-sm">
        {/* แกลเลอรีรูปภาพ */}
        {product.images.length > 0 && (
          <div className="grid grid-cols-3 sm:grid-cols-4 gap-2.5">
            {product.images.map((img, i) => (
              <div
                key={i}
                className="aspect-square overflow-hidden rounded-xl border border-line bg-canvas"
              >
                <img
                  src={img}
                  alt={`${product.name} ${i + 1}`}
                  className="h-full w-full object-cover"
                />
              </div>
            ))}
          </div>
        )}

        {/* ราคา / สต็อก / เรตติ้ง */}
        <div className="grid grid-cols-3 gap-3">
          <div className="rounded-xl border border-line bg-canvas p-3">
            <div className="text-xs text-ink-muted">ราคา</div>
            <div className="mt-0.5 text-base font-bold text-brand-700">
              ฿{product.price.toLocaleString()}
            </div>
          </div>
          <div className="rounded-xl border border-line bg-canvas p-3">
            <div className="text-xs text-ink-muted">สต็อกคงเหลือ</div>
            <div className="mt-0.5 text-base font-bold text-ink">
              {product.stock.toLocaleString()}
            </div>
          </div>
          <div className="rounded-xl border border-line bg-canvas p-3">
            <div className="text-xs text-ink-muted">คะแนนเฉลี่ย</div>
            <div className="mt-0.5 inline-flex items-center gap-1 font-bold text-ink">
              <Star className="size-4 fill-amber-400 text-amber-400" />
              <span>{product.ratingAvg.toFixed(1)}</span>
              <span className="text-xs font-normal text-ink-muted">
                ({product.ratingCount})
              </span>
            </div>
          </div>
        </div>

        {/* หมวดหมู่และแบรนด์ */}
        <div className="rounded-xl border border-line p-3.5 grid grid-cols-2 gap-3 text-xs">
          <div>
            <span className="text-ink-muted block">หมวดหมู่</span>
            <span className="font-semibold text-ink">{product.categoryName}</span>
          </div>
          <div>
            <span className="text-ink-muted block">แบรนด์</span>
            <span className="font-semibold text-ink">{product.brandName}</span>
          </div>
        </div>

        {product.description && (
          <div className="rounded-xl border border-line bg-canvas p-3.5 text-xs text-ink-muted">
            <span className="block font-bold uppercase tracking-wider text-ink mb-1">
              รายละเอียดสินค้า
            </span>
            {product.description}
          </div>
        )}

        {product.attributes.length > 0 && (
          <div className="rounded-xl border border-line p-3.5 space-y-2 text-xs">
            <div className="font-bold uppercase tracking-wider text-ink-muted">
              คุณสมบัติเพิ่มเติม
            </div>
            <div className="divide-y divide-line">
              {product.attributes.map((attr, idx) => (
                <div key={idx} className="py-1.5 flex justify-between gap-2">
                  <span className="text-ink-muted">{attr.key}</span>
                  <span className="font-semibold text-ink">{attr.value}</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </Modal>
  );
}