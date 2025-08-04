"use client"
import { useState, useEffect } from "react"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Loader2, User, Mail, MapPin, Home, Navigation, LogOut, Package, ShoppingBag } from "lucide-react"
import { useAuth } from "@/contexts/auth-context"
import { formatRegionName } from "@/lib/region-utils"
import type { BuyerProfileResponse, UpdateBuyerProfileRequest } from "@/types/auth"
import { useToast } from "@/hooks/use-toast"
import { useApi } from "@/hooks/use-api"
import { isUsingMockData, getEnvironmentInfo } from "@/lib/env-utils"

// Mock data service - completely separate from the main service
const MockBuyerService = {
  async getProfile(): Promise<BuyerProfileResponse> {
    console.log("MockBuyerService.getProfile called - no HTTP request")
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

    console.log("MockBuyerService returning profile:", mockProfile)
    return mockProfile
  },

  async updateProfile(profileData: UpdateBuyerProfileRequest): Promise<BuyerProfileResponse> {
    console.log("MockBuyerService.updateProfile called with:", profileData)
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

    console.log("MockBuyerService returning updated profile:", updatedProfile)
    return updatedProfile
  },
}

export default function ProfilePage() {
  const [profile, setProfile] = useState<BuyerProfileResponse | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [isSaving, setIsSaving] = useState(false)
  const [error, setError] = useState("")
  const [isEditing, setIsEditing] = useState(false)

  // Form data for editing
  const [formData, setFormData] = useState<UpdateBuyerProfileRequest>({
    fullName: "",
    deliveryAddress: {
      street: "",
      town: "",
      gpsAddress: "",
    },
  })

  const { user, logout } = useAuth()
  const { toast } = useToast()
  const { apiCall } = useApi()

  // Check if we should use mock data
  const useMockData = isUsingMockData()

  useEffect(() => {
    loadProfile()
  }, [])

  const loadProfile = async () => {
    try {
      setIsLoading(true)
      setError("")

      console.log("=== LOADING PROFILE ===")
      console.log("Current user:", user)
      console.log("Use Mock Data:", useMockData)
      console.log("Environment variables:", {
        NODE_ENV: process.env.NODE_ENV,
        NEXT_PUBLIC_USE_MOCK_DATA: process.env.NEXT_PUBLIC_USE_MOCK_DATA,
      })

      let profileData: BuyerProfileResponse

      if (useMockData) {
        console.log("Using MockBuyerService (no HTTP requests)")
        profileData = await MockBuyerService.getProfile()
      } else {
        console.log("Using real API service")
        // Import the service dynamically to avoid issues
        const { BuyerService } = await import("@/lib/auth-service")
        profileData = await BuyerService.getProfile(apiCall)
      }

      console.log("Profile data loaded successfully:", profileData)

      setProfile(profileData)

      // Initialize form data
      setFormData({
        fullName: profileData.fullName,
        deliveryAddress: profileData.deliveryAddress || {
          street: "",
          town: "",
          gpsAddress: "",
        },
      })
    } catch (err) {
      console.error("Profile loading error:", err)
      setError(err instanceof Error ? err.message : "Failed to load profile")
    } finally {
      setIsLoading(false)
    }
  }

  const handleSave = async () => {
    try {
      setIsSaving(true)
      setError("")

      console.log("=== SAVING PROFILE ===")
      console.log("Form data:", formData)
      console.log("Use Mock Data:", useMockData)

      let updatedProfile: BuyerProfileResponse

      if (useMockData) {
        console.log("Using MockBuyerService for update")
        updatedProfile = await MockBuyerService.updateProfile(formData)
      } else {
        console.log("Using real API service for update")
        const { BuyerService } = await import("@/lib/auth-service")
        updatedProfile = await BuyerService.updateProfile(formData, apiCall)
      }

      setProfile(updatedProfile)
      setIsEditing(false)

      toast({
        title: "Profile updated!",
        description: "Your profile information has been saved successfully.",
      })
    } catch (err) {
      console.error("Profile save error:", err)
      setError(err instanceof Error ? err.message : "Failed to update profile")
    } finally {
      setIsSaving(false)
    }
  }

  const handleCancel = () => {
    if (profile) {
      setFormData({
        fullName: profile.fullName,
        deliveryAddress: profile.deliveryAddress || {
          street: "",
          town: "",
          gpsAddress: "",
        },
      })
    }
    setIsEditing(false)
    setError("")
  }

  const handleLogout = () => {
    logout()
  }

  // Debug info for development
  if (process.env.NODE_ENV === "development") {
    console.log("Profile page render state:", {
      isLoading,
      profile: profile ? "loaded" : "null",
      error,
      user: user ? `${user.sub} (${user.role})` : "null",
      useMockData,
      envInfo: getEnvironmentInfo(),
    })
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="flex items-center space-x-2">
          <Loader2 className="h-6 w-6 animate-spin" />
          <span>Loading your profile...</span>
        </div>
      </div>
    )
  }

  if (error && !profile) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <Card className="w-full max-w-md">
          <CardContent className="pt-6">
            <Alert variant="destructive">
              <AlertDescription>
                {error}
                <div className="mt-4">
                  <Button onClick={loadProfile} variant="outline" size="sm">
                    Try Again
                  </Button>
                </div>
              </AlertDescription>
            </Alert>

            {/* Debug info in development */}
            {process.env.NODE_ENV === "development" && (
              <div className="mt-4 p-3 bg-yellow-50 border border-yellow-200 rounded text-xs">
                <strong>Debug Info:</strong>
                <br />
                User: {user?.sub} ({user?.role})
                <br />
                NODE_ENV: {process.env.NODE_ENV}
                <br />
                NEXT_PUBLIC_USE_MOCK_DATA: {process.env.NEXT_PUBLIC_USE_MOCK_DATA}
                <br />
                Use Mock Data: {useMockData ? "Yes" : "No"}
                <br />
                Error: {error}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-white shadow">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-6">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">My Profile</h1>
              <p className="text-gray-600">Manage your account information and delivery details</p>
            </div>
            <Button variant="outline" onClick={handleLogout} className="flex items-center bg-transparent">
              <LogOut className="mr-2 h-4 w-4" />
              Sign Out
            </Button>
          </div>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="space-y-6">
          {error && (
            <Alert variant="destructive">
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}

          {/* Debug info in development */}
          {process.env.NODE_ENV === "development" && (
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
              <h3 className="text-sm font-medium text-blue-800">Debug Info:</h3>
              <p className="text-xs text-blue-700">
                User: {user?.sub} ({user?.role}) | Use Mock Data: {useMockData ? "Yes" : "No"} | Profile Loaded:{" "}
                {profile ? "Yes" : "No"}
              </p>
              <p className="text-xs text-blue-700 mt-1">
                ENV: NODE_ENV={process.env.NODE_ENV}, NEXT_PUBLIC_USE_MOCK_DATA={process.env.NEXT_PUBLIC_USE_MOCK_DATA}
              </p>
            </div>
          )}

          {/* Quick Actions */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Link href="/orders">
              <Card className="hover:shadow-md transition-shadow cursor-pointer">
                <CardContent className="flex items-center p-6">
                  <Package className="h-8 w-8 text-green-600 mr-4" />
                  <div>
                    <h3 className="font-medium text-gray-900">My Orders</h3>
                    <p className="text-sm text-gray-600">View your order history and track status</p>
                  </div>
                </CardContent>
              </Card>
            </Link>
            <Link href="/products">
              <Card className="hover:shadow-md transition-shadow cursor-pointer">
                <CardContent className="flex items-center p-6">
                  <ShoppingBag className="h-8 w-8 text-green-600 mr-4" />
                  <div>
                    <h3 className="font-medium text-gray-900">Shop Products</h3>
                    <p className="text-sm text-gray-600">Browse fresh produce from local farmers</p>
                  </div>
                </CardContent>
              </Card>
            </Link>
          </div>

          {profile && (
            <>
              {/* Account Information */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center">
                    <User className="mr-2 h-5 w-5" />
                    Account Information
                  </CardTitle>
                  <CardDescription>Your basic account details</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  {isEditing ? (
                    <div className="space-y-4">
                      <div>
                        <Label htmlFor="fullName">Full Name</Label>
                        <Input
                          id="fullName"
                          value={formData.fullName}
                          onChange={(e) =>
                            setFormData((prev) => ({
                              ...prev,
                              fullName: e.target.value,
                            }))
                          }
                          disabled={isSaving}
                          className="mt-1"
                        />
                      </div>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      <div className="flex items-center space-x-3">
                        <User className="h-4 w-4 text-gray-400" />
                        <span className="font-medium">{profile.fullName}</span>
                      </div>
                      <div className="flex items-center space-x-3">
                        <Mail className="h-4 w-4 text-gray-400" />
                        <span>{profile.email}</span>
                      </div>
                      <div className="flex items-center space-x-3">
                        <MapPin className="h-4 w-4 text-gray-400" />
                        <span>{formatRegionName(profile.region as any)}</span>
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>

              {/* Delivery Address */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center">
                    <Home className="mr-2 h-5 w-5" />
                    Delivery Address
                  </CardTitle>
                  <CardDescription>Where should we deliver your orders?</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  {isEditing ? (
                    <div className="space-y-4">
                      <div>
                        <Label htmlFor="street">Street Address</Label>
                        <Input
                          id="street"
                          placeholder="Enter your street address"
                          value={formData.deliveryAddress?.street || ""}
                          onChange={(e) =>
                            setFormData((prev) => ({
                              ...prev,
                              deliveryAddress: {
                                ...prev.deliveryAddress!,
                                street: e.target.value,
                              },
                            }))
                          }
                          disabled={isSaving}
                          className="mt-1"
                        />
                      </div>
                      <div>
                        <Label htmlFor="town">Town/City</Label>
                        <Input
                          id="town"
                          placeholder="Enter your town or city"
                          value={formData.deliveryAddress?.town || ""}
                          onChange={(e) =>
                            setFormData((prev) => ({
                              ...prev,
                              deliveryAddress: {
                                ...prev.deliveryAddress!,
                                town: e.target.value,
                              },
                            }))
                          }
                          disabled={isSaving}
                          className="mt-1"
                        />
                      </div>
                      <div>
                        <Label htmlFor="gpsAddress">GPS Address (Optional)</Label>
                        <Input
                          id="gpsAddress"
                          placeholder="e.g., AK-123-4567"
                          value={formData.deliveryAddress?.gpsAddress || ""}
                          onChange={(e) =>
                            setFormData((prev) => ({
                              ...prev,
                              deliveryAddress: {
                                ...prev.deliveryAddress!,
                                gpsAddress: e.target.value,
                              },
                            }))
                          }
                          disabled={isSaving}
                          className="mt-1"
                        />
                        <p className="text-xs text-gray-500 mt-1">GPS address helps with accurate delivery</p>
                      </div>
                    </div>
                  ) : profile.deliveryAddress ? (
                    <div className="space-y-3">
                      <div className="flex items-start space-x-3">
                        <Home className="h-4 w-4 text-gray-400 mt-0.5" />
                        <div>
                          <p className="font-medium">{profile.deliveryAddress.street}</p>
                          <p className="text-gray-600">{profile.deliveryAddress.town}</p>
                          {profile.deliveryAddress.gpsAddress && (
                            <div className="flex items-center space-x-1 mt-1">
                              <Navigation className="h-3 w-3 text-gray-400" />
                              <p className="text-sm text-gray-500">{profile.deliveryAddress.gpsAddress}</p>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div className="text-center py-6">
                      <Home className="mx-auto h-12 w-12 text-gray-400" />
                      <h3 className="mt-2 text-sm font-medium text-gray-900">No delivery address</h3>
                      <p className="mt-1 text-sm text-gray-500">Add your delivery address to receive orders.</p>
                    </div>
                  )}
                </CardContent>
              </Card>

              {/* Action Buttons */}
              <div className="flex justify-end space-x-4">
                {isEditing ? (
                  <>
                    <Button variant="outline" onClick={handleCancel} disabled={isSaving}>
                      Cancel
                    </Button>
                    <Button onClick={handleSave} disabled={isSaving}>
                      {isSaving ? (
                        <>
                          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                          Saving...
                        </>
                      ) : (
                        "Save Changes"
                      )}
                    </Button>
                  </>
                ) : (
                  <Button onClick={() => setIsEditing(true)}>Edit Profile</Button>
                )}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  )
}
