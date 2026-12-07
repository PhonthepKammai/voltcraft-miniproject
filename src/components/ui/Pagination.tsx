"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/cn";
import { IconButton } from "./IconButton";

type PageItem = number | "start-ellipsis" | "end-ellipsis";

const range = (from: number, to: number) =>
  Array.from({ length: to - from + 1 }, (_, i) => from + i);

/**
 * สร้างรายการเลขหน้าพร้อม "…" เช่น [1, "…", 4, 5, 6, "…", 20]
 * จำนวนปุ่มคงที่เสมอ (siblings*2 + 5) ทำให้ปุ่มไม่ขยับเวลาเปลี่ยนหน้า
 */
export function getPageItems(page: number, totalPages: number, siblings = 1): PageItem[] {
  if (totalPages <= siblings * 2 + 5) return range(1, totalPages);

  const left = Math.max(page - siblings, 1);
  const right = Math.min(page + siblings, totalPages);
  const showStartDots = left > 2;
  const showEndDots = right < totalPages - 1;
  const edgeCount = 3 + siblings * 2;

  if (!showStartDots && showEndDots) return [...range(1, edgeCount), "end-ellipsis", totalPages];
  if (showStartDots && !showEndDots)
    return [1, "start-ellipsis", ...range(totalPages - edgeCount + 1, totalPages)];
  return [1, "start-ellipsis", ...range(left, right), "end-ellipsis", totalPages];
}

export interface PaginationProps {
  page: number;
  pageSize: number;
  total: number;
  onPageChange: (page: number) => void;
  /** ไม่ส่ง = ไม่แสดงตัวเลือกจำนวนต่อหน้า */
  onPageSizeChange?: (size: number) => void;
  pageSizeOptions?: readonly number[];
  siblingCount?: number;
  disabled?: boolean;
  className?: string;
}

export function Pagination({
  page,
  pageSize,
  total,
  onPageChange,
  onPageSizeChange,
  pageSizeOptions = [10, 20, 50],
  siblingCount = 1,
  disabled,
  className,
}: PaginationProps) {
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const current = Math.min(Math.max(page, 1), totalPages);
  const from = total === 0 ? 0 : (current - 1) * pageSize + 1;
  const to = Math.min(current * pageSize, total);

  const go = (target: number) => {
    if (!disabled && target >= 1 && target <= totalPages && target !== current) {
      onPageChange(target);
    }
  };

  return (
    <nav
      aria-label="การแบ่งหน้า"
      className={cn("flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between", className)}
    >
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-ink-muted">
        <span>
          แสดง {from.toLocaleString("th-TH")}–{to.toLocaleString("th-TH")} จาก{" "}
          {total.toLocaleString("th-TH")} รายการ
        </span>
        {onPageSizeChange && (
          <label className="flex items-center gap-2">
            แสดงหน้าละ
            <select
              value={pageSize}
              disabled={disabled}
              onChange={(e) => onPageSizeChange(Number(e.target.value))}
              className="rounded-lg border border-line bg-surface px-2 py-1.5 text-sm text-ink hover:border-brand-300 disabled:opacity-60"
            >
              {pageSizeOptions.map((size) => (
                <option key={size} value={size}>
                  {size}
                </option>
              ))}
            </select>
          </label>
        )}
      </div>

      <div className="flex items-center gap-1">
        <IconButton
          label="หน้าก่อนหน้า"
          onClick={() => go(current - 1)}
          disabled={disabled || current === 1}
        >
          <ChevronLeft className="size-5" />
        </IconButton>

        {/* จอเล็ก: แสดงแค่ "หน้า x / y" */}
        <span className="px-2 text-sm text-ink-muted sm:hidden">
          หน้า {current} / {totalPages}
        </span>

        <ul className="hidden items-center gap-1 sm:flex">
          {getPageItems(current, totalPages, siblingCount).map((item) => (
            <li key={item}>
              {typeof item === "number" ? (
                <button
                  type="button"
                  onClick={() => go(item)}
                  disabled={disabled}
                  aria-label={`หน้า ${item}`}
                  aria-current={item === current ? "page" : undefined}
                  className={cn(
                    "inline-flex size-9 items-center justify-center rounded-lg text-sm font-semibold transition disabled:pointer-events-none",
                    item === current
                      ? "bg-brand-600 text-white shadow-brand"
                      : "text-ink hover:bg-brand-50 hover:text-brand-600",
                  )}
                >
                  {item}
                </button>
              ) : (
                <span
                  aria-hidden
                  className="inline-flex size-9 items-center justify-center text-ink-muted"
                >
                  …
                </span>
              )}
            </li>
          ))}
        </ul>

        <IconButton
          label="หน้าถัดไป"
          onClick={() => go(current + 1)}
          disabled={disabled || current === totalPages}
        >
          <ChevronRight className="size-5" />
        </IconButton>
      </div>
    </nav>
  );
}
