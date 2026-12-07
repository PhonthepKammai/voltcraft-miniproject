export interface Brand {
  _id: string;
  name: string;
  slug: string;
  logo: string;
  description: string;
  isFeatured: boolean;
  sortOrder: number;
  isActive: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface BrandFormPayload {
  name: string;
  slug?: string;
  logo?: string;
  description?: string;
  isFeatured: boolean;
  sortOrder: number;
  isActive: boolean;
}

export interface StorefrontBrand {
  _id: string;
  name: string;
  slug: string;
  logo?: string;
  productCount?: number;
}