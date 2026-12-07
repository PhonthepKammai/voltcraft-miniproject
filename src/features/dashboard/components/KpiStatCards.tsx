"use client";

import React from "react";
import Link from "next/link";
import {
  ArrowUpRight,
  Banknote,
  Package,
  ShoppingBag,
  TrendingUp,
  Users,
} from "lucide-react";
import { KpiMetric } from "@/features/dashboard/types";

const ICON_BY_ID: Record<string, React.ReactNode> = {
  revenue: <Banknote className="size-5 text-brand-600" />,
  orders: <ShoppingBag className="size-5 text-brand-600" />,
  products: <Package className="size-5 text-brand-600" />,
  users: <Users className="size-5 text-brand-600" />,
};

export function KpiStatCards({ items }: { items: KpiMetric[] }) {
  return (
    <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      {items.map((item) => {
        const isPositive = item.changePercent >= 0;

        return (
          <Link
            key={item.id}
            href={item.href}
            className="card group p-5 flex flex-col justify-between gap-3 hover:border-brand-300 transition-colors"
          >
            <div className="flex items-center justify-between">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-50 border border-brand-100">
                {ICON_BY_ID[item.id] ?? <TrendingUp className="size-5 text-brand-600" />}
              </div>

              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-700">
                {isPositive ? `+${item.changePercent}%` : `${item.changePercent}%`}
              </span>
            </div>

            <div>
              <p className="text-xs font-medium text-ink-muted">{item.label}</p>
              <div className="mt-1 flex items-baseline justify-between gap-2">
                <span className="text-2xl font-extrabold tracking-tight text-ink">
                  {item.value}
                </span>
                <ArrowUpRight className="size-4 text-ink-muted group-hover:text-brand-600 transition-colors" />
              </div>
              <p className="mt-1 text-xs text-ink-muted">{item.subLabel}</p>
            </div>
          </Link>
        );
      })}
    </section>
  );
}