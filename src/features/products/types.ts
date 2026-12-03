export const PRODUCT_PAGE_SIZE = 20;

export type Product = {
  id: string;
  name: string;
  description: string | null;
  imageUrl: string;
  externalLink: string;
  createdAt: string;
};

export type ProductPage = {
  products: Product[];
  nextCursor: string | null;
};
