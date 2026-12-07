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