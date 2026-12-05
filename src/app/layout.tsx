import type { Metadata } from "next";
import { Geist, Geist_Mono, Noto_Sans_Thai } from "next/font/google";
import "./globals.css";
import { ToastProvider } from "@/shared/ui/ToastProvider";
import { ConfirmProvider } from "@/shared/ui/ConfirmProvider";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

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

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="th"
      className={`${notoSansThai.variable} ${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <ToastProvider position="top-center">
          <ConfirmProvider>
              {children}
          </ConfirmProvider>
        </ToastProvider>
      </body>
    </html>
  );
}
