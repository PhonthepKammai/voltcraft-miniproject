import { useState, useMemo, useCallback } from "react";
import {
  FlashSale,
  FlashSaleFormPayload,
  FlashSaleStatus,
} from "@/features/flash-sale/types";
import { CatalogProductOption } from "@/features/flash-sale/types";

const INITIAL_MOCK_FLASH_SALES: FlashSale[] = [
  {
    _id: "fs1",
    name: "12.12 Red Flash Deal รอบเช้า",
    startsAt: "2026-12-07T09:00:00.000Z",
    endsAt: "2026-12-07T18:00:00.000Z",
    status: "active",
    items: [
      {
        productId: "PROD-101",
        productName: "ชุดเครื่องมือช่าง RedLine 48 ชิ้น",
        type: "percent",
        value: 25,
        quota: 100,
        remaining: 34,
      },
      {
        productId: "PROD-204",
        productName: "กล่องเก็บอะไหล่กันกระแทก XL",
        type: "fixed",
        value: 350,
        quota: 50,
        remaining: 12,
      },
    ],
  },
  {
    _id: "fs2",
    name: "Midnight Flash Sale ส่งท้ายปี",
    startsAt: "2026-12-12T00:00:00.000Z",
    endsAt: "2026-12-12T23:59:59.000Z",
    status: "draft",
    items: [
      {
        productId: "PROD-309",
        productName: "เครื่องพ่นละอองแรงดันสูง",
        type: "percent",
        value: 15,
        quota: 80,
        remaining: 80,
      },
    ],
  },
  {
    _id: "fs3",
    name: "Flash Sale ต้นเดือนธันวาคม",
    startsAt: "2026-12-01T00:00:00.000Z",
    endsAt: "2026-12-03T23:59:59.000Z",
    status: "cancelled",
    items: [
      {
        productId: "PROD-105",
        productName: "สายรัดของแบบแรทเช็ต 5 เมตร",
        type: "fixed",
        value: 120,
        quota: 200,
        remaining: 145,
      },
    ],
  },
];

export const MOCK_CATALOG_PRODUCTS: CatalogProductOption[] = [
  {
    _id: "PROD-101",
    sku: "RL-TOOL-48",
    name: "ชุดเครื่องมือช่าง RedLine 48 ชิ้น",
    price: 1890,
    stock: 120,
  },
  {
    _id: "PROD-105",
    sku: "RL-STRAP-05",
    name: "สายรัดของแบบแรทเช็ต 5 เมตร",
    price: 390,
    stock: 250,
  },
  {
    _id: "PROD-204",
    sku: "SC-BOX-XL",
    name: "กล่องเก็บอะไหล่กันกระแทก XL",
    price: 1250,
    stock: 65,
  },
  {
    _id: "PROD-309",
    sku: "AG-SPRAY-01",
    name: "เครื่องพ่นละอองแรงดันสูง",
    price: 2490,
    stock: 90,
  },
  {
    _id: "PROD-412",
    sku: "RL-JACK-2T",
    name: "แม่แรงยกรถไฮดรอลิก 2 ตัน",
    price: 1590,
    stock: 40,
  },
  {
    _id: "PROD-518",
    sku: "SC-TROLLEY-150",
    name: "รถเข็นพับได้อเนกประสงค์ รับน้ำหนัก 150 กก.",
    price: 1190,
    stock: 75,
  },
];

export function useFlashSales() {
  const [flashSales, setFlashSales] = useState<FlashSale[]>(INITIAL_MOCK_FLASH_SALES);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<FlashSaleStatus | "all">("all");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const filteredFlashSales = useMemo(() => {
    const q = searchQuery.toLowerCase().trim();
    return flashSales.filter((sale) => {
      const matchStatus = statusFilter === "all" || sale.status === statusFilter;
      const matchQuery =
        !q ||
        sale.name.toLowerCase().includes(q) ||
        sale.items.some(
          (item) =>
            item.productId.toLowerCase().includes(q) ||
            (item.productName && item.productName.toLowerCase().includes(q))
        );
      return matchStatus && matchQuery;
    });
  }, [flashSales, searchQuery, statusFilter]);

  const createFlashSale = useCallback(async (payload: FlashSaleFormPayload) => {
    setIsSubmitting(true);
    try {
      // TODO: แทนที่ด้วย await fetch("/api/flash-sales", { method: "POST", body: JSON.stringify(payload) })
      await new Promise((r) => setTimeout(r, 350));

      const created: FlashSale = {
        _id: `fs_${Date.now()}`,
        name: payload.name.trim(),
        startsAt: payload.startsAt,
        endsAt: payload.endsAt,
        status: payload.status,
        items: payload.items.map((item) => ({
          ...item,
          productId: item.productId.trim(),
          productName: item.productName?.trim() || undefined,
        })),
      };

      setFlashSales((prev) => [created, ...prev]);
    } finally {
      setIsSubmitting(false);
    }
  }, []);

  const updateFlashSale = useCallback(async (id: string, payload: FlashSaleFormPayload) => {
    setIsSubmitting(true);
    try {
      // TODO: แทนที่ด้วย await fetch(`/api/flash-sales/${id}`, { method: "PATCH", body: JSON.stringify(payload) })
      await new Promise((r) => setTimeout(r, 350));

      setFlashSales((prev) =>
        prev.map((sale) =>
          sale._id === id
            ? {
                ...sale,
                name: payload.name.trim(),
                startsAt: payload.startsAt,
                endsAt: payload.endsAt,
                status: payload.status,
                items: payload.items.map((item) => ({
                  ...item,
                  productId: item.productId.trim(),
                  productName: item.productName?.trim() || undefined,
                })),
              }
            : sale
        )
      );
    } finally {
      setIsSubmitting(false);
    }
  }, []);

  const changeFlashSaleStatus = useCallback(
    async (sale: FlashSale, nextStatus: FlashSaleStatus) => {
      await updateFlashSale(sale._id, {
        name: sale.name,
        startsAt: sale.startsAt,
        endsAt: sale.endsAt,
        status: nextStatus,
        items: sale.items,
      });
    },
    [updateFlashSale]
  );

  const deleteFlashSale = useCallback(async (id: string) => {
    setIsSubmitting(true);
    try {
      // TODO: แทนที่ด้วย await fetch(`/api/flash-sales/${id}`, { method: "DELETE" })
      await new Promise((r) => setTimeout(r, 300));
      setFlashSales((prev) => prev.filter((sale) => sale._id !== id));
    } finally {
      setIsSubmitting(false);
    }
  }, []);

  return {
    flashSales: filteredFlashSales,
    totalCount: flashSales.length,
    searchQuery,
    setSearchQuery,
    statusFilter,
    setStatusFilter,
    isSubmitting,
    createFlashSale,
    updateFlashSale,
    changeFlashSaleStatus,
    deleteFlashSale,
  };
}