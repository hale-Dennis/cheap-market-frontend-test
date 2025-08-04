"use client"

import { useCallback } from "react"
import { useAuth } from "@/contexts/auth-context"
import { TokenStorage } from "@/lib/token-storage"

const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:8080/api/v1"

export function useApi() {
  const { refreshAccessToken, logout } = useAuth()

  const apiCall = useCallback(
    async (endpoint: string, options: RequestInit = {}): Promise<Response> => {
      console.log("useApi.apiCall called with:", { endpoint, options })
      console.log("Environment:", process.env.NODE_ENV)
      console.log("Use Mock Data:", process.env.NEXT_PUBLIC_USE_MOCK_DATA)

      // If using mock data, return a mock response immediately
      if (process.env.NODE_ENV === "development" && process.env.NEXT_PUBLIC_USE_MOCK_DATA === "true") {
        console.log("Returning mock response for API call")
        // Return a mock response that won't be used (the service layer handles mock data)
        return new Response(JSON.stringify({ data: null }), {
          status: 200,
          headers: { "Content-Type": "application/json" },
        })
      }

      const makeRequest = async (token?: string): Promise<Response> => {
        const headers: HeadersInit = {
          "Content-Type": "application/json",
          ...options.headers,
        }

        if (token) {
          headers.Authorization = `Bearer ${token}`
        }

        console.log("Making real API request to:", `${API_BASE_URL}${endpoint}`)
        return fetch(`${API_BASE_URL}${endpoint}`, {
          ...options,
          headers,
        })
      }

      // First attempt with current token
      const accessToken = TokenStorage.getAccessToken()
      let response = await makeRequest(accessToken || undefined)

      // If unauthorized, try to refresh token and retry
      if (response.status === 401 && accessToken) {
        const refreshSuccess = await refreshAccessToken()

        if (refreshSuccess) {
          const newAccessToken = TokenStorage.getAccessToken()
          response = await makeRequest(newAccessToken || undefined)
        } else {
          logout()
          throw new Error("Authentication failed")
        }
      }

      return response
    },
    [refreshAccessToken, logout],
  )

  return { apiCall }
}
