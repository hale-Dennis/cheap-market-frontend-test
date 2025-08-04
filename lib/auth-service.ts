import type {
  LoginRequest,
  JwtResponse,
  RegisterRequest,
  BuyerProfileResponse,
  UpdateBuyerProfileRequest,
} from "@/types/auth"

const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:8080/api/v1"

export class AuthService {
  static async login(credentials: LoginRequest): Promise<JwtResponse> {
    const response = await fetch(`${API_BASE_URL}/auth/login`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(credentials),
    })

    if (!response.ok) {
      if (response.status === 401) {
        throw new Error("Invalid email or password")
      }
      throw new Error("Login failed. Please try again.")
    }

    const data = await response.json()
    return data.data // Unwrap from ApiResponse wrapper
  }

  static async register(registrationData: RegisterRequest): Promise<JwtResponse> {
    // Use mock data in development when backend is not available
    if (process.env.NODE_ENV === "development" && process.env.NEXT_PUBLIC_USE_MOCK_DATA === "true") {
      // Simulate API delay
      await new Promise((resolve) => setTimeout(resolve, 1000))

      // Mock successful registration
      return {
        accessToken: "mock-access-token-" + Date.now(),
        refreshToken: "mock-refresh-token-" + Date.now(),
      }
    }

    const response = await fetch(`${API_BASE_URL}/auth/register`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(registrationData),
    })

    if (!response.ok) {
      if (response.status === 409) {
        throw new Error("An account with this email already exists")
      }
      if (response.status === 422) {
        const errorData = await response.json()
        throw new Error(errorData.message || "Please check your input and try again")
      }
      throw new Error("Registration failed. Please try again.")
    }

    const data = await response.json()
    return data.data // Unwrap from ApiResponse wrapper
  }

  static async refreshToken(refreshToken: string): Promise<JwtResponse> {
    const response = await fetch(`${API_BASE_URL}/auth/refresh`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ refreshToken }),
    })

    if (!response.ok) {
      throw new Error("Token refresh failed")
    }

    const data = await response.json()
    return data.data // Unwrap from ApiResponse wrapper
  }

  static async logout(): Promise<void> {
    // Clear tokens from storage
    localStorage.removeItem("accessToken")
    document.cookie = "refreshToken=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/; secure; httpOnly"
  }
}

export class BuyerService {
  static async getProfile(
    apiCall?: (endpoint: string, options?: RequestInit) => Promise<Response>,
  ): Promise<BuyerProfileResponse> {
    console.log("BuyerService.getProfile called")
    console.log("Environment:", process.env.NODE_ENV)
    console.log("Use Mock Data:", process.env.NEXT_PUBLIC_USE_MOCK_DATA)
    console.log("ApiCall provided:", !!apiCall)

    // Use mock data in development when backend is not available
    // Check both server and client side environment variables
    const useMockData =
      process.env.NEXT_PUBLIC_USE_MOCK_DATA === "true" ||
      (typeof window !== "undefined" && window.location.search.includes("mock=true"))

    if (useMockData) {
      console.log("Using mock profile data - no HTTP request will be made")
      // Simulate API delay
      await new Promise((resolve) => setTimeout(resolve, 500))

      const mockProfile = {
        fullName: "Adjoa Mensah",
        email: "adjoa.m@example.com",
        region: "ASHANTI",
        deliveryAddress: {
          street: "123 Independence Avenue",
          town: "Kumasi",
          gpsAddress: "AK-0123-4567",
        },
      }

      console.log("Returning mock profile:", mockProfile)
      return mockProfile
    }

    if (!apiCall) {
      throw new Error("API call function is required for non-mock mode")
    }

    console.log("Making real API call to /buyer/profile")
    const response = await apiCall("/buyer/profile")

    if (!response.ok) {
      throw new Error("Failed to fetch profile")
    }

    const data = await response.json()
    return data.data // Unwrap from ApiResponse wrapper
  }

  static async updateProfile(
    profileData: UpdateBuyerProfileRequest,
    apiCall?: (endpoint: string, options?: RequestInit) => Promise<Response>,
  ): Promise<BuyerProfileResponse> {
    console.log("BuyerService.updateProfile called with:", profileData)
    console.log("ApiCall provided:", !!apiCall)

    // Use mock data in development when backend is not available
    const useMockData =
      process.env.NEXT_PUBLIC_USE_MOCK_DATA === "true" ||
      (typeof window !== "undefined" && window.location.search.includes("mock=true"))

    if (useMockData) {
      console.log("Using mock profile update - no HTTP request will be made")
      // Simulate API delay
      await new Promise((resolve) => setTimeout(resolve, 800))

      const updatedProfile = {
        fullName: profileData.fullName || "Adjoa Mensah",
        email: "adjoa.m@example.com",
        region: "ASHANTI",
        deliveryAddress: profileData.deliveryAddress || {
          street: "123 Independence Avenue",
          town: "Kumasi",
          gpsAddress: "AK-0123-4567",
        },
      }

      console.log("Returning updated mock profile:", updatedProfile)
      return updatedProfile
    }

    if (!apiCall) {
      throw new Error("API call function is required for non-mock mode")
    }

    const response = await apiCall("/buyer/profile", {
      method: "PUT",
      body: JSON.stringify(profileData),
    })

    if (!response.ok) {
      throw new Error("Failed to update profile")
    }

    const data = await response.json()
    return data.data // Unwrap from ApiResponse wrapper
  }
}
