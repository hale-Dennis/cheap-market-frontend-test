"use client"

import { useState, useEffect } from "react"
import { useParams, useRouter } from "next/navigation"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import {
  ArrowLeft,
  Calendar,
  Star,
  User,
  Package,
  Loader2,
  ShoppingBag,
  LogIn,
  AlertCircle,
  ShoppingCart,
} from "lucide-react"
import { ProductDetailService } from "@/lib/product-detail-service"
import { ProductImageGallery } from "@/components/product-image-gallery"
import { AddToCartButton } from "@/components/add-to-cart-button"
import type { ProductDetailResponse } from "@/types/auth"
import { CartDrawer } from "@/components/cart-drawer"
import { useCart } from "@/contexts/cart-context"

export default function ProductDetailPage() {
  const params = useParams()
  const router = useRouter()
  const productId = params.productId as string

  const [product, setProduct] = useState<ProductDetailResponse | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState("")

  const { totalItems } = useCart()

  useEffect(() => {
    if (productId) {
      loadProductDetail()
    }
  }, [productId])

  const loadProductDetail = async () => {
    try {
      setIsLoading(true)
      setError("")

      console.log("Loading product detail for ID:", productId)
      const data = await ProductDetailService.getProductDetail(productId)
      console.log("Product detail loaded:", data)

      setProduct(data)
    } catch (err) {
      console.error("Error loading product detail:", err)
      setError(err instanceof Error ? err.message : "Failed to load product details")
    } finally {
      setIsLoading(false)
    }
  }

  const formatPrice = (priceCents: number) => {
    return `GHS ${(priceCents / 100).toFixed(2)}`
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
    })
  }

  const renderStarRating = (rating: number | null) => {
    if (rating === null) {
      return (
        <div className="flex items-center space-x-1 text-gray-500">
          <Star className="h-4 w-4" />
          <span className="text-sm">No ratings yet</span>
        </div>
      )
    }

    const stars = []
    const fullStars = Math.floor(rating)
    const hasHalfStar = rating % 1 !== 0

    for (let i = 0; i < fullStars; i++) {
      stars.push(<Star key={i} className="h-4 w-4 fill-yellow-400 text-yellow-400" />)
    }

    if (hasHalfStar) {
      stars.push(<Star key="half" className="h-4 w-4 fill-yellow-400/50 text-yellow-400" />)
    }

    const emptyStars = 5 - Math.ceil(rating)
    for (let i = 0; i < emptyStars; i++) {
      stars.push(<Star key={`empty-${i}`} className="h-4 w-4 text-gray-300" />)
    }

    return (
      <div className="flex items-center space-x-1">
        <div className="flex">{stars}</div>
        <span className="text-sm text-gray-600">({rating.toFixed(1)})</span>
      </div>
    )
  }

  // Loading State
  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50">
        {/* Header */}
        <div className="bg-white shadow-sm border-b">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex justify-between items-center py-4">
              <div className="flex items-center space-x-4">
                <Link href="/" className="text-2xl font-bold text-green-600">
                  Farm-to-Buyer
                </Link>
              </div>
              <div className="flex items-center space-x-4">
                <Link href="/login">
                  <Button variant="ghost" size="sm">
                    <LogIn className="mr-2 h-4 w-4" />
                    Sign In
                  </Button>
                </Link>
              </div>
            </div>
          </div>
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="flex items-center justify-center min-h-96">
            <div className="flex items-center space-x-2">
              <Loader2 className="h-6 w-6 animate-spin" />
              <span>Loading product details...</span>
            </div>
          </div>
        </div>
      </div>
    )
  }

  // Error State
  if (error || !product) {
    return (
      <div className="min-h-screen bg-gray-50">
        {/* Header */}
        <div className="bg-white shadow-sm border-b">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex justify-between items-center py-4">
              <div className="flex items-center space-x-4">
                <Link href="/" className="text-2xl font-bold text-green-600">
                  Farm-to-Buyer
                </Link>
              </div>
              <div className="flex items-center space-x-4">
                <Link href="/products">
                  <Button variant="ghost" size="sm">
                    <ShoppingBag className="mr-2 h-4 w-4" />
                    Browse Products
                  </Button>
                </Link>
              </div>
            </div>
          </div>
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="text-center py-12">
            <AlertCircle className="mx-auto h-16 w-16 text-gray-400 mb-4" />
            <h1 className="text-2xl font-bold text-gray-900 mb-2">
              {error === "Product not found" ? "Product Not Found" : "Error Loading Product"}
            </h1>
            <p className="text-gray-600 mb-6 max-w-md mx-auto">
              {error === "Product not found"
                ? "The product you're looking for doesn't exist or is no longer available."
                : "We encountered an error while loading the product details. Please try again."}
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link href="/products">
                <Button>
                  <ShoppingBag className="mr-2 h-4 w-4" />
                  Browse All Products
                </Button>
              </Link>
              {error !== "Product not found" && (
                <Button variant="outline" onClick={loadProductDetail}>
                  Try Again
                </Button>
              )}
            </div>
          </div>
        </div>
      </div>
    )
  }

  // Success State
  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-4">
            <div className="flex items-center space-x-4">
              <Link href="/" className="text-2xl font-bold text-green-600">
                Farm-to-Buyer
              </Link>
            </div>
            <div className="flex items-center space-x-4">
              <CartDrawer>
                <Button variant="ghost" size="sm" className="relative">
                  <ShoppingCart className="h-5 w-5" />
                  {totalItems > 0 && (
                    <Badge
                      variant="destructive"
                      className="absolute -top-2 -right-2 h-5 w-5 flex items-center justify-center p-0 text-xs"
                    >
                      {totalItems}
                    </Badge>
                  )}
                </Button>
              </CartDrawer>
              <Link href="/products">
                <Button variant="ghost" size="sm">
                  <ShoppingBag className="mr-2 h-4 w-4" />
                  Browse Products
                </Button>
              </Link>
              <Link href="/login">
                <Button variant="ghost" size="sm">
                  <LogIn className="mr-2 h-4 w-4" />
                  Sign In
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="space-y-6">
          {/* Breadcrumb */}
          <div className="flex items-center space-x-2 text-sm">
            <Link href="/products" className="text-green-600 hover:text-green-700 flex items-center">
              <ArrowLeft className="mr-1 h-4 w-4" />
              Back to Products
            </Link>
          </div>

          {/* Debug info - remove in production */}
          {process.env.NODE_ENV === "development" && (
            <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
              <h3 className="text-sm font-medium text-yellow-800">Debug Info:</h3>
              <p className="text-xs text-yellow-700">
                Environment: {process.env.NODE_ENV} | Mock Data: {process.env.NEXT_PUBLIC_USE_MOCK_DATA} | Product ID:{" "}
                {productId} | Farmer Rating: {product.farmer.averageRating || "None"}
              </p>
            </div>
          )}

          {/* Main Content */}
          <div className="grid gap-8 lg:grid-cols-2">
            {/* Image Gallery */}
            <div>
              <ProductImageGallery images={product.imageUrls} productName={product.name} />
            </div>

            {/* Product Details */}
            <div className="space-y-6">
              {/* Product Info */}
              <div>
                <h1 className="text-3xl font-bold text-gray-900 mb-2">{product.name}</h1>
                <div className="flex items-center space-x-4 mb-4">
                  <div className="text-3xl font-bold text-green-600">{formatPrice(product.priceCents)}</div>
                  <Badge variant="secondary" className="text-sm">
                    {product.unit}
                  </Badge>
                </div>

                {product.description && <p className="text-gray-700 leading-relaxed">{product.description}</p>}
              </div>

              <Separator />

              {/* Farmer Information */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center text-lg">
                    <User className="mr-2 h-5 w-5" />
                    Farmer Information
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="font-medium text-gray-900">{product.farmer.fullName}</span>
                    {renderStarRating(product.farmer.averageRating)}
                  </div>
                </CardContent>
              </Card>

              {/* Product Details */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center text-lg">
                    <Package className="mr-2 h-5 w-5" />
                    Product Details
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-gray-600">Harvest Date:</span>
                    <div className="flex items-center space-x-1">
                      <Calendar className="h-4 w-4 text-gray-400" />
                      <span className="font-medium">{formatDate(product.harvestDate)}</span>
                    </div>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-gray-600">Unit:</span>
                    <span className="font-medium">{product.unit}</span>
                  </div>
                </CardContent>
              </Card>

              {/* Add to Cart */}
              <Card>
                <CardContent className="pt-6">
                  <AddToCartButton
                    productId={product.id}
                    productName={product.name}
                    priceCents={product.priceCents}
                    unit={product.unit}
                    imageUrl={product.imageUrls[0]}
                  />
                </CardContent>
              </Card>

              {/* Additional Info */}
              <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                <h4 className="text-sm font-medium text-green-900 mb-2">Fresh & Local</h4>
                <p className="text-sm text-green-800">
                  This produce is sourced directly from local farmers, ensuring freshness and supporting the local
                  agricultural community.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
