import { useState, useMemo, useCallback } from "react";
import {
  BannerStatus,
  HeroBanner,
  HeroBannerFormPayload,
} from "@/features/banner/types";

const INITIAL_MOCK_BANNERS: HeroBanner[] = [
  {
    _id: "bnr_1",
    title: "เครื่องปรับอากาศ Inverter ประหยัดไฟเบอร์ 5",
    subtitle: "ฟรีค่าติดตั้งมาตรฐาน + ผ่อน 0% นานสูงสุด 10 เดือน เฉพาะรุ่นที่ร่วมรายการ",
    badgeText: "โปรประจำเดือน",
    imageUrl:
      "https://images.unsplash.com/photo-1581092918056-0c4c3acd3789?auto=format&fit=crop&w=1400&q=80",
    mobileImageUrl: "",
    ctaLabel: "ช้อปเครื่องปรับอากาศ",
    href: "/?q=แอร์",
    order: 1,
    status: "active",
    updatedAt: "2026-12-07T08:00:00.000Z",
  },
  {
    _id: "bnr_2",
    title: "ตู้เย็น & เครื่องซักผ้า ส่งฟรีทั่วประเทศ",
    subtitle: "เมื่อช้อปครบ 1,500 บาท รับประกันศูนย์แท้ 100% พร้อมบริการดูแลหลังการขาย",
    badgeText: "ส่งฟรี + ติดตั้ง",
    imageUrl:
      "https://images.unsplash.com/photo-1556909114-f6e7ad7d3136?auto=format&fit=crop&w=1400&q=80",
    mobileImageUrl: "",
    ctaLabel: "ดูสินค้าทั้งหมด",
    href: "/",
    order: 2,
    status: "active",
    updatedAt: "2026-12-06T14:30:00.000Z",
  },
  {
    _id: "bnr_3",
    title: "อัปเกรดเครื่องใช้ในครัว ต้อนรับปีใหม่",
    subtitle: "หม้อทอดไร้น้ำมัน เครื่องฟอกอากาศ และอุปกรณ์ทำความสะอาดลดสูงสุด 30%",
    badgeText: "ดีลพิเศษ",
    imageUrl:
      "https://images.unsplash.com/photo-1584622650111-993a426fbf0a?auto=format&fit=crop&w=1400&q=80",
    mobileImageUrl: "",
    ctaLabel: "เลือกดูดีล",
    href: "/?q=หม้อทอดไร้น้ำมัน",
    order: 3,
    status: "inactive",
    updatedAt: "2026-12-05T10:15:00.000Z",
  },
];

export function useHeroBanners() {
  const [banners, setBanners] = useState<HeroBanner[]>(INITIAL_MOCK_BANNERS);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const sortedBanners = useMemo(
    () => [...banners].sort((a, b) => a.order - b.order),
    [banners]
  );

  const activeBanners = useMemo(
    () => sortedBanners.filter((b) => b.status === "active"),
    [sortedBanners]
  );

  const createBanner = useCallback(async (payload: HeroBannerFormPayload) => {
    setIsSubmitting(true);
    try {
      // TODO: แทนที่ด้วย await fetch("/api/banners", { method: "POST", body: JSON.stringify(payload) })
      await new Promise((r) => setTimeout(r, 300));
      const created: HeroBanner = {
        _id: `bnr_${Date.now()}`,
        title: payload.title.trim(),
        subtitle: payload.subtitle.trim(),
        badgeText: payload.badgeText.trim(),
        imageUrl: payload.imageUrl.trim(),
        mobileImageUrl: payload.mobileImageUrl.trim(),
        ctaLabel: payload.ctaLabel.trim(),
        href: payload.href.trim(),
        order: Number(payload.order),
        status: payload.status,
        updatedAt: new Date().toISOString(),
      };
      setBanners((prev) => [...prev, created]);
    } finally {
      setIsSubmitting(false);
    }
  }, []);

  const updateBanner = useCallback(
    async (id: string, payload: HeroBannerFormPayload) => {
      setIsSubmitting(true);
      try {
        // TODO: แทนที่ด้วย await fetch(`/api/banners/${id}`, { method: "PATCH", body: JSON.stringify(payload) })
        await new Promise((r) => setTimeout(r, 300));
        setBanners((prev) =>
          prev.map((item) =>
            item._id === id
              ? {
                  ...item,
                  title: payload.title.trim(),
                  subtitle: payload.subtitle.trim(),
                  badgeText: payload.badgeText.trim(),
                  imageUrl: payload.imageUrl.trim(),
                  mobileImageUrl: payload.mobileImageUrl.trim(),
                  ctaLabel: payload.ctaLabel.trim(),
                  href: payload.href.trim(),
                  order: Number(payload.order),
                  status: payload.status,
                  updatedAt: new Date().toISOString(),
                }
              : item
          )
        );
      } finally {
        setIsSubmitting(false);
      }
    },
    []
  );

  const toggleBannerStatus = useCallback(
    async (banner: HeroBanner) => {
      const nextStatus: BannerStatus =
        banner.status === "active" ? "inactive" : "active";
      await updateBanner(banner._id, {
        title: banner.title,
        subtitle: banner.subtitle || "",
        badgeText: banner.badgeText || "",
        imageUrl: banner.imageUrl,
        mobileImageUrl: banner.mobileImageUrl || "",
        ctaLabel: banner.ctaLabel || "",
        href: banner.href,
        order: banner.order,
        status: nextStatus,
      });
    },
    [updateBanner]
  );

  const deleteBanner = useCallback(async (id: string) => {
    setIsSubmitting(true);
    try {
      // TODO: แทนที่ด้วย await fetch(`/api/banners/${id}`, { method: "DELETE" })
      await new Promise((r) => setTimeout(r, 250));
      setBanners((prev) => prev.filter((item) => item._id !== id));
    } finally {
      setIsSubmitting(false);
    }
  }, []);

  return {
    banners: sortedBanners,
    activeBanners,
    isSubmitting,
    createBanner,
    updateBanner,
    toggleBannerStatus,
    deleteBanner,
  };
}