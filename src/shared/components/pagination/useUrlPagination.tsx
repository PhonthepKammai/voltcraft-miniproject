"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useCallback, useTransition } from "react";
import { Pagination, type PaginationProps } from "./Pagination";

type Options = { defaultPageSize?: number; pageKey?: string; sizeKey?: string };

export function useUrlPagination({ defaultPageSize = 10, pageKey = "page", sizeKey = "size" }: Options = {}) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [pending, startTransition] = useTransition();

  const page = Math.max(1, Math.floor(Number(searchParams.get(pageKey))) || 1);
  const pageSize = Math.max(1, Math.floor(Number(searchParams.get(sizeKey))) || defaultPageSize);

  const update = useCallback(
    (patch: Record<string, string | null>) => {
      const next = new URLSearchParams(searchParams.toString());
      for (const [k, v] of Object.entries(patch)) {
        if (v === null) next.delete(k);
        else next.set(k, v);
      }
      const qs = next.toString();
      startTransition(() => router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false }));
    },
    [router, pathname, searchParams],
  );

  const setPage = useCallback((p: number) => update({ [pageKey]: p <= 1 ? null : String(p) }), [update, pageKey]);

  // เปลี่ยนจำนวนต่อหน้า → กลับหน้า 1 เสมอ
  const setPageSize = useCallback(
    (s: number) => update({ [sizeKey]: s === defaultPageSize ? null : String(s), [pageKey]: null }),
    [update, sizeKey, pageKey, defaultPageSize],
  );

  return { page, pageSize, setPage, setPageSize, pending };
}

/** Pagination ที่ผูกกับ URL แล้ว ใส่แค่ totalItems */
export function UrlPagination({
  totalItems,
  defaultPageSize,
  pageKey,
  sizeKey,
  ...rest
}: Pick<PaginationProps, "totalItems" | "pageSizeOptions" | "showSummary" | "className"> & Options) {
  const { page, pageSize, setPage, setPageSize, pending } = useUrlPagination({ defaultPageSize, pageKey, sizeKey });

  return (
    <Pagination
      {...rest}
      totalItems={totalItems}
      page={page}
      pageSize={pageSize}
      onPageChange={setPage}
      onPageSizeChange={setPageSize}
      pending={pending}
    />
  );
}