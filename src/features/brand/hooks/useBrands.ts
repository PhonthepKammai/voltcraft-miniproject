import { useState, useMemo, useCallback } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { BrandView } from "@/features/brand/contract/types";
import type { BrandCreateInput } from "../contract/schema";

export function toSlugPreview(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-ก-ฮะ-์]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-+|-+$/g, "");
}

const ADMIN_BRANDS_QUERY_KEY = ["admin", "brands"] as const;

type BrandsApiResponse = BrandView[] | { data: BrandView[] };

function unwrapBrand<T>(payload: T | { data: T }): T {
  if (payload && typeof payload === "object" && "data" in payload && payload.data) {
    return payload.data;
  }
  return payload as T;
}

async function fetchBrandsRequest(): Promise<BrandView[]> {
  const res = await fetch("/api/admin/brands", {
    method: "GET",
    cache: "no-store",
  });

  if (!res.ok) {
    const err = await res.json().catch(() => null);
    throw new Error(err?.message || `โหลดข้อมูลแบรนด์ไม่สำเร็จ (${res.status})`);
  }

  const json: BrandsApiResponse = await res.json();
  return Array.isArray(json) ? json : json.data;
}

async function createBrandRequest(payload: BrandCreateInput): Promise<BrandView> {
  const res = await fetch("/api/admin/brands", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });

  if (!res.ok) {
    const err = await res.json().catch(() => null);
    throw new Error(err?.message || `สร้างแบรนด์ไม่สำเร็จ (${res.status})`);
  }

  return unwrapBrand<BrandView>(await res.json());
}

async function updateBrandRequest(params: {
  id: string;
  payload: BrandCreateInput;
}): Promise<BrandView> {
  // ปรับ path ให้ตรงกับ route แก้ไขแบรนด์ฝั่ง admin ของคุณ เช่น /api/admin/brands/[id]
  const res = await fetch(`/api/admin/brands/${params.id}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(params.payload),
  });

  if (!res.ok) {
    const err = await res.json().catch(() => null);
    throw new Error(err?.message || `อัปเดตแบรนด์ไม่สำเร็จ (${res.status})`);
  }

  return unwrapBrand<BrandView>(await res.json());
}

export function useBrands() {
  const queryClient = useQueryClient();

  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<
    "all" | "active" | "inactive"
  >("all");
  const [featuredOnly, setFeaturedOnly] = useState(false);

  const brandsQuery = useQuery({
    queryKey: ADMIN_BRANDS_QUERY_KEY,
    queryFn: fetchBrandsRequest,
  });

  const createMutation = useMutation({
    mutationFn: createBrandRequest,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ADMIN_BRANDS_QUERY_KEY });
    },
  });

  const updateMutation = useMutation({
    mutationFn: updateBrandRequest,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ADMIN_BRANDS_QUERY_KEY });
    },
  });

  const brands = brandsQuery.data ?? [];

  const sortedAndFilteredBrands = useMemo(() => {
    const q = searchQuery.toLowerCase().trim();

    return [...brands]
      .sort((a, b) => a.sortOrder - b.sortOrder || a.name.localeCompare(b.name))
      .filter((b) => {
        const matchQuery =
          !q ||
          b.name.toLowerCase().includes(q) ||
          b.slug.toLowerCase().includes(q) ||
          (b.description ?? "").toLowerCase().includes(q);

        const matchStatus =
          statusFilter === "all" ||
          (statusFilter === "active" && b.isActive) ||
          (statusFilter === "inactive" && !b.isActive);

        const matchFeatured = !featuredOnly || b.isFeatured;

        return matchQuery && matchStatus && matchFeatured;
      });
  }, [brands, searchQuery, statusFilter, featuredOnly]);

  const createBrand = useCallback(
    async (payload: BrandCreateInput) => {
      const cleanName = payload.name.trim();
      const finalSlug = toSlugPreview(payload.slug?.trim() || cleanName);

      return createMutation.mutateAsync({
        ...payload,
        name: cleanName,
        slug: finalSlug,
        logo: payload.logo?.trim() || "",
        description: payload.description?.trim() || "",
        isFeatured: payload.isFeatured ?? false,
        sortOrder:
          typeof payload.sortOrder === "number" &&
          Number.isFinite(payload.sortOrder)
            ? payload.sortOrder
            : 0,
        isActive: payload.isActive ?? true,
      });
    },
    [createMutation],
  );

  const updateBrand = useCallback(
    async (id: string, payload: BrandCreateInput) => {
      const cleanName = payload.name.trim();
      const finalSlug = toSlugPreview(payload.slug?.trim() || cleanName);

      return updateMutation.mutateAsync({
        id,
        payload: {
          ...payload,
          name: cleanName,
          slug: finalSlug,
          logo: payload.logo?.trim() || "",
          description: payload.description?.trim() || "",
          isFeatured: payload.isFeatured ?? false,
          sortOrder:
            typeof payload.sortOrder === "number" &&
            Number.isFinite(payload.sortOrder)
              ? payload.sortOrder
              : 0,
          isActive: payload.isActive ?? true,
        },
      });
    },
    [updateMutation],
  );

  const toggleField = useCallback(
    async (brand: BrandView, field: "isActive" | "isFeatured") => {
      await updateBrand(brand.id, {
        name: brand.name,
        slug: brand.slug,
        logo: brand.logo,
        description: brand.description,
        isFeatured:
          field === "isFeatured" ? !brand.isFeatured : brand.isFeatured,
        sortOrder: brand.sortOrder,
        isActive: field === "isActive" ? !brand.isActive : brand.isActive,
      });
    },
    [updateBrand],
  );

  const refreshBrands = useCallback(() => {
    return queryClient.invalidateQueries({ queryKey: ADMIN_BRANDS_QUERY_KEY });
  }, [queryClient]);

  return {
    brands: sortedAndFilteredBrands,
    totalCount: brands.length,
    searchQuery,
    setSearchQuery,
    statusFilter,
    setStatusFilter,
    featuredOnly,
    setFeaturedOnly,
    isLoading: brandsQuery.isLoading,
    error:
      brandsQuery.error instanceof Error ? brandsQuery.error.message : null,
    isSubmitting: createMutation.isPending || updateMutation.isPending,
    createBrand,
    updateBrand,
    toggleField,
    refreshBrands
  };
}