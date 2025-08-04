// Request body for the login endpoint
export interface LoginRequest {
  email: string
  password: string
}

// Response body from a successful login or refresh
export interface JwtResponse {
  accessToken: string
  refreshToken: string
}

// Request body for POST /auth/register
export interface RegisterRequest {
  fullName: string
  email: string
  password: string
  region: string
}

// Request body for PUT /buyer/profile
export interface UpdateBuyerProfileRequest {
  fullName?: string
  deliveryAddress?: {
    street: string
    town: string
    gpsAddress?: string
  }
}

// Data object for GET /buyer/profile
export interface BuyerProfileResponse {
  fullName: string
  email: string
  region: string
  deliveryAddress?: {
    street: string
    town: string
    gpsAddress?: string
  }
}

// User roles for role-based routing
export type UserRole = "ADMIN" | "BUYER"

// Decoded JWT payload structure
export interface JwtPayload {
  sub: string // user email
  role: UserRole
  exp: number
  iat: number
}

// Authentication context state
export interface AuthState {
  isAuthenticated: boolean
  user: JwtPayload | null
  isLoading: boolean
}

// Request body sent to the POST /admin/farmers endpoint
export interface CreateFarmerRequest {
  fullName: string
  email: string
  phoneNumber: string
  region: string
}

// Data object returned on a successful creation
export interface FarmerResponse {
  id: string // UUID
  fullName: string
  email: string
  phoneNumber: string
  region: string
  accountStatus: "ACTIVE" | "SUSPENDED"
  createdAt: string // ISO 8601 Date
}

// The generic wrapper for any paginated API response
export interface PaginatedResponse<T> {
  content: T[]
  currentPage: number
  totalPages: number
  totalElements: number
  size: number
}

// Pagination parameters for API requests
export interface PaginationParams {
  page: number
  size: number
}

// Request body for POST and PUT category requests
export interface CategoryRequest {
  name: string
}

// Data object for a single category in a response
export interface CategoryResponse {
  id: string // UUID
  name: string
}

// Request body for POST /admin/products
export interface CreateProductRequest {
  farmerId: string // UUID
  categoryId: string // UUID
  name: string
  description?: string
  priceCents: number
  unit: string
  harvestDate: string // "YYYY-MM-DD" format
  imageUrls: string[] // 1 to 5 URLs
}

// Data object for a single product in a response
export interface ProductResponse {
  id: string // UUID
  farmerId: string // UUID
  categoryId: string // UUID
  name: string
  priceCents: number
  unit: string
  imageUrls: string[]
  listingStatus: "ACTIVE" | "INACTIVE" | "SOLD_OUT"
  createdAt: string // ISO 8601 Date
}

// The shape of a single product card in the catalog
export interface ProductCardResponse {
  id: string // UUID
  name: string
  priceCents: number
  unit: string
  primaryImageUrl: string | null
}

// Nested object containing the farmer's details
export interface FarmerInfo {
  fullName: string
  averageRating: number | null
}

// The main data object for the product detail response
export interface ProductDetailResponse {
  id: string // UUID
  name: string
  description?: string
  priceCents: number
  unit: string
  harvestDate: string // "YYYY-MM-DD"
  imageUrls: string[]
  farmer: FarmerInfo
}

// Predefined regions for Ghana
export const GHANA_REGIONS = [
  "GREATER_ACCRA",
  "ASHANTI",
  "WESTERN",
  "CENTRAL",
  "VOLTA",
  "EASTERN",
  "NORTHERN",
  "UPPER_EAST",
  "UPPER_WEST",
  "BRONG_AHAFO",
  "WESTERN_NORTH",
  "AHAFO",
  "BONO_EAST",
  "NORTH_EAST",
  "SAVANNAH",
  "OTI",
] as const

export type GhanaRegion = (typeof GHANA_REGIONS)[number]

// Request body for POST /cart
export interface UpdateCartRequest {
  productId: string // UUID
  quantity: number // 1-99
}

// A single item within the cart
export interface CartItem {
  productId: string // UUID
  name: string
  priceCentsAtAdd: number
  quantity: number
  primaryImageUrl: string | null
}

// The main data object for the cart response
export interface CartResponse {
  items: CartItem[]
  totalItems: number
  subtotalCents: number
}

// The shape of the nested Address object
export interface Address {
  street: string
  town: string
  gpsAddress?: string
}

// The shape of a single pickup location object
export interface PickupLocationResponse {
  id: string // UUID
  name: string
  address: Address
  region: string
  operatingHours?: string
}

// Fulfillment method types
export type FulfillmentMethod = "HOME_DELIVERY" | "PICKUP_POINT"

// Checkout state interface
export interface CheckoutState {
  fulfillmentMethod: FulfillmentMethod | null
  selectedPickupLocationId: string | null
  deliveryFeeCents: number
  totalCents: number
}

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
