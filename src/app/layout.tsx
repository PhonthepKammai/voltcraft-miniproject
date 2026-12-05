import type { Metadata } from "next";
import "./globals.css";
import { Noto_Sans_Thai } from "next/font/google";
import { Providers } from "./providers";

const notoSansThai = Noto_Sans_Thai({
  variable: "--font-noto-sans-thai",
  subsets: ["thai", "latin"],
  weight: ["300", "400", "500", "600", "700"], // เลือกน้ำหนักที่ใช้งาน
  display: "swap",
});

export const metadata: Metadata = {
  title: "VoltCraft - ช้อปเครื่องใช้ไฟฟ้าออนไลน์",
  description: "ร้านเครื่องใช้ไฟฟ้าออนไลน์ ส่งถึงบ้านพร้อมบริการติดตั้ง",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="th" className={`${notoSansThai.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
