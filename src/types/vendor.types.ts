// for public vendor profile (getById)
export interface Vendor {
  id: string;
  userId: string;
  storeName: string;
  description: string | null;
  status: "PENDING" | "APPROVED" | "SUSPENDED";
  createdAt: string;
  logo: { url: string } | null;
  banner: { url: string } | null;
  _count?: { products: number };
}

// for vendor dashboard / settings (getMe)
export interface VendorMe {
  id: string;
  userId: string;
  storeName: string;
  description: string | null;
  status: "PENDING" | "APPROVED" | "SUSPENDED";
  createdAt: string;
  logo: { id: string; url: string; publicId?: string } | null;
  banner: { id: string; url: string; publicId?: string } | null;
  _count?: { products: number };
}

export interface CreateVendorInput {
  storeName: string;
  description?: string;
}

export interface UpdateVendorInput {
  storeName?: string;
  description?: string;
}

export interface VendorListItem {
  id: string;
  storeName: string;
  description: string | null;
  createdAt: string;
  logo: { url: string } | null;
  _count: { products: number };
}
