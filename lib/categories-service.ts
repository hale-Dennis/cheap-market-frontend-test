import type { CategoryRequest, CategoryResponse } from "@/types/auth"

// Mock categories data for development
export const mockCategories: CategoryResponse[] = [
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
  {
    id: "d6e1h0f4-2g3d-7e5g-1h6i-4f0e9d2g4i5j",
    name: "Herbs & Spices",
  },
]

export class CategoriesService {
  static async getCategories(
    apiCall: (endpoint: string, options?: RequestInit) => Promise<Response>,
  ): Promise<CategoryResponse[]> {
    // Check if we should use mock data
    const useMockData = process.env.NEXT_PUBLIC_USE_MOCK_DATA === "true"
    console.log("GetCategories - Use Mock Data:", useMockData)

    if (useMockData) {
      // Simulate API delay
      await new Promise((resolve) => setTimeout(resolve, 500))
      console.log("Returning mock categories:", mockCategories)
      return [...mockCategories]
    }

    const response = await apiCall("/admin/categories")

    if (!response.ok) {
      throw new Error("Failed to fetch categories")
    }

    const data = await response.json()
    return data.data // Unwrap from ApiResponse wrapper
  }

  static async createCategory(
    categoryData: CategoryRequest,
    apiCall: (endpoint: string, options?: RequestInit) => Promise<Response>,
  ): Promise<CategoryResponse> {
    // Check if we should use mock data
    const useMockData = process.env.NEXT_PUBLIC_USE_MOCK_DATA === "true"
    console.log("CreateCategory - Use Mock Data:", useMockData)

    if (useMockData) {
      // Simulate API delay
      await new Promise((resolve) => setTimeout(resolve, 800))

      // Check for duplicate names (case-insensitive)
      const existingCategory = mockCategories.find((cat) => cat.name.toLowerCase() === categoryData.name.toLowerCase())

      if (existingCategory) {
        throw new Error("A category with this name already exists")
      }

      // Create new mock category
      const newCategory: CategoryResponse = {
        id: `mock-${Date.now()}`,
        name: categoryData.name,
      }

      // Add to mock data
      mockCategories.push(newCategory)

      console.log("Created mock category:", newCategory)
      return newCategory
    }

    const response = await apiCall("/admin/categories", {
      method: "POST",
      body: JSON.stringify(categoryData),
    })

    if (!response.ok) {
      if (response.status === 409) {
        const errorData = await response.json()
        throw new Error(errorData.message || "A category with this name already exists")
      }
      throw new Error("Failed to create category")
    }

    const data = await response.json()
    return data.data // Unwrap from ApiResponse wrapper
  }

  static async updateCategory(
    id: string,
    categoryData: CategoryRequest,
    apiCall: (endpoint: string, options?: RequestInit) => Promise<Response>,
  ): Promise<CategoryResponse> {
    // Check if we should use mock data
    const useMockData = process.env.NEXT_PUBLIC_USE_MOCK_DATA === "true"
    console.log("UpdateCategory - Use Mock Data:", useMockData)

    if (useMockData) {
      // Simulate API delay
      await new Promise((resolve) => setTimeout(resolve, 800))

      // Find the category to update
      const categoryIndex = mockCategories.findIndex((cat) => cat.id === id)

      if (categoryIndex === -1) {
        throw new Error("Category not found")
      }

      // Check for duplicate names (case-insensitive), excluding current category
      const existingCategory = mockCategories.find(
        (cat) => cat.id !== id && cat.name.toLowerCase() === categoryData.name.toLowerCase(),
      )

      if (existingCategory) {
        throw new Error("A category with this name already exists")
      }

      // Update the category
      const updatedCategory: CategoryResponse = {
        id,
        name: categoryData.name,
      }

      mockCategories[categoryIndex] = updatedCategory

      console.log("Updated mock category:", updatedCategory)
      return updatedCategory
    }

    const response = await apiCall(`/admin/categories/${id}`, {
      method: "PUT",
      body: JSON.stringify(categoryData),
    })

    if (!response.ok) {
      if (response.status === 404) {
        throw new Error("Category not found")
      }
      if (response.status === 409) {
        const errorData = await response.json()
        throw new Error(errorData.message || "A category with this name already exists")
      }
      throw new Error("Failed to update category")
    }

    const data = await response.json()
    return data.data // Unwrap from ApiResponse wrapper
  }

  static async deleteCategory(
    id: string,
    apiCall: (endpoint: string, options?: RequestInit) => Promise<Response>,
  ): Promise<void> {
    // Check if we should use mock data
    const useMockData = process.env.NEXT_PUBLIC_USE_MOCK_DATA === "true"
    console.log("DeleteCategory - Use Mock Data:", useMockData)

    if (useMockData) {
      // Simulate API delay
      await new Promise((resolve) => setTimeout(resolve, 600))

      // Find the category to delete
      const categoryIndex = mockCategories.findIndex((cat) => cat.id === id)

      if (categoryIndex === -1) {
        throw new Error("Category not found")
      }

      // Simulate checking if category is in use (for demo, let's say "Vegetables" is in use)
      if (mockCategories[categoryIndex].name === "Vegetables") {
        throw new Error("Cannot delete category that is currently in use by products")
      }

      // Remove the category
      mockCategories.splice(categoryIndex, 1)

      console.log("Deleted mock category with id:", id)
      return
    }

    const response = await apiCall(`/admin/categories/${id}`, {
      method: "DELETE",
    })

    if (!response.ok) {
      if (response.status === 404) {
        throw new Error("Category not found")
      }
      if (response.status === 409) {
        const errorData = await response.json()
        throw new Error(errorData.message || "Cannot delete category that is currently in use by products")
      }
      throw new Error("Failed to delete category")
    }
  }
}
