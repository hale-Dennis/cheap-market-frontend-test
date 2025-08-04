import type { CreateFarmerRequest, FarmerResponse, PaginatedResponse, PaginationParams } from "@/types/auth"
import { createMockPaginatedResponse } from "./mock-data"

export class FarmerService {
  static async createFarmer(
    farmerData: CreateFarmerRequest,
    apiCall: (endpoint: string, options?: RequestInit) => Promise<Response>,
  ): Promise<FarmerResponse> {
    // Check if we should use mock data
    const useMockData = process.env.NEXT_PUBLIC_USE_MOCK_DATA === "true"
    console.log("CreateFarmer - Use Mock Data:", useMockData)

    if (useMockData) {
      // Simulate API delay
      await new Promise((resolve) => setTimeout(resolve, 1000))

      // Simulate successful farmer creation
      const mockFarmer: FarmerResponse = {
        id: `mock-${Date.now()}`,
        fullName: farmerData.fullName,
        email: farmerData.email,
        phoneNumber: farmerData.phoneNumber,
        region: farmerData.region,
        accountStatus: "ACTIVE",
        createdAt: new Date().toISOString(),
      }

      console.log("Created mock farmer:", mockFarmer)
      return mockFarmer
    }

    const response = await apiCall("/admin/farmers", {
      method: "POST",
      body: JSON.stringify(farmerData),
    })

    if (!response.ok) {
      if (response.status === 409) {
        const errorData = await response.json()
        throw new Error(errorData.message || "Email or phone number already exists")
      }
      throw new Error("Failed to create farmer account")
    }

    const data = await response.json()
    return data.data // Unwrap from ApiResponse wrapper
  }

  static async getFarmers(
    apiCall: (endpoint: string, options?: RequestInit) => Promise<Response>,
    params: PaginationParams = { page: 0, size: 20 },
  ): Promise<PaginatedResponse<FarmerResponse>> {
    // Check if we should use mock data
    const useMockData = process.env.NEXT_PUBLIC_USE_MOCK_DATA === "true"
    console.log("GetFarmers - Use Mock Data:", useMockData)
    console.log("GetFarmers - Params:", params)

    if (useMockData) {
      // Simulate API delay
      await new Promise((resolve) => setTimeout(resolve, 800))
      const mockData = createMockPaginatedResponse(params.page, params.size)
      console.log("Returning mock data:", mockData)
      return mockData
    }

    const searchParams = new URLSearchParams({
      page: params.page.toString(),
      size: params.size.toString(),
    })

    const response = await apiCall(`/admin/farmers?${searchParams.toString()}`)

    if (!response.ok) {
      throw new Error("Failed to fetch farmers")
    }

    const data = await response.json()
    return data.data // Unwrap from ApiResponse wrapper
  }
}
