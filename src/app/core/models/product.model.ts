export interface Category {
  id: number;
  name: string;
  slug: string;
  description: string;
  image: string;
  parent: number;
}

export interface ProductAttribute {
  name: string;
  options: string[];
}

export interface ProductVariationAttribute {
  name: string;
  option: string;
}

export interface ProductVariation {
  id: number;
  price: number;
  regularPrice: number;
  stockQuantity: number;
  inStock: boolean;
  weight: number;
  attributes: ProductVariationAttribute[];
  image?: string;
}

export interface VariationWithStock extends ProductVariation {
  keepQty: number;
  availableQty: number;
}

export interface ProductReview {
  id: number;
  reviewerName: string;
  rating: number;
  review: string;
  createdAt: string;
}

export interface Product {
  id: number;
  title: string;
  categorySlugs: string[];
  categoryNames: string[];
  price: number;
  regularPrice: number;
  stockQuantity: number;
  inStock: boolean;
  weight: number;
  featuredSrc: string;
  images: string[];
  shortDescription: string;
  description: string;
  averageRating: number;
  attributes: ProductAttribute[];
  variations: ProductVariation[];
  reviews: ProductReview[];
  featured?: boolean;
}

export interface ProductWithStock extends Omit<Product, 'variations'> {
  keepQty: number;
  availableQty: number;
  variations: VariationWithStock[];
}
