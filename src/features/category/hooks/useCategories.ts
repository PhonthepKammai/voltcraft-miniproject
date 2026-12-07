import { useState, useMemo, useCallback } from "react";
import { Category, CategoryFormPayload } from "@/features/category/types";

export function toCategorySlug(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-ก-ฮะ-์]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-+|-+$/g, "");
}

const INITIAL_MOCK_CATEGORIES: Category[] = [
  {
    _id: "c1",
    name: "อุปกรณ์อะไหล่",
    slug: "auto-parts",
    icon: "⚙️",
    sortOrder: 1,
    isActive: true,
  },
  {
    _id: "c2",
    name: "ระบบขนส่งและบรรจุภัณฑ์",
    slug: "logistics-packaging",
    icon: "📦",
    sortOrder: 2,
    isActive: true,
  },
  {
    _id: "c3",
    name: "เครื่องมือช่าง",
    slug: "hardware-tools",
    icon: "🛠️",
    sortOrder: 3,
    isActive: false,
  },
];

export function useCategories() {
  const [categories, setCategories] = useState<Category[]>(INITIAL_MOCK_CATEGORIES);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | "active" | "inactive">("all");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const sortedAndFilteredCategories = useMemo(() => {
    const q = searchQuery.toLowerCase().trim();

    return [...categories]
      .sort((a, b) => a.sortOrder - b.sortOrder || a.name.localeCompare(b.name))
      .filter((c) => {
        const matchQuery =
          !q ||
          c.name.toLowerCase().includes(q) ||
          c.slug.toLowerCase().includes(q) ||
          c.icon.toLowerCase().includes(q);

        const matchStatus =
          statusFilter === "all" ||
          (statusFilter === "active" && c.isActive) ||
          (statusFilter === "inactive" && !c.isActive);

        return matchQuery && matchStatus;
      });
  }, [categories, searchQuery, statusFilter]);

  const createCategory = useCallback(async (payload: CategoryFormPayload) => {
    setIsSubmitting(true);
    try {
      // TODO: แทนที่ด้วย await fetch("/api/categories", { method: "POST", body: JSON.stringify(payload) })
      await new Promise((r) => setTimeout(r, 350));

      const cleanName = payload.name.trim();
      const finalSlug = toCategorySlug(payload.slug?.trim() || cleanName);

      const created: Category = {
        _id: `cat_${Date.now()}`,
        name: cleanName,
        slug: finalSlug,
        icon: payload.icon?.trim() || "",
        sortOrder: Number.isFinite(payload.sortOrder) ? payload.sortOrder : 0,
        isActive: payload.isActive,
      };

      setCategories((prev) => [created, ...prev]);
    } finally {
      setIsSubmitting(false);
    }
  }, []);

  const updateCategory = useCallback(async (id: string, payload: CategoryFormPayload) => {
    setIsSubmitting(true);
    try {
      // TODO: แทนที่ด้วย await fetch(`/api/categories/${id}`, { method: "PATCH", body: JSON.stringify(payload) })
      await new Promise((r) => setTimeout(r, 350));

      const cleanName = payload.name.trim();
      const finalSlug = toCategorySlug(payload.slug?.trim() || cleanName);

      setCategories((prev) =>
        prev.map((c) =>
          c._id === id
            ? {
                ...c,
                name: cleanName,
                slug: finalSlug,
                icon: payload.icon?.trim() || "",
                sortOrder: Number.isFinite(payload.sortOrder) ? payload.sortOrder : 0,
                isActive: payload.isActive,
              }
            : c
        )
      );
    } finally {
      setIsSubmitting(false);
    }
  }, []);

  const toggleCategoryActive = useCallback(
    async (category: Category) => {
      await updateCategory(category._id, {
        name: category.name,
        slug: category.slug,
        icon: category.icon,
        sortOrder: category.sortOrder,
        isActive: !category.isActive,
      });
    },
    [updateCategory]
  );

  return {
    categories: sortedAndFilteredCategories,
    totalCount: categories.length,
    searchQuery,
    setSearchQuery,
    statusFilter,
    setStatusFilter,
    isSubmitting,
    createCategory,
    updateCategory,
    toggleCategoryActive,
  };
}