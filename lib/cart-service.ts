import type { UpdateCartRequest, CartResponse } from "@/types/auth"

// Mock cart data for development
const mockCartItems: CartResponse = {
  items: [],
  totalItems: 0,
  subtotalCents: 0,
}

export class CartService {
  static async getCart(apiCall: (endpoint: string, options?: RequestInit) => Promise<Response>): Promise<CartResponse> {
    // Check if we should use mock data
    const useMockData = process.env.NEXT_PUBLIC_USE_MOCK_DATA === "true"
    console.log("GetCart - Use Mock Data:", useMockData)

    if (useMockData) {
      // Simulate API delay
      await new Promise((resolve) => setTimeout(resolve, 400))
      console.log("Returning mock cart:", mockCartItems)
      return { ...mockCartItems }
    }

    const response = await apiCall("/cart")

    if (!response.ok) {
      throw new Error("Failed to fetch cart")
    }

    const data = await response.json()
    return data.data // Unwrap from ApiResponse wrapper
  }

  static async updateCart(
    cartData: UpdateCartRequest,
    apiCall: (endpoint: string, options?: RequestInit) => Promise<Response>,
  ): Promise<CartResponse> {
    // Check if we should use mock data
    const useMockData = process.env.NEXT_PUBLIC_USE_MOCK_DATA === "true"
    console.log("UpdateCart - Use Mock Data:", useMockData)
    console.log("UpdateCart - Data:", cartData)

    if (useMockData) {
      // Simulate API delay
      await new Promise((resolve) => setTimeout(resolve, 600))

      // Validate quantity
      if (cartData.quantity < 1 || cartData.quantity > 99) {
        throw new Error("Quantity must be between 1 and 99")
      }

      // Find existing item
      const existingItemIndex = mockCartItems.items.findIndex((item) => item.productId === cartData.productId)

      if (existingItemIndex >= 0) {
        // Update existing item
        mockCartItems.items[existingItemIndex].quantity = cartData.quantity
      } else {
        // Add new item (simulate getting product details)
        const mockProductNames: Record<string, { name: string; price: number; image: string }> = {
          "b1f5c676-97ff-469b-9886-069f8ee41c1c": {
            name: "Fresh Garden Tomatoes",
            price: 500,
            image: "/placeholder.svg?height=300&width=300",
          },
          "c2g6d787-08gg-570c-0997-170g9ff52d2d": {
            name: "Sweet Mangoes",
            price: 1200,
            image: "/placeholder.svg?height=300&width=300",
          },
          "d3h7e898-19hh-681d-1008-281h0gg63e3e": {
            name: "Organic Spinach",
            price: 300,
            image: "/placeholder.svg?height=300&width=300",
          },
          "e4i8f909-20ii-792e-2119-392i1hh74f4f": {
            name: "Sweet Corn",
            price: 150,
            image: "/placeholder.svg?height=300&width=300",
          },
          "f5j9g010-31jj-803f-3220-403j2ii85g5g": {
            name: "Fresh Pineapples",
            price: 800,
            image: "/placeholder.svg?height=300&width=300",
          },
        }

        const productInfo = mockProductNames[cartData.productId]
        if (!productInfo) {
          throw new Error("Product not found")
        }

        mockCartItems.items.push({
          productId: cartData.productId,
          name: productInfo.name,
          priceCentsAtAdd: productInfo.price,
          quantity: cartData.quantity,
          primaryImageUrl: productInfo.image,
        })
      }

      // Recalculate totals
      mockCartItems.totalItems = mockCartItems.items.reduce((total, item) => total + item.quantity, 0)
      mockCartItems.subtotalCents = mockCartItems.items.reduce(
        (total, item) => total + item.priceCentsAtAdd * item.quantity,
        0,
      )

      console.log("Updated mock cart:", mockCartItems)
      return { ...mockCartItems }
    }

    const response = await apiCall("/cart", {
      method: "POST",
      body: JSON.stringify(cartData),
    })

    if (!response.ok) {
      if (response.status === 422) {
        const errorData = await response.json()
        throw new Error(errorData.message || "Product is not available for purchase")
      }
      if (response.status === 404) {
        throw new Error("Product not found")
      }
      if (response.status === 400) {
        const errorData = await response.json()
        throw new Error(errorData.message || "Invalid quantity. Must be between 1 and 99")
      }
      throw new Error("Failed to update cart")
    }

    const data = await response.json()
    return data.data // Unwrap from ApiResponse wrapper
  }

  static async removeFromCart(
    productId: string,
    apiCall: (endpoint: string, options?: RequestInit) => Promise<Response>,
  ): Promise<CartResponse> {
    // Check if we should use mock data
    const useMockData = process.env.NEXT_PUBLIC_USE_MOCK_DATA === "true"
    console.log("RemoveFromCart - Use Mock Data:", useMockData)
    console.log("RemoveFromCart - Product ID:", productId)

    if (useMockData) {
      // Simulate API delay
      await new Promise((resolve) => setTimeout(resolve, 500))

      // Remove item from mock cart
      mockCartItems.items = mockCartItems.items.filter((item) => item.productId !== productId)

      // Recalculate totals
      mockCartItems.totalItems = mockCartItems.items.reduce((total, item) => total + item.quantity, 0)
      mockCartItems.subtotalCents = mockCartItems.items.reduce(
        (total, item) => total + item.priceCentsAtAdd * item.quantity,
        0,
      )

      console.log("Updated mock cart after removal:", mockCartItems)
      return { ...mockCartItems }
    }

    const response = await apiCall(`/cart/items/${productId}`, {
      method: "DELETE",
    })

    if (!response.ok) {
      if (response.status === 404) {
        throw new Error("Item not found in cart")
      }
      throw new Error("Failed to remove item from cart")
    }

    const data = await response.json()
    return data.data // Unwrap from ApiResponse wrapper
  }
}
