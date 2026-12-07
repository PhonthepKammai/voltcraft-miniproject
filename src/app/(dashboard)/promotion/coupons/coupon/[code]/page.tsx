import React from "react";
import { CouponHistoryPage } from "@/features/coupon/components/CouponHistoryPage";

interface PageProps {
  params: Promise<{ code: string }>;
}

export default async function CouponCodeHistoryRoute({ params }: PageProps) {
  const { code } = await params;
  return <CouponHistoryPage code={code} />;
}