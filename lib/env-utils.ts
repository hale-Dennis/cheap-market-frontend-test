/**
 * Utility functions for environment variable checks
 */

export function isUsingMockData(): boolean {
  // Check both server and client side
  if (typeof window !== "undefined") {
    // Client side - check both env var and URL parameter
    return process.env.NEXT_PUBLIC_USE_MOCK_DATA === "true" || window.location.search.includes("mock=true")
  }

  // Server side
  return process.env.NEXT_PUBLIC_USE_MOCK_DATA === "true"
}

export function isDevelopment(): boolean {
  return process.env.NODE_ENV === "development"
}

export function shouldBypassAuth(): boolean {
  return isDevelopment() && process.env.BYPASS_AUTH === "true"
}

export function getEnvironmentInfo() {
  return {
    NODE_ENV: process.env.NODE_ENV,
    NEXT_PUBLIC_USE_MOCK_DATA: process.env.NEXT_PUBLIC_USE_MOCK_DATA,
    BYPASS_AUTH: process.env.BYPASS_AUTH,
    isClient: typeof window !== "undefined",
    useMockData: isUsingMockData(),
    isDev: isDevelopment(),
  }
}
