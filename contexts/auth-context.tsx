"use client"

import { createContext, useContext, useEffect, useState, type ReactNode } from "react"
import { useRouter } from "next/navigation"
import type { AuthState, RegisterRequest } from "@/types/auth"
import { AuthService } from "@/lib/auth-service"
import { decodeJwt } from "@/lib/jwt"
import { getStoredTokens, storeTokens, clearStoredTokens } from "@/lib/token-storage"

interface AuthContextType extends AuthState {
  login: (email: string, password: string) => Promise<void>
  register: (registrationData: RegisterRequest) => Promise<void>
  logout: () => void
  refreshAccessToken: () => Promise<boolean>
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [authState, setAuthState] = useState<AuthState>({
    isAuthenticated: false,
    user: null,
    isLoading: true,
  })
  const router = useRouter()

  // Development mode mock for buyers - updated to use BUYER role
  const mockBuyerAuthState: AuthContextType = {
    isAuthenticated: true,
    user: {
      sub: "buyer@example.com",
      role: "BUYER",
      exp: Date.now() / 1000 + 3600, // 1 hour from now
      iat: Date.now() / 1000,
    },
    isLoading: false,
    login: async () => {},
    register: async () => {},
    logout: () => {},
    refreshAccessToken: async () => true,
  }

  // Development mode mock for admins
  const mockAdminAuthState: AuthContextType = {
    isAuthenticated: true,
    user: {
      sub: "admin@example.com",
      role: "ADMIN",
      exp: Date.now() / 1000 + 3600, // 1 hour from now
      iat: Date.now() / 1000,
    },
    isLoading: false,
    login: async () => {},
    register: async () => {},
    logout: () => {},
    refreshAccessToken: async () => true,
  }

  useEffect(() => {
    // Skip initialization if using mock auth
    if (process.env.NODE_ENV === "development" && process.env.MOCK_AUTH === "true") {
      return
    }
    initializeAuth()
  }, [])

  const initializeAuth = async () => {
    try {
      const { accessToken, refreshToken } = getStoredTokens()

      if (accessToken) {
        // Don't validate token client-side, just try to use it
        const user = decodeJwt(accessToken)
        if (user) {
          setAuthState({
            isAuthenticated: true,
            user,
            isLoading: false,
          })
          return
        }
      }

      // Try to refresh token if we have a refresh token
      if (refreshToken) {
        const success = await refreshAccessToken()
        if (success) return
      }

      // No valid tokens, user needs to login
      setAuthState({
        isAuthenticated: false,
        user: null,
        isLoading: false,
      })
    } catch (error) {
      console.error("Auth initialization failed:", error)
      setAuthState({
        isAuthenticated: false,
        user: null,
        isLoading: false,
      })
    }
  }

  const login = async (email: string, password: string): Promise<void> => {
    try {
      const { accessToken, refreshToken } = await AuthService.login({ email, password })

      // Store tokens
      storeTokens(accessToken, refreshToken)

      // Decode user info for UI purposes only
      const user = decodeJwt(accessToken)
      if (!user) {
        throw new Error("Invalid token received")
      }

      setAuthState({
        isAuthenticated: true,
        user,
        isLoading: false,
      })

      // Redirect based on role
      const redirectPath = user.role === "ADMIN" ? "/admin" : "/profile"
      router.push(redirectPath)
    } catch (error) {
      console.error("Login failed:", error)
      throw error
    }
  }

  const register = async (registrationData: RegisterRequest): Promise<void> => {
    try {
      const { accessToken, refreshToken } = await AuthService.register(registrationData)

      // Store tokens
      storeTokens(accessToken, refreshToken)

      // For mock mode, create a mock user
      let user
      if (process.env.NODE_ENV === "development" && process.env.NEXT_PUBLIC_USE_MOCK_DATA === "true") {
        user = {
          sub: registrationData.email,
          role: "BUYER" as const,
          exp: Date.now() / 1000 + 3600, // 1 hour from now
          iat: Date.now() / 1000,
        }
      } else {
        // Decode user info for UI purposes only
        user = decodeJwt(accessToken)
      }

      if (!user) {
        throw new Error("Invalid token received")
      }

      setAuthState({
        isAuthenticated: true,
        user,
        isLoading: false,
      })

      // Redirect to profile page for new buyers
      router.push("/profile")
    } catch (error) {
      console.error("Registration failed:", error)
      throw error
    }
  }

  const logout = () => {
    clearStoredTokens()

    setAuthState({
      isAuthenticated: false,
      user: null,
      isLoading: false,
    })

    router.push("/login")
  }

  const refreshAccessToken = async (): Promise<boolean> => {
    try {
      const { refreshToken } = getStoredTokens()
      if (!refreshToken) return false

      const { accessToken: newAccessToken } = await AuthService.refreshToken(refreshToken)

      storeTokens(newAccessToken, refreshToken)

      const user = decodeJwt(newAccessToken)
      if (!user) return false

      setAuthState({
        isAuthenticated: true,
        user,
        isLoading: false,
      })

      return true
    } catch (error) {
      console.error("Token refresh failed:", error)
      logout()
      return false
    }
  }

  const value: AuthContextType = {
    ...authState,
    login,
    register,
    logout,
    refreshAccessToken,
  }

  // Return mock state based on current path for development
  if (process.env.NODE_ENV === "development" && process.env.MOCK_AUTH === "true") {
    // Check current path to determine which mock user to use
    if (typeof window !== "undefined") {
      const currentPath = window.location.pathname
      if (currentPath.startsWith("/admin")) {
        return <AuthContext.Provider value={mockAdminAuthState}>{children}</AuthContext.Provider>
      } else if (currentPath.startsWith("/profile") || currentPath.startsWith("/signup")) {
        return <AuthContext.Provider value={mockBuyerAuthState}>{children}</AuthContext.Provider>
      }
    }
    // Default to buyer for other paths
    return <AuthContext.Provider value={mockBuyerAuthState}>{children}</AuthContext.Provider>
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth(): AuthContextType {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider")
  }
  return context
}
