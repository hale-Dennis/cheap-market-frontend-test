"use client"

import type React from "react"

import { useState } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { ArrowLeft, Loader2, UserPlus } from "lucide-react"
import { AdminLayout } from "@/components/admin/admin-layout"
import { useApi } from "@/hooks/use-api"
import { FarmerService } from "@/lib/farmer-service"
import { getRegionOptions } from "@/lib/region-utils"
import type { CreateFarmerRequest } from "@/types/auth"
import { useToast } from "@/hooks/use-toast"

export default function CreateFarmerPage() {
  const [formData, setFormData] = useState<CreateFarmerRequest>({
    fullName: "",
    email: "",
    phoneNumber: "",
    region: "",
  })
  const [errors, setErrors] = useState<Partial<CreateFarmerRequest>>({})
  const [isLoading, setIsLoading] = useState(false)
  const [submitError, setSubmitError] = useState("")

  const router = useRouter()
  const { apiCall } = useApi()
  const { toast } = useToast()
  const regionOptions = getRegionOptions()

  const validateForm = (): boolean => {
    const newErrors: Partial<CreateFarmerRequest> = {}

    if (!formData.fullName.trim()) {
      newErrors.fullName = "Full name is required"
    }

    if (!formData.email.trim()) {
      newErrors.email = "Email is required"
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      newErrors.email = "Please enter a valid email address"
    }

    if (!formData.phoneNumber.trim()) {
      newErrors.phoneNumber = "Phone number is required"
    } else if (!/^0\d{9}$/.test(formData.phoneNumber.replace(/\s/g, ""))) {
      newErrors.phoneNumber = "Please enter a valid Ghana phone number (e.g., 0244112233)"
    }

    if (!formData.region) {
      newErrors.region = "Region is required"
    }

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleInputChange = (field: keyof CreateFarmerRequest, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }))
    // Clear error when user starts typing
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: undefined }))
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!validateForm()) {
      return
    }

    setIsLoading(true)
    setSubmitError("")

    try {
      const createdFarmer = await FarmerService.createFarmer(formData, apiCall)

      toast({
        title: "Success!",
        description: `Farmer account for ${createdFarmer.fullName} has been created successfully.`,
      })

      router.push("/admin/farmers")
    } catch (err) {
      setSubmitError(err instanceof Error ? err.message : "Failed to create farmer account")
    } finally {
      setIsLoading(false)
    }
  }

  const isFormValid = formData.fullName && formData.email && formData.phoneNumber && formData.region

  return (
    <AdminLayout>
      <div className="max-w-2xl mx-auto space-y-6">
        <div className="flex items-center space-x-4">
          <Link href="/admin/farmers">
            <Button variant="ghost" size="sm">
              <ArrowLeft className="mr-2 h-4 w-4" />
              Back to Farmers
            </Button>
          </Link>
        </div>

        <div>
          <h1 className="text-3xl font-bold text-gray-900">Create Farmer Account</h1>
          <p className="text-gray-600">Add a new farmer to the platform</p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <UserPlus className="mr-2 h-5 w-5" />
              Farmer Information
            </CardTitle>
            <CardDescription>Enter the farmer's details to create their account</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-6">
              {submitError && (
                <Alert variant="destructive">
                  <AlertDescription>{submitError}</AlertDescription>
                </Alert>
              )}

              <div className="grid gap-6 md:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="fullName">Full Name *</Label>
                  <Input
                    id="fullName"
                    type="text"
                    placeholder="Enter farmer's full name"
                    value={formData.fullName}
                    onChange={(e) => handleInputChange("fullName", e.target.value)}
                    disabled={isLoading}
                    className={errors.fullName ? "border-red-500" : ""}
                  />
                  {errors.fullName && <p className="text-sm text-red-600">{errors.fullName}</p>}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="region">Region *</Label>
                  <Select
                    value={formData.region}
                    onValueChange={(value) => handleInputChange("region", value)}
                    disabled={isLoading}
                  >
                    <SelectTrigger className={errors.region ? "border-red-500" : ""}>
                      <SelectValue placeholder="Select region" />
                    </SelectTrigger>
                    <SelectContent>
                      {regionOptions.map((region) => (
                        <SelectItem key={region.value} value={region.value}>
                          {region.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  {errors.region && <p className="text-sm text-red-600">{errors.region}</p>}
                </div>
              </div>

              <div className="grid gap-6 md:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="email">Email Address *</Label>
                  <Input
                    id="email"
                    type="email"
                    placeholder="farmer@example.com"
                    value={formData.email}
                    onChange={(e) => handleInputChange("email", e.target.value)}
                    disabled={isLoading}
                    className={errors.email ? "border-red-500" : ""}
                  />
                  {errors.email && <p className="text-sm text-red-600">{errors.email}</p>}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="phoneNumber">Phone Number *</Label>
                  <Input
                    id="phoneNumber"
                    type="tel"
                    placeholder="0244112233"
                    value={formData.phoneNumber}
                    onChange={(e) => handleInputChange("phoneNumber", e.target.value)}
                    disabled={isLoading}
                    className={errors.phoneNumber ? "border-red-500" : ""}
                  />
                  {errors.phoneNumber && <p className="text-sm text-red-600">{errors.phoneNumber}</p>}
                  <p className="text-xs text-gray-500">Enter Ghana phone number format (e.g., 0244112233)</p>
                </div>
              </div>

              <div className="flex items-center justify-between pt-6 border-t">
                <Link href="/admin/farmers">
                  <Button type="button" variant="outline" disabled={isLoading}>
                    Cancel
                  </Button>
                </Link>
                <Button type="submit" disabled={!isFormValid || isLoading}>
                  {isLoading ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Creating Account...
                    </>
                  ) : (
                    <>
                      <UserPlus className="mr-2 h-4 w-4" />
                      Create Farmer Account
                    </>
                  )}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>

        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
          <h3 className="text-sm font-medium text-blue-900 mb-2">Account Creation Notes</h3>
          <ul className="text-sm text-blue-800 space-y-1">
            <li>• A secure temporary password will be generated for the farmer</li>
            <li>• The farmer will receive login credentials via email</li>
            <li>• The account will be created with ACTIVE status</li>
            <li>• Farmers can update their profile information after first login</li>
          </ul>
        </div>
      </div>
    </AdminLayout>
  )
}
