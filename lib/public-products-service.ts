import type { ProductCardResponse, CategoryResponse, PaginatedResponse, GhanaRegion } from "@/types/auth"

// Mock product cards for the public catalog
export const mockProductCards: ProductCardResponse[] = [
  {
    id: "b1f5c676-97ff-469b-9886-069f8ee41c1c",
    name: "Fresh Garden Tomatoes",
    priceCents: 500,
    unit: "per bowl",
    primaryImageUrl: "/placeholder.svg?height=300&width=300",
  },
  {
    id: "c2g6d787-08gg-570c-0997-170g9ff52d2d",
    name: "Sweet Mangoes",
    priceCents: 1200,
    unit: "per piece",
    primaryImageUrl: "/placeholder.svg?height=300&width=300",
  },
  {
    id: "d3h7e898-19hh-681d-1008-281h0gg63e3e",
    name: "Organic Spinach",
    priceCents: 300,
    unit: "per bunch",
    primaryImageUrl: "/placeholder.svg?height=300&width=300",
  },
  {
    id: "e4i8f909-20ii-792e-2119-392i1hh74f4f",
    name: "Sweet Corn",
    priceCents: 150,
    unit: "per cob",
    primaryImageUrl: "/placeholder.svg?height=300&width=300",
  },
  {
    id: "f5j9g010-31jj-803f-3220-403j2ii85g5g",
    name: "Fresh Pineapples",
    priceCents: 800,
    unit: "per fruit",
    primaryImageUrl: "/placeholder.svg?height=300&width=300",
  },
  {
    id: "g6k0h121-42kk-914g-4331-514k3jj96h6h",
    name: "Green Beans",
    priceCents: 400,
    unit: "per bag",
    primaryImageUrl: "/placeholder.svg?height=300&width=300",
  },
  {
    id: "h7l1i232-53ll-025h-5442-625l4kk07i7i",
    name: "Ripe Bananas",
    priceCents: 200,
    unit: "per bunch",
    primaryImageUrl: "/placeholder.svg?height=300&width=300",
  },
  {
    id: "i8m2j343-64mm-136i-6553-736m5ll18j8j",
    name: "Red Onions",
    priceCents: 350,
    unit: "per bag",
    primaryImageUrl: "/placeholder.svg?height=300&width=300",
  },
]

// Mock categories for public access
export const mockPublicCategories: CategoryResponse[] = [
  {
    id: "960dc3e2-5216-4007-b43d-6dc2a7c0fd22",
    name: "Vegetables",
  },
  {
    id: "a3b8e7c1-9f0a-4b2d-8e3f-1c7b6a9d0e1f",
    name: "Fruits",
  },
  {
    id: "b4c9f8d2-0e1b-5c3e-9f4g-2d8c7b0e2g3h",
    name: "Grains",
  },
  {
    id: "c5d0g9e3-1f2c-6d4f-0g5h-3e9d8c1f3h4i",
    name: "Legumes",
  },
]

interface GetProductsParams {
  region: GhanaRegion
  categoryId?: string
  page?: number
  size?: number
}

export class PublicProductsService {
  static async getProducts(params: GetProductsParams): Promise<PaginatedResponse<ProductCardResponse>> {
    const { region, categoryId, page = 0, size = 20 } = params

    // Check if we should use mock data
    const useMockData = process.env.NEXT_PUBLIC_USE_MOCK_DATA === "true"
    console.log("GetProducts - Use Mock Data:", useMockData)
    console.log("GetProducts - Params:", params)

    if (useMockData) {
      // Simulate API delay
      await new Promise((resolve) => setTimeout(resolve, 800))

      // Filter products by category if specified
      let filteredProducts = [...mockProductCards]

      if (categoryId) {
        // For demo purposes, we'll simulate category filtering
        // In reality, this would be done by the backend
        const categoryMap: Record<string, string[]> = {
          "960dc3e2-5216-4007-b43d-6dc2a7c0fd22": [
            "Fresh Garden Tomatoes",
            "Organic Spinach",
            "Green Beans",
            "Red Onions",
          ], // Vegetables
          "a3b8e7c1-9f0a-4b2d-8e3f-1c7b6a9d0e1f": ["Sweet Mangoes", "Fresh Pineapples", "Ripe Bananas"], // Fruits
          "b4c9f8d2-0e1b-5c3e-9f4g-2d8c7b0e2g3h": ["Sweet Corn"], // Grains
        }

        const categoryProducts = categoryMap[categoryId] || []
        filteredProducts = filteredProducts.filter((product) => categoryProducts.includes(product.name))
      }

      // Simulate pagination
      const startIndex = page * size
      const endIndex = Math.min(startIndex + size, filteredProducts.length)
      const content = filteredProducts.slice(startIndex, endIndex)

      const result = {
        content,
        currentPage: page,
        totalPages: Math.ceil(filteredProducts.length / size),
        totalElements: filteredProducts.length,
        size,
      }

      console.log("Mock products result:", result)
      return result
    }

    // Build query parameters
    const searchParams = new URLSearchParams({
      region,
      page: page.toString(),
      size: size.toString(),
    })

    if (categoryId) {
      searchParams.append("categoryId", categoryId)
    }

    const response = await fetch(`/api/v1/products?${searchParams.toString()}`)

    if (!response.ok) {
      if (response.status === 400) {
        throw new Error("Region parameter is required")
      }
      throw new Error("Failed to fetch products")
    }

    const data = await response.json()
    return data.data // Unwrap from ApiResponse wrapper
  }

  static async getCategories(): Promise<CategoryResponse[]> {
    // Check if we should use mock data
    const useMockData = process.env.NEXT_PUBLIC_USE_MOCK_DATA === "true"
    console.log("GetCategories - Use Mock Data:", useMockData)

    if (useMockData) {
      // Simulate API delay
      await new Promise((resolve) => setTimeout(resolve, 400))
      console.log("Returning mock public categories:", mockPublicCategories)
      return [...mockPublicCategories]
    }

    const response = await fetch("/api/v1/categories")

    if (!response.ok) {
      throw new Error("Failed to fetch categories")
    }

    const data = await response.json()
    return data.data // Unwrap from ApiResponse wrapper
  }
}
