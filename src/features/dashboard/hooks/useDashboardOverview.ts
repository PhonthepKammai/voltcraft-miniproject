import { useState, useMemo } from "react";
import {
  ActiveCouponSummary,
  ActiveFlashSaleSummary,
  DailyRevenuePoint,
  DateRangePreset,
  KpiMetric,
  LowStockProductItem,
  RecentOrderItem,
} from "@/features/dashboard/types";

const REVENUE_DATA_BY_RANGE: Record<DateRangePreset, DailyRevenuePoint[]> = {
  "7d": [
    { dateLabel: "จ.", revenue: 18500, orders: 14 },
    { dateLabel: "อ.", revenue: 24200, orders: 19 },
    { dateLabel: "พ.", revenue: 19800, orders: 15 },
    { dateLabel: "พฤ.", revenue: 31400, orders: 24 },
    { dateLabel: "ศ.", revenue: 42900, orders: 33 },
    { dateLabel: "ส.", revenue: 51200, orders: 39 },
    { dateLabel: "อา.", revenue: 38600, orders: 29 },
  ],
  "30d": [
    { dateLabel: "สัปดาห์ 1", revenue: 145000, orders: 112 },
    { dateLabel: "สัปดาห์ 2", revenue: 168500, orders: 129 },
    { dateLabel: "สัปดาห์ 3", revenue: 152000, orders: 118 },
    { dateLabel: "สัปดาห์ 4", revenue: 214000, orders: 164 },
  ],
  month: [
    { dateLabel: "1-5 ธ.ค.", revenue: 89000, orders: 68 },
    { dateLabel: "6-10 ธ.ค.", revenue: 112500, orders: 84 },
    { dateLabel: "11-15 ธ.ค.", revenue: 164000, orders: 125 },
    { dateLabel: "16-20 ธ.ค.", revenue: 138000, orders: 102 },
  ],
};

const KPI_BY_RANGE: Record<DateRangePreset, KpiMetric[]> = {
  "7d": [
    {
      id: "revenue",
      label: "ยอดขายรวม",
      value: "฿226,600",
      subLabel: "เทียบกับ 7 วันก่อนหน้า",
      changePercent: 14.2,
      href: "/dashboard/orders",
    },
    {
      id: "orders",
      label: "คำสั่งซื้อทั้งหมด",
      value: "173",
      subLabel: "รอจัดส่ง 12 รายการ",
      changePercent: 8.5,
      href: "/dashboard/orders",
    },
    {
      id: "products",
      label: "สินค้าพร้อมขาย",
      value: "48",
      subLabel: "สต็อกใกล้หมด 3 รายการ",
      changePercent: 4.0,
      href: "/dashboard/products",
    },
    {
      id: "users",
      label: "ผู้ใช้งาน & คนขับรถ",
      value: "1,284",
      subLabel: "คนขับออนไลน์ 18 คน",
      changePercent: 11.8,
      href: "/dashboard/users",
    },
  ],
  "30d": [
    {
      id: "revenue",
      label: "ยอดขายรวม",
      value: "฿679,500",
      subLabel: "เทียบกับ 30 วันก่อนหน้า",
      changePercent: 19.6,
      href: "/dashboard/orders",
    },
    {
      id: "orders",
      label: "คำสั่งซื้อทั้งหมด",
      value: "523",
      subLabel: "สำเร็จ 96.4%",
      changePercent: 12.1,
      href: "/dashboard/orders",
    },
    {
      id: "products",
      label: "สินค้าพร้อมขาย",
      value: "48",
      subLabel: "สต็อกใกล้หมด 3 รายการ",
      changePercent: 4.0,
      href: "/dashboard/products",
    },
    {
      id: "users",
      label: "ผู้ใช้งาน & คนขับรถ",
      value: "1,284",
      subLabel: "สมัครใหม่ +94 บัญชี",
      changePercent: 15.3,
      href: "/dashboard/users",
    },
  ],
  month: [
    {
      id: "revenue",
      label: "ยอดขายเดือนนี้",
      value: "฿503,500",
      subLabel: "เป้าหมาย ฿600,000",
      changePercent: 22.4,
      href: "/dashboard/orders",
    },
    {
      id: "orders",
      label: "คำสั่งซื้อเดือนนี้",
      value: "379",
      subLabel: "เฉลี่ย ฿1,328 / ออเดอร์",
      changePercent: 9.7,
      href: "/dashboard/orders",
    },
    {
      id: "products",
      label: "สินค้าพร้อมขาย",
      value: "48",
      subLabel: "สต็อกใกล้หมด 3 รายการ",
      changePercent: 4.0,
      href: "/dashboard/products",
    },
    {
      id: "users",
      label: "ผู้ใช้งาน & คนขับรถ",
      value: "1,284",
      subLabel: "คนขับออนไลน์ 18 คน",
      changePercent: 11.8,
      href: "/dashboard/users",
    },
  ],
};

const MOCK_ACTIVE_FLASH_SALES: ActiveFlashSaleSummary[] = [
  {
    _id: "fs1",
    name: "12.12 Red Flash Deal รอบเช้า",
    endsAt: "2026-12-07T18:00:00.000Z",
    remaining: 46,
    quota: 150,
  },
  {
    _id: "fs2",
    name: "Midnight Flash Sale ส่งท้ายปี",
    endsAt: "2026-12-12T23:59:59.000Z",
    remaining: 80,
    quota: 80,
  },
];

const MOCK_ACTIVE_COUPONS: ActiveCouponSummary[] = [
  {
    _id: "cp1",
    code: "RED200",
    title: "ลดทันที 200 บาท เมื่อช้อปครบ 1,500 บาท",
    usedCount: 142,
    usageLimit: 500,
  },
  {
    _id: "cp2",
    code: "FLASH15",
    title: "ลด 15% สูงสุด 500 บาท",
    usedCount: 65,
    usageLimit: 200,
  },
];

const MOCK_RECENT_ORDERS: RecentOrderItem[] = [
  {
    _id: "o1",
    orderNo: "ORD-20261207-018",
    customerName: "สมชาย ใจดี",
    totalAmount: 3140,
    status: "pending",
    createdAt: "2026-12-07T05:15:00.000Z",
  },
  {
    _id: "o2",
    orderNo: "ORD-20261207-017",
    customerName: "กัญญา รักช้อป",
    totalAmount: 1890,
    status: "shipping",
    createdAt: "2026-12-07T04:42:00.000Z",
  },
  {
    _id: "o3",
    orderNo: "ORD-20261207-016",
    customerName: "ธนา เติมสุข",
    totalAmount: 4250,
    status: "delivered",
    createdAt: "2026-12-07T03:10:00.000Z",
  },
  {
    _id: "o4",
    orderNo: "ORD-20261206-099",
    customerName: "นภา สั่งซื้อ",
    totalAmount: 1250,
    status: "cancelled",
    createdAt: "2026-12-06T16:05:00.000Z",
  },
];

const MOCK_LOW_STOCK: LowStockProductItem[] = [
  { _id: "p10", sku: "RL-JACK-2T", name: "แม่แรงยกรถไฮดรอลิก 2 ตัน", stock: 3 },
  { _id: "p11", sku: "SC-LOCK-PRO", name: "ตัวล็อกตู้สินค้าสเตนเลส", stock: 5 },
  { _id: "p12", sku: "AG-NOZZLE-02", name: "หัวฉีดแรงดันสูงทองเหลือง", stock: 7 },
];

export function useDashboardOverview() {
  const [dateRange, setDateRange] = useState<DateRangePreset>("7d");

  const kpis = useMemo(() => KPI_BY_RANGE[dateRange], [dateRange]);
  const revenueSeries = useMemo(() => REVENUE_DATA_BY_RANGE[dateRange], [dateRange]);

  return {
    dateRange,
    setDateRange,
    kpis,
    revenueSeries,
    activeFlashSales: MOCK_ACTIVE_FLASH_SALES,
    activeCoupons: MOCK_ACTIVE_COUPONS,
    recentOrders: MOCK_RECENT_ORDERS,
    lowStockProducts: MOCK_LOW_STOCK,
  };
}