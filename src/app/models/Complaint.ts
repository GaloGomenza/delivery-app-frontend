export type ComplaintReason =
  | 'ORDER_NOT_DELIVERED'
  | 'MISSING_OR_DAMAGED_ITEMS'
  | 'UNJUSTIFIED_CANCELLATION'
  | 'PAYMENT_ISSUE'
  | 'OTHER';

export type ComplaintStatus = 'OPEN' | 'RESOLVED';

export const COMPLAINT_REASONS: { value: ComplaintReason; label: string }[] = [
  { value: 'ORDER_NOT_DELIVERED', label: 'Pedido no entregado' },
  { value: 'MISSING_OR_DAMAGED_ITEMS', label: 'Productos faltantes o en mal estado' },
  { value: 'UNJUSTIFIED_CANCELLATION', label: 'Cancelación injustificada' },
  { value: 'PAYMENT_ISSUE', label: 'Problema con el pago' },
  { value: 'OTHER', label: 'Otro motivo' },
];

export interface CreateComplaintRequest {
  reason: ComplaintReason;
  description: string;
  contactEmail: string;
}

export interface ResolveComplaintRequest {
  adminResponse: string;
}

export interface ComplaintOrderItem {
  productId: number;
  productName: string;
  quantity: number;
}

export interface ComplaintResponse {
  id: number;
  status: ComplaintStatus;
  reason: ComplaintReason;
  reasonLabel: string;
  description: string;
  contactEmail: string;
  adminResponse: string | null;
  createdAt: string;
  resolvedAt: string | null;

  consumerId: number;
  consumerName: string;
  consumerAccountEmail: string;

  orderId: number;
  storeName: string;
  orderStatus: string;
  paymentType: string;
  total: number;
  customerAddress: string;
  items: ComplaintOrderItem[];
}

export interface ComplaintPageResponse {
  content: ComplaintResponse[];
  page: number;
  size: number;
  totalPages: number;
  totalElements: number;
}