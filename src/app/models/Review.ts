export interface ReviewItem {
  productName: string;
  price: number;
  quantity: number;
}

export interface Review {
  id: number;
  orderId: number;
  storeId: number;
  storeName: string;
  consumerId: number;
  consumerName: string;
  rating: number;
  comment: string | null;
  items: ReviewItem[];
  createdAt: string;
}

export interface CreateReviewRequest {
  orderId: number;
  rating: number;
  comment?: string;
}

export interface StoreReviewSummary {
  storeId: number;
  averageRating: number;
  totalReviews: number;
}