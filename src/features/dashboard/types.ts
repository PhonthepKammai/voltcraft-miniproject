export type DateRangePreset = "7d" | "30d" | "month";

export interface KpiMetric {
  id: string;
  label: string;
  value: string;
  subLabel: string;
  changePercent: number;
  href: string;
}

export interface DailyRevenuePoint {
  dateLabel: string;
  revenue: number;
  orders: number;
}

export interface ActiveFlashSaleSummary {
  _id: string;
  name: string;
  endsAt: string;
  remaining: number;
  quota: number;
}

export interface ActiveCouponSummary {
  _id: string;
  code: string;
  title: string;
  usedCount: number;
  usageLimit: number | null;
}

export interface RecentOrderItem {
  _id: string;
  orderNo: string;
  customerName: string;
  totalAmount: number;
  status: "pending" | "shipping" | "delivered" | "cancelled";
  createdAt: string;
}

export interface LowStockProductItem {
  _id: string;
  sku: string;
  name: string;
  stock: number;
}