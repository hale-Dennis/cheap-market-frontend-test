export class TokenStorage {
  // Store access token in memory (more secure)
  private static accessToken: string | null = null

  static setAccessToken(token: string): void {
    this.accessToken = token
  }

  static getAccessToken(): string | null {
    return this.accessToken
  }

  static clearAccessToken(): void {
    this.accessToken = null
  }

  // Store refresh token in httpOnly cookie (handled by backend)
  static setRefreshToken(token: string): void {
    // Set as httpOnly cookie via API call or let backend handle it
    document.cookie = `refreshToken=${token}; path=/; secure; httpOnly; max-age=${7 * 24 * 60 * 60}` // 7 days
  }

  static clearRefreshToken(): void {
    document.cookie = "refreshToken=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/; secure; httpOnly"
  }

  // For development/fallback, store in localStorage
  static setTokensInStorage(accessToken: string, refreshToken: string): void {
    localStorage.setItem("accessToken", accessToken)
    localStorage.setItem("refreshToken", refreshToken)
  }

  static getTokensFromStorage(): { accessToken: string | null; refreshToken: string | null } {
    return {
      accessToken: localStorage.getItem("accessToken"),
      refreshToken: localStorage.getItem("refreshToken"),
    }
  }

  static clearTokensFromStorage(): void {
    localStorage.removeItem("accessToken")
    localStorage.removeItem("refreshToken")
  }
}

// Helper functions for easier usage
export function getStoredTokens(): { accessToken: string | null; refreshToken: string | null } {
  return TokenStorage.getTokensFromStorage()
}

export function storeTokens(accessToken: string, refreshToken: string): void {
  TokenStorage.setAccessToken(accessToken)
  TokenStorage.setTokensInStorage(accessToken, refreshToken)
}

export function clearStoredTokens(): void {
  TokenStorage.clearAccessToken()
  TokenStorage.clearTokensFromStorage()
  TokenStorage.clearRefreshToken()
}
