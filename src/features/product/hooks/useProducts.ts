import { useState, useMemo, useCallback } from "react";
import {
  Product,
  ProductFormPayload,
  ProductStatus,
  toProductSlug,
} from "@/features/product/types";

export const CATEGORY_OPTIONS = [
  { _id: "cat_auto_parts", name: "อุปกรณ์อะไหล่" },
  { _id: "cat_logistics", name: "ระบบขนส่งและบรรจุภัณฑ์" },
  { _id: "cat_tools", name: "เครื่องมือช่าง" },
];

export const BRAND_OPTIONS = [
  { _id: "brand_redline", name: "RedLine Pro" },
  { _id: "brand_swiftcargo", name: "SwiftCargo" },
  { _id: "brand_apexgear", name: "ApexGear" },
];

const INITIAL_MOCK_PRODUCTS: Product[] = [
  {
    _id: "p1",
    sku: "RL-TOOL-48",
    name: "ชุดเครื่องมือช่าง RedLine 48 ชิ้น",
    slug: "redline-tool-set-48",
    description: "ชุดบล็อกและประแจเหล็กโครมวานาเดียม พร้อมกล่องจัดเก็บแข็งแรง",
    categoryId: "cat_tools",
    brandId: "brand_redline",
    price: 1890,
    images: [],
    attributes: [
      { key: "วัสดุ", value: "Chrome Vanadium Steel" },
      { key: "จำนวนชิ้น", value: "48 ชิ้น" },
    ],
    status: "active",
    ratingAvg: 4.8,
    ratingCount: 36,
    stock: 120,
  },
  {
    _id: "p2",
    sku: "SC-BOX-XL",
    name: "กล่องเก็บอะไหล่กันกระแทก XL",
    slug: "swiftcargo-impact-box-xl",
    description: "กล่องพลาสติกเกรดอุตสาหกรรม ทนแรงกระแทกและฝุ่นละออง",
    categoryId: "cat_logistics",
    brandId: "brand_swiftcargo",
    price: 1250,
    images: [],
    attributes: [
      { key: "ขนาด", value: "60 x 40 x 35 cm" },
      { key: "รับน้ำหนัก", value: "45 kg" },
    ],
    status: "active",
    ratingAvg: 4.6,
    ratingCount: 19,
    stock: 65,
  },
  {
    _id: "p3",
    sku: "AG-SPRAY-01",
    name: "เครื่องพ่นละอองแรงดันสูงรุ่นเก่า",
    slug: "apexgear-sprayer-v1",
    description: "เก็บถาวรเนื่องจากเปลี่ยนเป็นรุ่นใหม่",
    categoryId: "cat_auto_parts",
    brandId: "brand_apexgear",
    price: 2490,
    images: [],
    attributes: [{ key: "แรงดัน", value: "120 Bar" }],
    status: "archived",
    ratingAvg: 4.2,
    ratingCount: 11,
    stock: 0,
  },
];

export function useProducts() {
  const [products, setProducts] = useState<Product[]>(INITIAL_MOCK_PRODUCTS);
  const [searchQuery, setSearchQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState<string>("all");
  const [brandFilter, setBrandFilter] = useState<string>("all");
  const [statusFilter, setStatusFilter] = useState<ProductStatus | "all">("all");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const enrichedProducts = useMemo(() => {
    const catMap = new Map(CATEGORY_OPTIONS.map((c) => [c._id, c.name]));
    const brandMap = new Map(BRAND_OPTIONS.map((b) => [b._id, b.name]));

    return products.map((p) => ({
      ...p,
      categoryName: p.categoryName || catMap.get(p.categoryId) || p.categoryId,
      brandName: p.brandName || brandMap.get(p.brandId) || p.brandId,
    }));
  }, [products]);

  const filteredProducts = useMemo(() => {
    const q = searchQuery.toLowerCase().trim();
    return enrichedProducts.filter((p) => {
      const matchQuery =
        !q ||
        p.name.toLowerCase().includes(q) ||
        p.sku.toLowerCase().includes(q) ||
        p.slug.toLowerCase().includes(q);
      const matchCategory = categoryFilter === "all" || p.categoryId === categoryFilter;
      const matchBrand = brandFilter === "all" || p.brandId === brandFilter;
      const matchStatus = statusFilter === "all" || p.status === statusFilter;

      return matchQuery && matchCategory && matchBrand && matchStatus;
    });
  }, [enrichedProducts, searchQuery, categoryFilter, brandFilter, statusFilter]);

  const createProduct = useCallback(async (payload: ProductFormPayload) => {
    setIsSubmitting(true);
    try {
      // TODO: แทนที่ด้วย await fetch("/api/products", { method: "POST", body: JSON.stringify(payload) })
      await new Promise((r) => setTimeout(r, 350));

      const cleanName = payload.name.trim();
      const created: Product = {
        _id: `prod_${Date.now()}`,
        sku: payload.sku.trim().toUpperCase(),
        name: cleanName,
        slug: toProductSlug(payload.slug?.trim() || cleanName),
        description: payload.description.trim(),
        categoryId: payload.categoryId,
        brandId: payload.brandId,
        price: Number(payload.price),
        images: payload.images.map((img) => img.trim()).filter(Boolean),
        attributes: payload.attributes
          .map((a) => ({ key: a.key.trim(), value: a.value.trim() }))
          .filter((a) => a.key || a.value),
        status: payload.status,
        ratingAvg: 0,
        ratingCount: 0,
        stock: Number(payload.stock),
      };

      setProducts((prev) => [created, ...prev]);
    } finally {
      setIsSubmitting(false);
    }
  }, []);

  const updateProduct = useCallback(async (id: string, payload: ProductFormPayload) => {
    setIsSubmitting(true);
    try {
      // TODO: แทนที่ด้วย await fetch(`/api/products/${id}`, { method: "PATCH", body: JSON.stringify(payload) })
      await new Promise((r) => setTimeout(r, 350));

      const cleanName = payload.name.trim();
      setProducts((prev) =>
        prev.map((p) =>
          p._id === id
            ? {
                ...p,
                sku: payload.sku.trim().toUpperCase(),
                name: cleanName,
                slug: toProductSlug(payload.slug?.trim() || cleanName),
                description: payload.description.trim(),
                categoryId: payload.categoryId,
                brandId: payload.brandId,
                price: Number(payload.price),
                images: payload.images.map((img) => img.trim()).filter(Boolean),
                attributes: payload.attributes
                  .map((a) => ({ key: a.key.trim(), value: a.value.trim() }))
                  .filter((a) => a.key || a.value),
                status: payload.status,
                stock: Number(payload.stock),
              }
            : p
        )
      );
    } finally {
      setIsSubmitting(false);
    }
  }, []);

  const toggleProductStatus = useCallback(
    async (product: Product) => {
      const nextStatus: ProductStatus =
        product.status === "active" ? "archived" : "active";
      await updateProduct(product._id, {
        sku: product.sku,
        name: product.name,
        slug: product.slug,
        description: product.description,
        categoryId: product.categoryId,
        brandId: product.brandId,
        price: product.price,
        images: product.images,
        attributes: product.attributes,
        status: nextStatus,
        stock: product.stock,
      });
    },
    [updateProduct]
  );

  return {
    products: filteredProducts,
    totalCount: products.length,
    categoryOptions: CATEGORY_OPTIONS,
    brandOptions: BRAND_OPTIONS,
    searchQuery,
    setSearchQuery,
    categoryFilter,
    setCategoryFilter,
    brandFilter,
    setBrandFilter,
    statusFilter,
    setStatusFilter,
    isSubmitting,
    createProduct,
    updateProduct,
    toggleProductStatus,
  };
}