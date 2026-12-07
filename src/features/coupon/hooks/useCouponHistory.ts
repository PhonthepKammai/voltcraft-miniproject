import { useState, useMemo } from "react";
import { CouponRedemptionItem } from "@/features/coupon/types";

const MOCK_REDEMPTIONS: CouponRedemptionItem[] = [
  {
    _id: "r1",
    couponId: "cp1",
    couponCode: "RED200",
    userId: "u101",
    userName: "สมชาย ใจดี",
    userEmail: "somchai@example.com",
    orderId: "ORD-20261206-0041",
    orderOn: "web",
    discountAmount: 200,
    createdAt: "2026-12-06T11:20:00.000Z",
  },
  {
    _id: "r2",
    couponId: "cp1",
    couponCode: "RED200",
    userId: "u102",
    userName: "กัญญา รักช้อป",
    userEmail: "kanya@example.com",
    orderId: "ORD-20261206-0089",
    orderOn: "mobile",
    discountAmount: 200,
    createdAt: "2026-12-06T16:45:00.000Z",
  },
  {
    _id: "r3",
    couponId: "cp2",
    couponCode: "FLASH15",
    userId: "u103",
    userName: "ธนา เติมสุข",
    userEmail: "thana@example.com",
    orderId: "ORD-20261207-0005",
    orderOn: "web",
    discountAmount: 450,
    createdAt: "2026-12-07T02:10:00.000Z",
  },
];

export function useCouponHistory(rawCode: string) {
  const normalizedCode = decodeURIComponent(rawCode).trim().toUpperCase();
  const [searchQuery, setSearchQuery] = useState("");
  const [channelFilter, setChannelFilter] = useState<string>("all");

  // กรองเฉพาะรหัสคูปองที่ตรงกับ URL เช่น RED200
  const byCode = useMemo(() => {
    return MOCK_REDEMPTIONS.filter((item) => item.couponCode === normalizedCode);
  }, [normalizedCode]);

  const channels = useMemo(() => {
    return Array.from(new Set(byCode.map((item) => item.orderOn)));
  }, [byCode]);

  const filteredRedemptions = useMemo(() => {
    const q = searchQuery.toLowerCase().trim();
    return byCode.filter((item) => {
      const matchQuery =
        !q ||
        item.orderId.toLowerCase().includes(q) ||
        item.userId.toLowerCase().includes(q) ||
        (item.userName && item.userName.toLowerCase().includes(q)) ||
        (item.userEmail && item.userEmail.toLowerCase().includes(q));

      const matchChannel = channelFilter === "all" || item.orderOn === channelFilter;
      return matchQuery && matchChannel;
    });
  }, [byCode, searchQuery, channelFilter]);

  const totalDiscount = useMemo(() => {
    return filteredRedemptions.reduce((sum, item) => sum + item.discountAmount, 0);
  }, [filteredRedemptions]);

  return {
    couponCode: normalizedCode,
    redemptions: filteredRedemptions,
    totalRedemptionsCount: byCode.length,
    totalDiscount,
    channels,
    searchQuery,
    setSearchQuery,
    channelFilter,
    setChannelFilter,
  };
}