import { useState, useMemo, useCallback } from "react";
import { Brand, BrandFormPayload } from "@/features/brands/types";

export function toSlugPreview(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-ก-ฮะ-์]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-+|-+$/g, "");
}

const INITIAL_MOCK_BRANDS: Brand[] = [
  {
    _id: "b1",
    name: "RedLine Pro",
    slug: "redline-pro",
    logo: "",
    description: "อุปกรณ์และอะไหล่เกรดพรีเมียมสำหรับงานหนัก",
    isFeatured: true,
    sortOrder: 1,
    isActive: true,
  },
  {
    _id: "b2",
    name: "SwiftCargo",
    slug: "swiftcargo",
    logo: "",
    description: "โซลูชันระบบขนส่งและอุปกรณ์จัดเก็บสินค้า",
    isFeatured: true,
    sortOrder: 2,
    isActive: true,
  },
  {
    _id: "b3",
    name: "ApexGear",
    slug: "apexgear",
    logo: "",
    description: "เครื่องมือช่างและอุปกรณ์เสริมมาตรฐานโรงงาน",
    isFeatured: false,
    sortOrder: 10,
    isActive: false,
  },
];

export function useBrands() {
  const [brands, setBrands] = useState<Brand[]>(INITIAL_MOCK_BRANDS);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | "active" | "inactive">("all");
  const [featuredOnly, setFeaturedOnly] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const sortedAndFilteredBrands = useMemo(() => {
    const q = searchQuery.toLowerCase().trim();

    return [...brands]
      .sort((a, b) => a.sortOrder - b.sortOrder || a.name.localeCompare(b.name))
      .filter((b) => {
        const matchQuery =
          !q ||
          b.name.toLowerCase().includes(q) ||
          b.slug.toLowerCase().includes(q) ||
          b.description.toLowerCase().includes(q);

        const matchStatus =
          statusFilter === "all" ||
          (statusFilter === "active" && b.isActive) ||
          (statusFilter === "inactive" && !b.isActive);

        const matchFeatured = !featuredOnly || b.isFeatured;

        return matchQuery && matchStatus && matchFeatured;
      });
  }, [brands, searchQuery, statusFilter, featuredOnly]);

  const createBrand = useCallback(async (payload: BrandFormPayload) => {
    setIsSubmitting(true);
    try {
      // TODO: แทนที่ด้วย await fetch("/api/brands", { method: "POST", body: JSON.stringify(payload) })
      await new Promise((r) => setTimeout(r, 350));

      const cleanName = payload.name.trim();
      const finalSlug = toSlugPreview(payload.slug?.trim() || cleanName);

      const created: Brand = {
        _id: `b_${Date.now()}`,
        name: cleanName,
        slug: finalSlug,
        logo: payload.logo?.trim() || "",
        description: payload.description?.trim() || "",
        isFeatured: payload.isFeatured,
        sortOrder: Number.isFinite(payload.sortOrder) ? payload.sortOrder : 0,
        isActive: payload.isActive,
      };

      setBrands((prev) => [created, ...prev]);
    } finally {
      setIsSubmitting(false);
    }
  }, []);

  const updateBrand = useCallback(async (id: string, payload: BrandFormPayload) => {
    setIsSubmitting(true);
    try {
      // TODO: แทนที่ด้วย await fetch(`/api/brands/${id}`, { method: "PATCH", body: JSON.stringify(payload) })
      await new Promise((r) => setTimeout(r, 350));

      const cleanName = payload.name.trim();
      const finalSlug = toSlugPreview(payload.slug?.trim() || cleanName);

      setBrands((prev) =>
        prev.map((b) =>
          b._id === id
            ? {
                ...b,
                name: cleanName,
                slug: finalSlug,
                logo: payload.logo?.trim() || "",
                description: payload.description?.trim() || "",
                isFeatured: payload.isFeatured,
                sortOrder: Number.isFinite(payload.sortOrder) ? payload.sortOrder : 0,
                isActive: payload.isActive,
              }
            : b
        )
      );
    } finally {
      setIsSubmitting(false);
    }
  }, []);

  const toggleField = useCallback(
    async (brand: Brand, field: "isActive" | "isFeatured") => {
      await updateBrand(brand._id, {
        name: brand.name,
        slug: brand.slug,
        logo: brand.logo,
        description: brand.description,
        isFeatured: field === "isFeatured" ? !brand.isFeatured : brand.isFeatured,
        sortOrder: brand.sortOrder,
        isActive: field === "isActive" ? !brand.isActive : brand.isActive,
      });
    },
    [updateBrand]
  );

  return {
    brands: sortedAndFilteredBrands,
    totalCount: brands.length,
    searchQuery,
    setSearchQuery,
    statusFilter,
    setStatusFilter,
    featuredOnly,
    setFeaturedOnly,
    isSubmitting,
    createBrand,
    updateBrand,
    toggleField,
  };
}