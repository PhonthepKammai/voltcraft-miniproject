import { HeroBannerSection } from "@/features/banner/components/HeroBannerSection";
import { HeroBanner } from "@/features/banner/types";
import { BrandSection } from "@/features/brands/components/BrandSection";
import { CategorySection } from "@/features/category/components/CategorySection";
import { CouponSection } from "@/features/coupon/components/CouponSection";
import { FlashSaleSection } from "@/features/flash-sale/components/FlashSaleSection";
import { ProductSection } from "@/features/product/components/ProductSection";
import Footer from "@/shared/layout/Footer";

export const dynamic = "force-dynamic";

const TEST_BANNERS: HeroBanner[] = [
  {
    _id: "bnr_1",
    title: "เครื่องปรับอากาศ Inverter ประหยัดไฟเบอร์ 5",
    subtitle: "ฟรีค่าติดตั้งมาตรฐาน + ผ่อน 0% นานสูงสุด 10 เดือน เฉพาะรุ่นที่ร่วมรายการ",
    badgeText: "โปรประจำเดือน",
    imageUrl:
      "https://images.unsplash.com/photo-1581092918056-0c4c3acd3789?auto=format&fit=crop&w=1400&q=80",
    ctaLabel: "ช้อปเครื่องปรับอากาศ",
    href: "/?q=แอร์",
    order: 1,
    status: "active",
  },
  {
    _id: "bnr_2",
    title: "ตู้เย็น & เครื่องซักผ้า ส่งฟรีทั่วประเทศ",
    subtitle: "เมื่อช้อปครบ 1,500 บาท รับประกันศูนย์แท้ 100% พร้อมบริการดูแลหลังการขาย",
    badgeText: "ส่งฟรี + ติดตั้ง",
    imageUrl:
      "https://images.unsplash.com/photo-1556909114-f6e7ad7d3136?auto=format&fit=crop&w=1400&q=80",
    ctaLabel: "ดูสินค้าทั้งหมด",
    href: "/",
    order: 2,
    status: "active",
  },
];

export default async function HomePage() {
  return (
    <main className="min-h-screen bg-canvas pb-10">
      <HeroBannerSection banners={TEST_BANNERS} />
      <CategorySection />
      <FlashSaleSection />
      <CouponSection />
      <BrandSection />
      <ProductSection />
      <Footer />
    </main>
  );
}