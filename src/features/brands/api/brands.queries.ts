// features/catalog/api/brands.queries.ts
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { BrandListQuery } from "../contract/schema";
import { brandsApi } from "./api";
import { useToast } from "@/shared/ui/ToastProvider"; // ปรับ path ให้ตรงกับไฟล์ ToastProvider ของคุณ
import { ApiError } from "@/shared/lib/api";

export const brandKeys = { all: ["brands"] as const };

export const useBrands = (q?: BrandListQuery) =>
  useQuery({
    queryKey: [...brandKeys.all, q ?? {}],
    queryFn: () => brandsApi.list(q),
  });

export function useCreateBrand() {
  const qc = useQueryClient();
  const toast = useToast();

  return useMutation({
    mutationFn: brandsApi.create,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: brandKeys.all });
      toast.success("เพิ่มแบรนด์แล้ว");
    },
    onError: (err) => {
      if (err instanceof ApiError) {
        toast.error(err.message);
        return;
      }
      toast.error("เพิ่มแบรนด์ไม่สำเร็จ");
    },
  });
}