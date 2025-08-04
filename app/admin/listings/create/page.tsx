"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { ArrowLeft, Loader2, Package, Upload, X, Plus } from "lucide-react"
import { AdminLayout } from "@/components/admin/admin-layout"
import { useApi } from "@/hooks/use-api"
import { ProductsService } from "@/lib/products-service"
import { FarmerService } from "@/lib/farmer-service"
import { CategoriesService } from "@/lib/categories-service"
import type { CreateProductRequest, FarmerResponse, CategoryResponse } from "@/types/auth"
import { useToast } from "@/hooks/use-toast"

// Common units for produce
const COMMON_UNITS = ["per piece", "per bowl", "per bag", "per kg", "per bunch", "per basket", "per crate", "per dozen"]

export default function CreateListingPage() {
  const [formData, setFormData] = useState<CreateProductRequest>({
    farmerId: "",
    categoryId: "",
    name: "",
    description: "",
    priceCents: 0,
    unit: "",
    harvestDate: "",
    imageUrls: [],
  })

  const [farmers, setFarmers] = useState<FarmerResponse[]>([])
  const [categories, setCategories] = useState<CategoryResponse[]>([])
  const [isLoadingData, setIsLoadingData] = useState(true)
  const [errors, setErrors] = useState<Partial<CreateProductRequest>>({})
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState("")

  // Image handling
  const [imageInput, setImageInput] = useState("")
  const [isAddingImage, setIsAddingImage] = useState(false)

  const router = useRouter()
  const { apiCall } = useApi()
  const { toast } = useToast()

  useEffect(() => {
    loadInitialData()
  }, [])

  const loadInitialData = async () => {
    try {
      setIsLoadingData(true)

      // Load farmers and categories in parallel
      const [farmersData, categoriesData] = await Promise.all([
        FarmerService.getFarmers(apiCall, { page: 0, size: 100 }), // Get all farmers
        CategoriesService.getCategories(apiCall),
      ])

      setFarmers(farmersData.content)
      setCategories(categoriesData)
    } catch (err) {
      console.error("Error loading initial data:", err)
      toast({
        title: "Error",
        description: "Failed to load farmers and categories. Please refresh the page.",
        variant: "destructive",
      })
    } finally {
      setIsLoadingData(false)
    }
  }

  const validateForm = (): boolean => {
    const newErrors: Partial<CreateProductRequest> = {}

    if (!formData.farmerId) {
      newErrors.farmerId = "Please select a farmer"
    }

    if (!formData.categoryId) {
      newErrors.categoryId = "Please select a category"
    }

    if (!formData.name.trim()) {
      newErrors.name = "Product name is required"
    }

    if (formData.priceCents <= 0) {
      newErrors.priceCents = "Price must be greater than 0"
    }

    if (!formData.unit.trim()) {
      newErrors.unit = "Unit of measure is required"
    }

    if (!formData.harvestDate) {
      newErrors.harvestDate = "Harvest date is required"
    }

    if (formData.imageUrls.length === 0) {
      newErrors.imageUrls = "At least one image is required"
    }

    if (formData.imageUrls.length > 5) {
      newErrors.imageUrls = "Maximum of 5 images allowed"
    }

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleInputChange = (field: keyof CreateProductRequest, value: any) => {
    setFormData((prev) => ({ ...prev, [field]: value }))
    // Clear error when user starts typing
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: undefined }))
    }
  }

  const handlePriceChange = (value: string) => {
    // Convert price to cents
    const price = Number.parseFloat(value) || 0
    const priceCents = Math.round(price * 100)
    handleInputChange("priceCents", priceCents)
  }

  const addImageUrl = () => {
    if (!imageInput.trim()) return

    if (formData.imageUrls.length >= 5) {
      toast({
        title: "Maximum images reached",
        description: "You can only add up to 5 images per listing.",
        variant: "destructive",
      })
      return
    }

    // For demo purposes, we'll use placeholder images
    // In a real app, this would handle actual image uploads
    const placeholderUrl = `/placeholder.svg?height=300&width=300&query=${encodeURIComponent(imageInput)}`

    setFormData((prev) => ({
      ...prev,
      imageUrls: [...prev.imageUrls, placeholderUrl],
    }))

    setImageInput("")
    setIsAddingImage(false)

    // Clear image errors
    if (errors.imageUrls) {
      setErrors((prev) => ({ ...prev, imageUrls: undefined }))
    }
  }

  const removeImage = (index: number) => {
    setFormData((prev) => ({
      ...prev,
      imageUrls: prev.imageUrls.filter((_, i) => i !== index),
    }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!validateForm()) {
      return
    }

    setIsSubmitting(true)
    setSubmitError("")

    try {
      const createdProduct = await ProductsService.createProduct(formData, apiCall)

      toast({
        title: "Success!",
        description: `Product listing "${createdProduct.name}" has been created successfully.`,
      })

      router.push("/admin/products")
    } catch (err) {
      setSubmitError(err instanceof Error ? err.message : "Failed to create product listing")
    } finally {
      setIsSubmitting(false)
    }
  }

  const selectedFarmer = farmers.find((f) => f.id === formData.farmerId)
  const selectedCategory = categories.find((c) => c.id === formData.categoryId)

  if (isLoadingData) {
    return (
      <AdminLayout>
        <div className="flex items-center justify-center min-h-96">
          <div className="flex items-center space-x-2">
            <Loader2 className="h-6 w-6 animate-spin" />
            <span>Loading farmers and categories...</span>
          </div>
        </div>
      </AdminLayout>
    )
  }

  return (
    <AdminLayout>
      <div className="max-w-4xl mx-auto space-y-6">
        <div className="flex items-center space-x-4">
          <Link href="/admin/products">
            <Button variant="ghost" size="sm">
              <ArrowLeft className="mr-2 h-4 w-4" />
              Back to Products
            </Button>
          </Link>
        </div>

        <div>
          <h1 className="text-3xl font-bold text-gray-900">Create New Listing</h1>
          <p className="text-gray-600">Add a new produce listing on behalf of a farmer</p>
        </div>

        {/* Debug info - remove in production */}
        {process.env.NODE_ENV === "development" && (
          <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
            <h3 className="text-sm font-medium text-yellow-800">Debug Info:</h3>
            <p className="text-xs text-yellow-700">
              Environment: {process.env.NODE_ENV} | Mock Data: {process.env.NEXT_PUBLIC_USE_MOCK_DATA} | Farmers:{" "}
              {farmers.length} | Categories: {categories.length}
            </p>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          {submitError && (
            <Alert variant="destructive">
              <AlertDescription>{submitError}</AlertDescription>
            </Alert>
          )}

          {/* Farmer and Category Selection */}
          <Card>
            <CardHeader>
              <CardTitle>Farmer & Category</CardTitle>
              <CardDescription>Select the farmer and category for this listing</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid gap-6 md:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="farmer">Farmer *</Label>
                  <Select
                    value={formData.farmerId}
                    onValueChange={(value) => handleInputChange("farmerId", value)}
                    disabled={isSubmitting}
                  >
                    <SelectTrigger className={errors.farmerId ? "border-red-500" : ""}>
                      <SelectValue placeholder="Select a farmer" />
                    </SelectTrigger>
                    <SelectContent>
                      {farmers.map((farmer) => (
                        <SelectItem key={farmer.id} value={farmer.id}>
                          <div className="flex flex-col">
                            <span>{farmer.fullName}</span>
                            <span className="text-xs text-gray-500">{farmer.email}</span>
                          </div>
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  {errors.farmerId && <p className="text-sm text-red-600">{errors.farmerId}</p>}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="category">Category *</Label>
                  <Select
                    value={formData.categoryId}
                    onValueChange={(value) => handleInputChange("categoryId", value)}
                    disabled={isSubmitting}
                  >
                    <SelectTrigger className={errors.categoryId ? "border-red-500" : ""}>
                      <SelectValue placeholder="Select a category" />
                    </SelectTrigger>
                    <SelectContent>
                      {categories.map((category) => (
                        <SelectItem key={category.id} value={category.id}>
                          {category.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  {errors.categoryId && <p className="text-sm text-red-600">{errors.categoryId}</p>}
                </div>
              </div>

              {/* Selection Summary */}
              {(selectedFarmer || selectedCategory) && (
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                  <h4 className="text-sm font-medium text-blue-900 mb-2">Selection Summary:</h4>
                  <div className="text-sm text-blue-800 space-y-1">
                    {selectedFarmer && <p>Farmer: {selectedFarmer.fullName}</p>}
                    {selectedCategory && <p>Category: {selectedCategory.name}</p>}
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Product Details */}
          <Card>
            <CardHeader>
              <CardTitle>Product Details</CardTitle>
              <CardDescription>Enter the details of the produce</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="name">Product Name *</Label>
                <Input
                  id="name"
                  placeholder="e.g., Fresh Garden Tomatoes"
                  value={formData.name}
                  onChange={(e) => handleInputChange("name", e.target.value)}
                  disabled={isSubmitting}
                  className={errors.name ? "border-red-500" : ""}
                />
                {errors.name && <p className="text-sm text-red-600">{errors.name}</p>}
              </div>

              <div className="space-y-2">
                <Label htmlFor="description">Description (Optional)</Label>
                <Textarea
                  id="description"
                  placeholder="Brief description of the produce..."
                  value={formData.description}
                  onChange={(e) => handleInputChange("description", e.target.value)}
                  disabled={isSubmitting}
                  rows={3}
                />
                <p className="text-xs text-gray-500">Provide additional details about the produce</p>
              </div>

              <div className="grid gap-6 md:grid-cols-3">
                <div className="space-y-2">
                  <Label htmlFor="price">Price (GHS) *</Label>
                  <Input
                    id="price"
                    type="number"
                    step="0.01"
                    min="0.01"
                    placeholder="0.00"
                    value={formData.priceCents > 0 ? (formData.priceCents / 100).toFixed(2) : ""}
                    onChange={(e) => handlePriceChange(e.target.value)}
                    disabled={isSubmitting}
                    className={errors.priceCents ? "border-red-500" : ""}
                  />
                  {errors.priceCents && <p className="text-sm text-red-600">{errors.priceCents}</p>}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="unit">Unit of Measure *</Label>
                  <Select
                    value={formData.unit}
                    onValueChange={(value) => handleInputChange("unit", value)}
                    disabled={isSubmitting}
                  >
                    <SelectTrigger className={errors.unit ? "border-red-500" : ""}>
                      <SelectValue placeholder="Select unit" />
                    </SelectTrigger>
                    <SelectContent>
                      {COMMON_UNITS.map((unit) => (
                        <SelectItem key={unit} value={unit}>
                          {unit}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  {errors.unit && <p className="text-sm text-red-600">{errors.unit}</p>}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="harvestDate">Harvest Date *</Label>
                  <Input
                    id="harvestDate"
                    type="date"
                    value={formData.harvestDate}
                    onChange={(e) => handleInputChange("harvestDate", e.target.value)}
                    disabled={isSubmitting}
                    className={errors.harvestDate ? "border-red-500" : ""}
                  />
                  {errors.harvestDate && <p className="text-sm text-red-600">{errors.harvestDate}</p>}
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Images */}
          <Card>
            <CardHeader>
              <CardTitle>Product Images</CardTitle>
              <CardDescription>Add 1-5 images to showcase the produce</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* Current Images */}
              {formData.imageUrls.length > 0 && (
                <div className="grid gap-4 md:grid-cols-3 lg:grid-cols-5">
                  {formData.imageUrls.map((url, index) => (
                    <div key={index} className="relative group">
                      <img
                        src={url || "/placeholder.svg"}
                        alt={`Product image ${index + 1}`}
                        className="w-full h-32 object-cover rounded-lg border"
                      />
                      <Button
                        type="button"
                        variant="destructive"
                        size="sm"
                        className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity"
                        onClick={() => removeImage(index)}
                        disabled={isSubmitting}
                      >
                        <X className="h-3 w-3" />
                      </Button>
                    </div>
                  ))}
                </div>
              )}

              {/* Add Image */}
              {formData.imageUrls.length < 5 && (
                <div className="space-y-4">
                  {!isAddingImage ? (
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => setIsAddingImage(true)}
                      disabled={isSubmitting}
                      className="w-full"
                    >
                      <Plus className="mr-2 h-4 w-4" />
                      Add Image ({formData.imageUrls.length}/5)
                    </Button>
                  ) : (
                    <div className="flex space-x-2">
                      <Input
                        placeholder="Enter image description (e.g., 'fresh red tomatoes')"
                        value={imageInput}
                        onChange={(e) => setImageInput(e.target.value)}
                        disabled={isSubmitting}
                        className="flex-1"
                        onKeyPress={(e) => {
                          if (e.key === "Enter") {
                            e.preventDefault()
                            addImageUrl()
                          }
                        }}
                      />
                      <Button type="button" onClick={addImageUrl} disabled={!imageInput.trim() || isSubmitting}>
                        <Upload className="h-4 w-4" />
                      </Button>
                      <Button
                        type="button"
                        variant="outline"
                        onClick={() => {
                          setIsAddingImage(false)
                          setImageInput("")
                        }}
                        disabled={isSubmitting}
                      >
                        Cancel
                      </Button>
                    </div>
                  )}
                </div>
              )}

              {errors.imageUrls && <p className="text-sm text-red-600">{errors.imageUrls}</p>}

              <div className="bg-gray-50 border border-gray-200 rounded-lg p-4">
                <h4 className="text-sm font-medium text-gray-900 mb-2">Image Guidelines:</h4>
                <ul className="text-sm text-gray-600 space-y-1">
                  <li>• At least 1 image is required, maximum 5 images</li>
                  <li>• For demo purposes, describe the image and we'll generate a placeholder</li>
                  <li>• In production, you would upload actual image files</li>
                </ul>
              </div>
            </CardContent>
          </Card>

          {/* Submit */}
          <div className="flex items-center justify-between pt-6 border-t">
            <Link href="/admin/products">
              <Button type="button" variant="outline" disabled={isSubmitting}>
                Cancel
              </Button>
            </Link>
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Creating Listing...
                </>
              ) : (
                <>
                  <Package className="mr-2 h-4 w-4" />
                  Create Listing
                </>
              )}
            </Button>
          </div>
        </form>
      </div>
    </AdminLayout>
  )
}
