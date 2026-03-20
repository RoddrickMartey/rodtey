export interface Category {
  id: string;
  name: string;
  slug: string;
  image: { url: string } | null;
  _count?: { products: number };
}

export interface CreateCategoryInput {
  name: string;
}

export interface UpdateCategoryInput {
  name?: string;
}
