import { buildEmailAvatarDataUrl, createCleanRedBadgeDataUrl } from "@/server/models/media";
import { PageTransition } from "@/shared/components/page-transition/PageTransition";
import Header from "@/shared/layout/Header";
// import Footer from "@/modules/catalog/components/Footer";
// import CartDrawer from "@/modules/cart-checkout/components/CartDrawer";
buildEmailAvatarDataUrl("phonthep@voltcraft.co.th")
export default function ShopLayout({ children }: { children: React.ReactNode }) {


  return (
    <div className="flex min-h-screen flex-col bg-[#f5f5f5]">
      <Header />
      <main className="flex-1">
        <PageTransition>{children}</PageTransition>
      </main>
      {/* <Footer /> */}
      {/* <CartDrawer /> */}
    </div>
  );
}