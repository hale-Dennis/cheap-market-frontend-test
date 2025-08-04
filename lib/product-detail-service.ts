import type { ProductDetailResponse } from "@/types/auth"

// Mock product details for development
export const mockProductDetails: Record<string, ProductDetailResponse> = {
  "b1f5c676-97ff-469b-9886-069f8ee41c1c": {
    id: "b1f5c676-97ff-469b-9886-069f8ee41c1c",
    name: "Fresh Garden Tomatoes",
    description:
      "Juicy, vine-ripened tomatoes grown using organic farming methods. Perfect for salads, cooking, or eating fresh. These tomatoes are harvested at peak ripeness to ensure maximum flavor and nutritional value.",
    priceCents: 500,
    unit: "per bowl",
    harvestDate: "2025-07-28",
    imageUrls: [
      "/placeholder.svg?height=400&width=400",
      "/placeholder.svg?height=400&width=400",
      "/placeholder.svg?height=400&width=400",
    ],
    farmer: {
      fullName: "Kofi Anan",
      averageRating: 4.5,
    },
  },
  "c2g6d787-08gg-570c-0997-170g9ff52d2d": {
    id: "c2g6d787-08gg-570c-0997-170g9ff52d2d",
    name: "Sweet Mangoes",
    description:
      "Deliciously sweet and juicy mangoes, hand-picked when perfectly ripe. These tropical fruits are rich in vitamins and have a smooth, creamy texture that melts in your mouth.",
    priceCents: 1200,
    unit: "per piece",
    harvestDate: "2025-07-27",
    imageUrls: ["/placeholder.svg?height=400&width=400", "/placeholder.svg?height=400&width=400"],
    farmer: {
      fullName: "Ama Serwaa",
      averageRating: null,
    },
  },
  "d3h7e898-19hh-681d-1008-281h0gg63e3e": {
    id: "d3h7e898-19hh-681d-1008-281h0gg63e3e",
    name: "Organic Spinach",
    description:
      "Fresh, crisp organic spinach leaves grown without pesticides. Rich in iron, vitamins, and minerals. Perfect for salads, smoothies, or cooking. Harvested early morning to maintain freshness.",
    priceCents: 300,
    unit: "per bunch",
    harvestDate: "2025-07-29",
    imageUrls: [
      "/placeholder.svg?height=400&width=400",
      "/placeholder.svg?height=400&width=400",
      "/placeholder.svg?height=400&width=400",
    ],
    farmer: {
      fullName: "Kwame Asante",
      averageRating: 4.8,
    },
  },
  "e4i8f909-20ii-792e-2119-392i1hh74f4f": {
    id: "e4i8f909-20ii-792e-2119-392i1hh74f4f",
    name: "Sweet Corn",
    description:
      "Fresh, sweet corn cobs with tender kernels bursting with natural sweetness. Grown using sustainable farming practices and harvested at the perfect time for optimal taste and texture.",
    priceCents: 150,
    unit: "per cob",
    harvestDate: "2025-07-26",
    imageUrls: ["/placeholder.svg?height=400&width=400", "/placeholder.svg?height=400&width=400"],
    farmer: {
      fullName: "Akosua Mensah",
      averageRating: 4.2,
    },
  },
  "f5j9g010-31jj-803f-3220-403j2ii85g5g": {
    id: "f5j9g010-31jj-803f-3220-403j2ii85g5g",
    name: "Fresh Pineapples",
    description:
      "Sweet, tropical pineapples with golden flesh and incredible flavor. These pineapples are grown in optimal conditions and harvested when fully ripe for the best taste experience.",
    priceCents: 800,
    unit: "per fruit",
    harvestDate: "2025-07-25",
    imageUrls: [
      "/placeholder.svg?height=400&width=400",
      "/placeholder.svg?height=400&width=400",
      "/placeholder.svg?height=400&width=400",
    ],
    farmer: {
      fullName: "Yaw Boateng",
      averageRating: 4.7,
    },
  },
}

export class ProductDetailService {
  static async getProductDetail(productId: string): Promise<ProductDetailResponse> {
    // Check if we should use mock data
    const useMockData = process.env.NEXT_PUBLIC_USE_MOCK_DATA === "true"
    console.log("GetProductDetail - Use Mock Data:", useMockData)
    console.log("GetProductDetail - Product ID:", productId)

    if (useMockData) {
      // Simulate API delay
      await new Promise((resolve) => setTimeout(resolve, 600))

      const product = mockProductDetails[productId]

      if (!product) {
        throw new Error("Product not found")
      }

      console.log("Returning mock product detail:", product)
      return product
    }

    const response = await fetch(`/api/v1/products/${productId}`)

    if (!response.ok) {
      if (response.status === 404) {
        throw new Error("Product not found")
      }
      throw new Error("Failed to fetch product details")
    }

    const data = await response.json()
    return data.data // Unwrap from ApiResponse wrapper
  }
}
