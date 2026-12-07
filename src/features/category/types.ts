export interface Category {
  _id: string;
  name: string;
  slug: string;
  icon: string;
  sortOrder: number;
  isActive: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface CategoryFormPayload {
  name: string;
  slug?: string;
  icon?: string;
  sortOrder: number;
  isActive: boolean;
}

export type CategoryIconKey =
  | "air-conditioner"
  | "refrigerator"
  | "cleaning"
  | "kitchen"
  | "air-purifier"
  | "washing-machine"
  | "default";

export interface StorefrontCategory {
  _id: string;
  name: string;
  slug: string;
  count: number;
  iconKey?: CategoryIconKey;
  image?: string;
  parentId?: string | null;
}