"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";

/* ----------------------------- types ----------------------------- */

export type PaginationProps = {
  /** หน้าปัจจุบัน (เริ่มที่ 1) */
  page: number;
  pageSize: number;
  totalItems: number;
  onPageChange: (page: number) => void;
  /** ใส่เพื่อแสดงตัวเลือกจำนวนต่อหน้า */
  onPageSizeChange?: (size: number) => void;
  pageSizeOptions?: number[];
  /** กำลังโหลดหน้าใหม่ → จางลงและกดไม่ได้ */
  pending?: boolean;
  showSummary?: boolean;
  className?: string;
};

type Item = number | "dots-l" | "dots-r";

/* ----------------------------- logic ----------------------------- */

/**
 * คืนรายการช่องแสดงผล "จำนวนคงที่ 7 ช่อง" เสมอ (เมื่อหน้ามากกว่า 7)
 * ตำแหน่งแถบแดงจึงคำนวณจาก index ตรง ๆ ได้ และความกว้างไม่กระโดดตอนเปลี่ยนหน้า
 */
export function getPageItems(current: number, total: number): Item[] {
  const slots = 7;
  if (total <= slots) return Array.from({ length: total }, (_, i) => i + 1);

  const range = (a: number, b: number) => Array.from({ length: b - a + 1 }, (_, i) => a + i);
  const left = Math.max(current - 1, 1);
  const right = Math.min(current + 1, total);
  const dotsLeft = left > 2;
  const dotsRight = right < total - 1;

  if (!dotsLeft && dotsRight) return [...range(1, 5), "dots-r", total];
  if (dotsLeft && !dotsRight) return [1, "dots-l", ...range(total - 4, total)];
  return [1, "dots-l", ...range(left, right), "dots-r", total];
}

/** ตัดข้อมูลฝั่ง client (ถ้าข้อมูลทั้งหมดอยู่ในมือแล้ว) */
export function paginate<T>(items: T[], page: number, pageSize: number): T[] {
  return items.slice((page - 1) * pageSize, page * pageSize);
}

/* ----------------------------- component ----------------------------- */

export function Pagination({
  page,
  pageSize,
  totalItems,
  onPageChange,
  onPageSizeChange,
  pageSizeOptions = [10, 20, 50],
  pending = false,
  showSummary = true,
  className = "",
}: PaginationProps) {
  if (totalItems <= 0) return null;

  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));
  const current = Math.min(Math.max(page, 1), totalPages);
  const items = getPageItems(current, totalPages);
  const activeIndex = items.indexOf(current);

  const from = (current - 1) * pageSize + 1;
  const to = Math.min(current * pageSize, totalItems);

  const go = (p: number) => {
    if (pending || p < 1 || p > totalPages || p === current) return;
    onPageChange(p);
  };

  const hasSizeSelect = !!onPageSizeChange;
  // หน้าเดียวและไม่มีตัวเลือกจำนวนต่อหน้า → ไม่ต้องแสดงตัวเลื่อนหน้า
  const showNav = totalPages > 1;

  return (
    <div
      className={`flex flex-col items-center gap-3 transition-opacity duration-200 sm:flex-row sm:justify-between ${
        pending ? "pointer-events-none opacity-60" : ""
      } ${className}`}
    >
      {/* ---------- summary + page size ---------- */}
      <div className="flex w-full items-center justify-between gap-3 text-sm text-ink-muted sm:w-auto sm:justify-start">
        {showSummary && (
          <p>
            แสดง <b className="font-semibold text-ink">{from.toLocaleString()}–{to.toLocaleString()}</b> จาก{" "}
            <b className="font-semibold text-ink">{totalItems.toLocaleString()}</b> รายการ
          </p>
        )}
        {hasSizeSelect && (
          <label className="flex items-center gap-2">
            <span className="sr-only sm:not-sr-only">ต่อหน้า</span>
            <select
              value={pageSize}
              onChange={(e) => onPageSizeChange(Number(e.target.value))}
              className="field w-auto cursor-pointer py-1.5 pr-8"
            >
              {pageSizeOptions.map((n) => (
                <option key={n} value={n}>
                  {n}
                </option>
              ))}
            </select>
          </label>
        )}
      </div>

      {showNav && (
        <nav aria-label="เลื่อนหน้า" className="flex items-center gap-1">
          <ArrowButton dir="prev" disabled={current === 1} onClick={() => go(current - 1)} />

          {/* ---------- mobile: แถบย่อ ---------- */}
          <span
            aria-live="polite"
            className="flex h-10 min-w-24 items-center justify-center gap-1 rounded-xl bg-brand-50 px-3 text-sm font-semibold text-brand-700 sm:hidden"
          >
            <span key={current} className="inline-block animate-page-num">
              {current}
            </span>
            <span className="text-brand-300">/</span>
            <span>{totalPages}</span>
          </span>

          {/* ---------- desktop: เลขหน้า + แถบเลื่อน ---------- */}
          <ol className="relative hidden items-center gap-(--gap) [--gap:0.25rem] [--slot:2.5rem] sm:flex">
            {/* แถบแดงที่เลื่อนไปตามหน้าที่เลือก */}
            <li
              aria-hidden
              style={{ "--i": activeIndex } as React.CSSProperties}
              className="absolute left-0 top-0 h-full w-(--slot) translate-x-[calc(var(--i)*(var(--slot)+var(--gap)))] rounded-xl bg-brand-600 shadow-brand transition-[translate] duration-300 ease-[cubic-bezier(0.34,1.3,0.64,1)] motion-reduce:transition-none"
            />

            {items.map((item) =>
              typeof item === "number" ? (
                <li key={item}>
                  <button
                    type="button"
                    onClick={() => go(item)}
                    aria-label={`ไปหน้า ${item}`}
                    aria-current={item === current ? "page" : undefined}
                    className={`relative flex h-10 w-(--slot) items-center justify-center rounded-xl text-sm font-semibold tabular-nums transition-[color,background-color,scale] duration-200 active:scale-90 ${
                      item === current
                        ? "text-white"
                        : "text-slate-600 hover:bg-brand-50 hover:text-brand-700"
                    }`}
                  >
                    {item === current ? (
                      <span key={item} className="animate-page-num">
                        {item}
                      </span>
                    ) : (
                      item
                    )}
                  </button>
                </li>
              ) : (
                <li
                  key={item}
                  aria-hidden
                  className="flex h-10 w-(--slot) items-center justify-center text-slate-300"
                >
                  …
                </li>
              ),
            )}
          </ol>

          <ArrowButton dir="next" disabled={current === totalPages} onClick={() => go(current + 1)} />
        </nav>
      )}
    </div>
  );
}

function ArrowButton({
  dir,
  disabled,
  onClick,
}: {
  dir: "prev" | "next";
  disabled: boolean;
  onClick: () => void;
}) {
  const Icon = dir === "prev" ? ChevronLeft : ChevronRight;
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label={dir === "prev" ? "หน้าก่อนหน้า" : "หน้าถัดไป"}
      className="group flex size-10 items-center justify-center rounded-xl border border-line bg-surface text-slate-500 transition-[color,background-color,border-color,scale] duration-200 hover:border-brand-300 hover:bg-brand-50 hover:text-brand-600 active:scale-90 disabled:pointer-events-none disabled:opacity-40"
    >
      <Icon
        className={`size-5 transition-transform duration-200 ${
          dir === "prev" ? "group-hover:-translate-x-0.5" : "group-hover:translate-x-0.5"
        }`}
      />
    </button>
  );
}