import { useState, useMemo, useCallback } from "react";
import { Coupon, CouponFormPayload, CouponType } from "@/features/coupon/types";

const INITIAL_MOCK_COUPONS: Coupon[] = [
  {
    _id: "cp1",
    code: "RED200",
    title: "ลดทันที 200 บาท เมื่อช้อปครบ 1,500 บาท",
    description: "ใช้ได้กับสินค้าที่ร่วมรายการ ยกเว้นค่าจัดส่ง",
    type: "fixed",
    value: 200,
    maxDiscount: null,
    minSpend: 1500,
    applicableProductIds: [],
    applicableCategoryIds: [],
    requiresClaim: false,
    usageLimit: 500,
    usedCount: 142,
    perUserLimit: 1,
    claimLimit: null,
    claimedCount: 0,
    startsAt: "2026-12-01T00:00:00.000Z",
    expiresAt: "2026-12-31T23:59:59.000Z",
    isActive: true,
  },
  {
    _id: "cp2",
    code: "FLASH15",
    title: "ลด 15% สูงสุด 500 บาท (ต้องกดเก็บก่อน)",
    description: "โควต้าจำนวนจำกัดเฉพาะสมาชิกที่กดเก็บคูปอง",
    type: "percent",
    value: 15,
    maxDiscount: 500,
    minSpend: 800,
    applicableProductIds: [],
    applicableCategoryIds: ["cat_auto_parts"],
    requiresClaim: true,
    usageLimit: 200,
    usedCount: 65,
    perUserLimit: 2,
    claimLimit: 300,
    claimedCount: 210,
    startsAt: "2026-12-05T00:00:00.000Z",
    expiresAt: "2026-12-20T23:59:59.000Z",
    isActive: true,
  },
  {
    _id: "cp3",
    code: "WELCOME100",
    title: "ส่วนลดต้อนรับ 100 บาท",
    description: "แคมเปญสิ้นสุดแล้ว",
    type: "fixed",
    value: 100,
    maxDiscount: null,
    minSpend: 500,
    applicableProductIds: [],
    applicableCategoryIds: [],
    requiresClaim: false,
    usageLimit: 100,
    usedCount: 100,
    perUserLimit: 1,
    claimLimit: null,
    claimedCount: 0,
    startsAt: "2026-10-01T00:00:00.000Z",
    expiresAt: "2026-11-30T23:59:59.000Z",
    isActive: false,
  },
];

export function useCoupons() {
  const [coupons, setCoupons] = useState<Coupon[]>(INITIAL_MOCK_COUPONS);
  const [searchQuery, setSearchQuery] = useState("");
  const [typeFilter, setTypeFilter] = useState<CouponType | "all">("all");
  const [activeFilter, setActiveFilter] = useState<"all" | "active" | "inactive">("all");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const filteredCoupons = useMemo(() => {
    const q = searchQuery.toLowerCase().trim();

    return coupons.filter((c) => {
      const matchQuery =
        !q ||
        c.code.toLowerCase().includes(q) ||
        c.title.toLowerCase().includes(q) ||
        c.description.toLowerCase().includes(q);

      const matchType = typeFilter === "all" || c.type === typeFilter;
      const matchActive =
        activeFilter === "all" ||
        (activeFilter === "active" && c.isActive) ||
        (activeFilter === "inactive" && !c.isActive);

      return matchQuery && matchType && matchActive;
    });
  }, [coupons, searchQuery, typeFilter, activeFilter]);

  const createCoupon = useCallback(async (payload: CouponFormPayload) => {
    setIsSubmitting(true);
    try {
      // TODO: แทนที่ด้วย await fetch("/api/coupons", { method: "POST", body: JSON.stringify(payload) })
      await new Promise((r) => setTimeout(r, 350));

      const created: Coupon = {
        _id: `cp_${Date.now()}`,
        ...payload,
        code: payload.code.trim().toUpperCase(),
        title: payload.title.trim(),
        description: payload.description.trim(),
        usedCount: 0,
        claimedCount: 0,
      };

      setCoupons((prev) => [created, ...prev]);
    } finally {
      setIsSubmitting(false);
    }
  }, []);

  const updateCoupon = useCallback(async (id: string, payload: CouponFormPayload) => {
    setIsSubmitting(true);
    try {
      // TODO: แทนที่ด้วย await fetch(`/api/coupons/${id}`, { method: "PATCH", body: JSON.stringify(payload) })
      await new Promise((r) => setTimeout(r, 350));

      setCoupons((prev) =>
        prev.map((c) =>
          c._id === id
            ? {
                ...c,
                ...payload,
                code: payload.code.trim().toUpperCase(),
                title: payload.title.trim(),
                description: payload.description.trim(),
              }
            : c
        )
      );
    } finally {
      setIsSubmitting(false);
    }
  }, []);

  const toggleCouponActive = useCallback(
    async (coupon: Coupon) => {
      await updateCoupon(coupon._id, {
        code: coupon.code,
        title: coupon.title,
        description: coupon.description,
        type: coupon.type,
        value: coupon.value,
        maxDiscount: coupon.maxDiscount,
        minSpend: coupon.minSpend,
        applicableProductIds: coupon.applicableProductIds,
        applicableCategoryIds: coupon.applicableCategoryIds,
        requiresClaim: coupon.requiresClaim,
        usageLimit: coupon.usageLimit,
        perUserLimit: coupon.perUserLimit,
        claimLimit: coupon.claimLimit,
        startsAt: coupon.startsAt,
        expiresAt: coupon.expiresAt,
        isActive: !coupon.isActive,
      });
    },
    [updateCoupon]
  );

  return {
    coupons: filteredCoupons,
    totalCount: coupons.length,
    searchQuery,
    setSearchQuery,
    typeFilter,
    setTypeFilter,
    activeFilter,
    setActiveFilter,
    isSubmitting,
    createCoupon,
    updateCoupon,
    toggleCouponActive,
  };
}