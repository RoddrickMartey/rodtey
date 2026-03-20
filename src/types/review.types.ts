export interface Review {
  id: string;
  rating: number;
  comment: string | null;
  createdAt: string;
  user: {
    name: string;
    avatar: { url: string } | null;
  };
  product?: {
    id: string;
    name: string;
    slug: string;
    images: { url: string }[];
  };
}

export interface CreateReviewInput {
  productId: string;
  rating: number;
  comment?: string;
}

export interface UpdateReviewInput {
  rating?: number;
  comment?: string;
}
