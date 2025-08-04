// Request body for POST /orders
export interface PlaceOrderRequest {
  fulfillmentType: "DELIVERY" | "PICKUP"
  pickupLocationId?: string // UUID, required if fulfillmentType is 'PICKUP'
}

// Data object from a successful POST /orders response
export interface PlaceOrderResponse {
  orderId: string // UUID
}

// A single item within the order confirmation
export interface OrderItem {
  productId: string // UUID
  name: string
  quantity: number
  priceAtPurchase: number // In Cents
}

// Order status types
export type OrderStatus = "PENDING" | "READY_FOR_PICKUP" | "OUT_FOR_DELIVERY" | "COMPLETED" | "DISPUTED"

// The main data object for the GET /orders/{orderId} response
export interface OrderConfirmationResponse {
  id: string // UUID
  status: OrderStatus
  items: OrderItem[]
  itemsSubtotalCents: number
  deliveryFeeCents: number
  finalTotalCents: number
  fulfillmentType: "DELIVERY" | "PICKUP"
  createdAt: string // ISO 8601 Date
}

// The shape of a single order summary in the list
export interface OrderSummaryResponse {
  id: string // UUID
  createdAt: string // ISO 8601 Date
  finalTotalCents: number
  status: OrderStatus
}

// The generic wrapper for any paginated API response
export interface PaginatedResponse<T> {
  content: T[]
  currentPage: number
  totalPages: number
  totalElements: number
  size: number
}

// Type for order history list
export type OrderHistoryResponse = PaginatedResponse<OrderSummaryResponse>
