import type { CreateProductRequest, ProductResponse } from "@/types/auth"

// Mock products data for development
export const mockProducts: ProductResponse[] = [
  {
    id: "b1f5c676-97ff-469b-9886-069f8ee41c1c",
    farmerId: "aa6d26fb-b131-4292-9d9f-3338ef9aae9b",
    categoryId: "960dc3e2-5216-4007-b43d-6dc2a7c0fd22",
    name: "Fresh Garden Tomatoes",
    priceCents: 500,
    unit: "per bowl",
    imageUrls: ["/placeholder.svg?height=300&width=300"],
    listingStatus: "ACTIVE",
    createdAt: "2025-07-28T15:30:00.123Z",
  },
  {
    id: "c2g6d787-08gg-570c-0997-170g9ff52d2d",
    farmerId: "bb7e37gc-c242-5393-ae0g-4449fg0bbf0c",
    categoryId: "a3b8e7c1-9f0a-4b2d-8e3f-1c7b6a9d0e1f",
    name: "Sweet Mangoes",
    priceCents: 1200,
    unit: "per piece",
    imageUrls: ["/placeholder.svg?height=300&width=300"],
    listingStatus: "ACTIVE",
    createdAt: "2025-07-27T12:15:00.456Z",
  },
]

export class ProductsService {
  static async createProduct(
    productData: CreateProductRequest,
    apiCall: (endpoint: string, options?: RequestInit) => Promise<Response>,
  ): Promise<ProductResponse> {
    // Check if we should use mock data
    const useMockData = process.env.NEXT_PUBLIC_USE_MOCK_DATA === "true"
    console.log("CreateProduct - Use Mock Data:", useMockData)
    console.log("CreateProduct - Data:", productData)

    if (useMockData) {
      // Simulate API delay
      await new Promise((resolve) => setTimeout(resolve, 1000))

      // Validate required fields
      if (!productData.name.trim()) {
        throw new Error("Product name is required")
      }

      if (productData.priceCents <= 0) {
        throw new Error("Price must be greater than 0")
      }

      if (productData.imageUrls.length === 0) {
        throw new Error("At least one image is required")
      }

      if (productData.imageUrls.length > 5) {
        throw new Error("Maximum of 5 images allowed")
      }

      // Simulate validation - check if farmer and category exist
      // For demo, let's say some IDs don't exist
      if (productData.farmerId === "non-existent-farmer") {
        throw new Error("Farmer not found")
      }

      if (productData.categoryId === "non-existent-category") {
        throw new Error("Category not found")
      }

      // Create new mock product
      const newProduct: ProductResponse = {
        id: `mock-product-${Date.now()}`,
        farmerId: productData.farmerId,
        categoryId: productData.categoryId,
        name: productData.name,
        priceCents: productData.priceCents,
        unit: productData.unit,
        imageUrls: productData.imageUrls,
        listingStatus: "ACTIVE",
        createdAt: new Date().toISOString(),
      }

      // Add to mock data
      mockProducts.push(newProduct)

      console.log("Created mock product:", newProduct)
      return newProduct
    }

    const response = await apiCall("/admin/products", {
      method: "POST",
      body: JSON.stringify(productData),
    })

    if (!response.ok) {
      if (response.status === 422) {
        const errorData = await response.json()
        throw new Error(errorData.message || "Invalid product data provided")
      }
      if (response.status === 404) {
        const errorData = await response.json()
        throw new Error(errorData.message || "Farmer or category not found")
      }
      throw new Error("Failed to create product listing")
    }

    const data = await response.json()
    return data.data // Unwrap from ApiResponse wrapper
  }

  static async getProducts(
    apiCall: (endpoint: string, options?: RequestInit) => Promise<Response>,
  ): Promise<ProductResponse[]> {
    // Check if we should use mock data
    const useMockData = process.env.NEXT_PUBLIC_USE_MOCK_DATA === "true"
    console.log("GetProducts - Use Mock Data:", useMockData)

    if (useMockData) {
      // Simulate API delay
      await new Promise((resolve) => setTimeout(resolve, 600))
      console.log("Returning mock products:", mockProducts)
      return [...mockProducts]
    }

    const response = await apiCall("/admin/products")

    if (!response.ok) {
      throw new Error("Failed to fetch products")
    }

    const data = await response.json()
    return data.data // Unwrap from ApiResponse wrapper
  }
}
