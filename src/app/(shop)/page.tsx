// import { listCategories, listProducts } from "@/modules/catalog/catalog.service";
// import StorefrontShell from "@/modules/catalog/components/StorefrontShell";

import { buildEmailAvatarDataUrl, createCleanRedBadgeDataUrl } from "@/server/models/media";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  //   const [products, categories] = await Promise.all([
  //     listProducts(),
  //     listCategories(),
  //   ]);

  const avatarSrc = buildEmailAvatarDataUrl("phonthep@voltcraft.co.th");
  const iconSrc = createCleanRedBadgeDataUrl("Air Converter", "icon");
  const logoSrc = createCleanRedBadgeDataUrl("VoltCraft Pro", "logo");

  return(
    <div className="flex items-center gap-4 p-4">
      <img src={avatarSrc} alt="Avatar" className="h-12 w-12 rounded-full" />
      <img src={iconSrc} alt="Category Icon" className="h-12 w-12 rounded-full" />
      <img src={logoSrc} alt="Brand Logo" className="h-10 w-auto" />
    </div>
  );
}