import type {
  PlaceOrderRequest,
  PlaceOrderResponse,
  OrderConfirmationResponse,
  OrderHistoryResponse,
  OrderSummaryResponse,
} from "@/types/orders"

// Mock order storage for development
const mockOrders: Record<string, OrderConfirmationResponse> = {}
const mockOrderHistory: OrderSummaryResponse[] = []
let orderCounter = 1

// Generate mock order history data
function generateMockOrderHistory(): OrderSummaryResponse[] {
  if (mockOrderHistory.length === 0) {
    // Generate some mock orders
    const statuses = ["PENDING", "READY_FOR_PICKUP", "OUT_FOR_DELIVERY", "COMPLETED", "DISPUTED"] as const

    for (let i = 0; i < 15; i++) {
      const orderId = `order-${(i + 1).toString().padStart(4, "0")}`
      const createdAt = new Date(Date.now() - i * 24 * 60 * 60 * 1000).toISOString() // i days ago
      const status = statuses[Math.floor(Math.random() * statuses.length)]
      const finalTotalCents = Math.floor(Math.random() * 5000) + 1000 // Random price between $10-$60

      mockOrderHistory.push({
        id: orderId,
        createdAt,
        finalTotalCents,
        status,
      })
    }

    // Sort by creation date, descending (newest first)
    mockOrderHistory.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
  }

  return mockOrderHistory
}

export class OrdersService {
  private static baseUrl = "/api/v1/orders"

  static async placeOrder(orderData: PlaceOrderRequest): Promise<PlaceOrderResponse> {
    // Check if we should use mock data
    const useMockData = process.env.NEXT_PUBLIC_USE_MOCK_DATA === "true"
    console.log("PlaceOrder - Use Mock Data:", useMockData)

    if (useMockData) {
      // Simulate API delay
      await new Promise((resolve) => setTimeout(resolve, 1000))

      // Validate fulfillment type
      if (!orderData.fulfillmentType) {
        throw new Error("Fulfillment type is required")
      }

      if (orderData.fulfillmentType === "PICKUP" && !orderData.pickupLocationId) {
        throw new Error("Pickup location is required for pickup orders")
      }

      // Generate mock order ID
      const orderId = `order-${orderCounter.toString().padStart(4, "0")}`
      orderCounter++

      // Create mock order confirmation
      const mockOrder: OrderConfirmationResponse = {
        id: orderId,
        status: "PENDING",
        items: [
          {
            productId: "b1f5c676-97ff-469b-9886-069f8ee41c1c",
            name: "Fresh Garden Tomatoes",
            quantity: 2,
            priceAtPurchase: 500,
          },
          {
            productId: "c2g6d787-08gg-570c-0997-170g9ff52d2d",
            name: "Sweet Mangoes",
            quantity: 1,
            priceAtPurchase: 1200,
          },
        ],
        itemsSubtotalCents: 2200,
        deliveryFeeCents: orderData.fulfillmentType === "DELIVERY" ? 500 : 0,
        finalTotalCents: orderData.fulfillmentType === "DELIVERY" ? 2700 : 2200,
        fulfillmentType: orderData.fulfillmentType,
        createdAt: new Date().toISOString(),
      }

      // Store mock order for confirmation retrieval
      mockOrders[orderId] = mockOrder

      // Add to order history
      mockOrderHistory.unshift({
        id: orderId,
        createdAt: mockOrder.createdAt,
        finalTotalCents: mockOrder.finalTotalCents,
        status: mockOrder.status,
      })

      return { orderId }
    }

    // Real API implementation
    const accessToken = localStorage.getItem("accessToken")
    const response = await fetch(this.baseUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${accessToken}`,
      },
      body: JSON.stringify(orderData),
    })

    if (!response.ok) {
      if (response.status === 400) {
        throw new Error("Your cart is empty")
      }
      if (response.status === 422) {
        throw new Error("Invalid order data")
      }
      throw new Error("Failed to place order")
    }

    const data = await response.json()
    return data.data
  }

  static async getOrderConfirmation(orderId: string): Promise<OrderConfirmationResponse> {
    // Check if we should use mock data
    const useMockData = process.env.NEXT_PUBLIC_USE_MOCK_DATA === "true"

    if (useMockData) {
      // Simulate API delay
      await new Promise((resolve) => setTimeout(resolve, 500))

      const mockOrder = mockOrders[orderId]
      if (!mockOrder) {
        throw new Error("Order not found")
      }

      return mockOrder
    }

    // Real API implementation
    const accessToken = localStorage.getItem("accessToken")
    const response = await fetch(`${this.baseUrl}/${orderId}`, {
      method: "GET",
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
    })

    if (!response.ok) {
      if (response.status === 404) {
        throw new Error("Order not found")
      }
      throw new Error("Failed to fetch order details")
    }

    const data = await response.json()
    return data.data
  }

  static async getOrderHistory(page = 0, size = 10): Promise<OrderHistoryResponse> {
    // Check if we should use mock data
    const useMockData = process.env.NEXT_PUBLIC_USE_MOCK_DATA === "true"
    console.log("GetOrderHistory - Use Mock Data:", useMockData, "Page:", page, "Size:", size)

    if (useMockData) {
      // Simulate API delay
      await new Promise((resolve) => setTimeout(resolve, 800))

      const allOrders = generateMockOrderHistory()
      const startIndex = page * size
      const endIndex = startIndex + size
      const pageContent = allOrders.slice(startIndex, endIndex)

      const response: OrderHistoryResponse = {
        content: pageContent,
        currentPage: page,
        totalPages: Math.ceil(allOrders.length / size),
        totalElements: allOrders.length,
        size: size,
      }

      console.log("Mock order history response:", response)
      return response
    }

    // Real API implementation
    const accessToken = localStorage.getItem("accessToken")
    const queryParams = new URLSearchParams({
      page: page.toString(),
      size: size.toString(),
    })

    const response = await fetch(`/api/v1/orders?${queryParams}`, {
      method: "GET",
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
    })

    if (!response.ok) {
      throw new Error("Failed to fetch order history")
    }

    const data = await response.json()
    return data.data
  }
}
