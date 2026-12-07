import {
  BadgeCheck,
  FolderTree,
  LayoutDashboard,
  Package,
  ShoppingCart,
  TicketPercent,
  Truck,
  User,
  Warehouse,
  Zap,
  type LucideIcon,
} from "lucide-react";

// ปรับชื่อ role ให้ตรงกับของโปรเจค
export type Role =  | "admin" | "sales" | "warehouse";

export type NavItem = {
  label: string;
  href: string;
  icon: LucideIcon;
  roles: Role[];
  badge?: string;
  /** active เฉพาะ path ตรงกันเป๊ะ (ใช้กับหน้า dashboard) */
  exact?: boolean;
};

export type NavGroup = {
  id: string;
  /** ไม่ใส่ = ไม่มีหัวข้อ และไม่พับได้ */
  label?: string;
  items: NavItem[];
};

export const ROLE_LABEL: Record<Role, string> = {
  admin: "ผู้ดูแลระบบ",
  sales: "ฝ่ายขาย",
  warehouse: "คลังสินค้า",
};

export const ACCOUNT_HREF = "/dashboard/account";

const ALL: Role[] = ["admin", "sales", "warehouse"];

export const NAV_GROUPS: NavGroup[] = [
  {
    id: "overview",
    items: [{ label: "แดชบอร์ด", href: "/dashboard", icon: LayoutDashboard, roles: ALL, exact: true }],
  },
  {
    id: "user",
    items: [{ label: "ผู้ใช้งาน", href: "/user", icon: User, roles: ["admin"], exact: true }],
  },
  {
    id: "catalog",
    label: "แคตตาล็อก",
    items: [
      { label: "สินค้า", href: "/catalog/products", icon: Package, roles: ALL },
      { label: "แบรนด์", href: "/catalog/brands", icon: BadgeCheck, roles: ["admin", "sales"] },
      { label: "หมวดหมู่", href: "/catalog/categories", icon: FolderTree, roles: ["admin", "sales"] },
    ],
  },
  {
    id: "promotion",
    label: "โปรโมชั่น",
    items: [
      { label: "แฟลชเซลล์", href: "/promotion/flash-sales", icon: Zap, roles: ["admin", "sales"], badge: "HOT" },
      { label: "คูปอง", href: "/promotion/coupons", icon: TicketPercent, roles: ["admin", "sales"] },
    ],
  },
  {
    id: "sales",
    label: "การขาย",
    items: [{ label: "คำสั่งซื้อ", href: "/sales/orders", icon: ShoppingCart, roles: ["admin", "sales"] }],
  },
  {
    id: "warehouse",
    label: "คลังสินค้า",
    items: [
      { label: "สต็อกสินค้า", href: "/dashboard/inventory", icon: Warehouse, roles: ["admin", "warehouse"] },
      { label: "การจัดส่ง", href: "/dashboard/shipments", icon: Truck, roles: ["admin", "warehouse"] },
    ],
  },
  {
    id: "warehouse",
    label: "คลังสินค้า",
    items: [
      { label: "สต็อกสินค้า", href: "/dashboard/inventory", icon: Warehouse, roles: ["admin", "warehouse"] },
      { label: "การจัดส่ง", href: "/dashboard/shipments", icon: Truck, roles: ["admin", "warehouse"] },
    ],
  },
];

/** กรองตาม role และตัดกลุ่มที่ไม่เหลือเมนูออก */
export function getNavForRole(role: Role): NavGroup[] {
  return NAV_GROUPS.map((g) => ({ ...g, items: g.items.filter((i) => i.roles.includes(role)) })).filter(
    (g) => g.items.length > 0,
  );
}