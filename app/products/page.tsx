"use client"

import { useState, useEffect } from "react"
import { useSearchParams, useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Alert, AlertDescription } from "@/components/ui/alert"
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination"
import { Loader2, MapPin, Filter, ShoppingBag, User, LogIn, ShoppingCart } from "lucide-react"
import Link from "next/link"
import { PublicProductsService } from "@/lib/public-products-service"
import { getRegionOptions } from "@/lib/region-utils"
import { ProductCard } from "@/components/product-card"
import type { ProductCardResponse, CategoryResponse, PaginatedResponse, GhanaRegion } from "@/types/auth"
import { CartDrawer } from "@/components/cart-drawer"
import { useCart } from "@/contexts/cart-context"
import { Badge } from "@/components/ui/badge"

export default function ProductsPage() {
  const searchParams = useSearchParams()
  const router = useRouter()

  // State
  const [products, setProducts] = useState<PaginatedResponse<ProductCardResponse>>({
    content: [],
    currentPage: 0,
    totalPages: 0,
    totalElements: 0,
    size: 20,
  })
  const [categories, setCategories] = useState<CategoryResponse[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState("")

  // Filters
  const [selectedRegion, setSelectedRegion] = useState<GhanaRegion | "">(
    (searchParams.get("region") as GhanaRegion) || "defaultRegion",
  )
  const [selectedCategory, setSelectedCategory] = useState<string>(searchParams.get("categoryId") || "")
  const [currentPage, setCurrentPage] = useState(Number.parseInt(searchParams.get("page") || "0"))

  const regionOptions = getRegionOptions()
  const { totalItems } = useCart()

  useEffect(() => {
    loadCategories()
  }, [])

  useEffect(() => {
    if (selectedRegion) {
      loadProducts()
    }
  }, [selectedRegion, selectedCategory, currentPage])

  const loadCategories = async () => {
    try {
      const data = await PublicProductsService.getCategories()
      setCategories(data)
    } catch (err) {
      console.error("Error loading categories:", err)
      // Don't show error for categories, just continue without them
    }
  }

  const loadProducts = async () => {
    if (!selectedRegion) return

    try {
      setIsLoading(true)
      setError("")

      console.log("Loading products for region:", selectedRegion)
      const data = await PublicProductsService.getProducts({
        region: selectedRegion,
        categoryId: selectedCategory || undefined,
        page: currentPage,
        size: 20,
      })

      console.log("Products loaded:", data)
      setProducts(data)
    } catch (err) {
      console.error("Error loading products:", err)
      setError(err instanceof Error ? err.message : "Failed to load products")
      setProducts({
        content: [],
        currentPage: 0,
        totalPages: 0,
        size: 20,
      })
    } finally {
      setIsLoading(false)
    }
  }

  const handleRegionChange = (region: GhanaRegion) => {
    setSelectedRegion(region)
    setCurrentPage(0)
    updateURL({ region, categoryId: selectedCategory, page: 0 })
  }

  const handleCategoryChange = (categoryId: string) => {
    setSelectedCategory(categoryId)
    setCurrentPage(0)
    updateURL({ region: selectedRegion, categoryId, page: 0 })
  }

  const handlePageChange = (page: number) => {
    setCurrentPage(page)
    updateURL({ region: selectedRegion, categoryId: selectedCategory, page })
  }

  const updateURL = (params: { region: GhanaRegion | ""; categoryId: string; page: number }) => {
    const url = new URL(window.location.href)
    if (params.region) url.searchParams.set("region", params.region)
    else url.searchParams.delete("region")

    if (params.categoryId) url.searchParams.set("categoryId", params.categoryId)
    else url.searchParams.delete("categoryId")

    if (params.page > 0) url.searchParams.set("page", params.page.toString())
    else url.searchParams.delete("page")

    router.push(url.pathname + url.search)
  }

  const clearFilters = () => {
    setSelectedCategory("")
    setCurrentPage(0)
    updateURL({ region: selectedRegion, categoryId: "", page: 0 })
  }

  const generatePageNumbers = () => {
    const pages = []
    const maxVisiblePages = 5
    const halfVisible = Math.floor(maxVisiblePages / 2)

    let startPage = Math.max(0, currentPage - halfVisible)
    const endPage = Math.min(products.totalPages - 1, startPage + maxVisiblePages - 1)

    if (endPage - startPage < maxVisiblePages - 1) {
      startPage = Math.max(0, endPage - maxVisiblePages + 1)
    }

    for (let i = startPage; i <= endPage; i++) {
      pages.push(i)
    }

    return pages
  }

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
              <div className="hidden md:flex items-center space-x-2 text-gray-600">
                <ShoppingBag className="h-5 w-5" />
                <span>Fresh Produce Marketplace</span>
              </div>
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
              <Link href="/login">
                <Button variant="ghost" size="sm">
                  <LogIn className="mr-2 h-4 w-4" />
                  Sign In
                </Button>
              </Link>
              <Link href="/signup">
                <Button size="sm">
                  <User className="mr-2 h-4 w-4" />
                  Sign Up
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="space-y-6">
          {/* Page Header */}
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Fresh Produce Catalog</h1>
            <p className="text-gray-600 mt-2">Discover fresh, locally-grown produce from farmers in your region</p>
          </div>

          {/* Debug info - remove in production */}
          {process.env.NODE_ENV === "development" && (
            <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
              <h3 className="text-sm font-medium text-yellow-800">Debug Info:</h3>
              <p className="text-xs text-yellow-700">
                Environment: {process.env.NODE_ENV} | Mock Data: {process.env.NEXT_PUBLIC_USE_MOCK_DATA} | Region:{" "}
                {selectedRegion || "None"} | Category: {selectedCategory || "All"} | Products: {products.totalElements}
              </p>
            </div>
          )}

          {/* Filters */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Filter className="mr-2 h-5 w-5" />
                Filters
              </CardTitle>
              <CardDescription>Find produce available in your area</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid gap-4 md:grid-cols-3">
                <div className="space-y-2">
                  <label className="text-sm font-medium">Region *</label>
                  <Select value={selectedRegion} onValueChange={handleRegionChange}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select your region" />
                    </SelectTrigger>
                    <SelectContent>
                      {regionOptions.map((region) => (
                        <SelectItem key={region.value} value={region.value}>
                          <div className="flex items-center">
                            <MapPin className="mr-2 h-4 w-4" />
                            {region.label}
                          </div>
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium">Category</label>
                  <Select value={selectedCategory} onValueChange={handleCategoryChange}>
                    <SelectTrigger>
                      <SelectValue placeholder="All categories" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All categories</SelectItem>
                      {categories.map((category) => (
                        <SelectItem key={category.id} value={category.id}>
                          {category.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="flex items-end">
                  <Button variant="outline" onClick={clearFilters} disabled={!selectedCategory}>
                    Clear Filters
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Region Selection Required */}
          {!selectedRegion && (
            <Card>
              <CardContent className="text-center py-12">
                <MapPin className="mx-auto h-16 w-16 text-gray-400 mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">Select Your Region</h3>
                <p className="text-gray-500 mb-6 max-w-sm mx-auto">
                  Please select your region above to see fresh produce available in your area.
                </p>
              </CardContent>
            </Card>
          )}

          {/* Error State */}
          {error && selectedRegion && (
            <Alert variant="destructive">
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}

          {/* Loading State */}
          {isLoading && selectedRegion && (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="h-6 w-6 animate-spin mr-2" />
              <span>Loading fresh produce...</span>
            </div>
          )}

          {/* Products Grid */}
          {!isLoading && selectedRegion && products.content.length > 0 && (
            <>
              <div className="flex items-center justify-between">
                <h2 className="text-xl font-semibold text-gray-900">Available Produce ({products.totalElements})</h2>
                <div className="text-sm text-gray-500">
                  Showing {products.content.length} of {products.totalElements} products
                </div>
              </div>

              <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                {products.content.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>

              {/* Pagination */}
              {products.totalPages > 1 && (
                <div className="flex items-center justify-between">
                  <div className="text-sm text-gray-500">
                    Page {currentPage + 1} of {products.totalPages}
                  </div>
                  <Pagination>
                    <PaginationContent>
                      <PaginationItem>
                        <PaginationPrevious
                          href="#"
                          onClick={(e) => {
                            e.preventDefault()
                            if (currentPage > 0) handlePageChange(currentPage - 1)
                          }}
                          className={currentPage === 0 ? "pointer-events-none opacity-50" : "cursor-pointer"}
                        />
                      </PaginationItem>

                      {generatePageNumbers().map((pageNum) => (
                        <PaginationItem key={pageNum}>
                          <PaginationLink
                            href="#"
                            onClick={(e) => {
                              e.preventDefault()
                              handlePageChange(pageNum)
                            }}
                            isActive={pageNum === currentPage}
                            className="cursor-pointer"
                          >
                            {pageNum + 1}
                          </PaginationLink>
                        </PaginationItem>
                      ))}

                      <PaginationItem>
                        <PaginationNext
                          href="#"
                          onClick={(e) => {
                            e.preventDefault()
                            if (currentPage < products.totalPages - 1) handlePageChange(currentPage + 1)
                          }}
                          className={
                            currentPage >= products.totalPages - 1 ? "pointer-events-none opacity-50" : "cursor-pointer"
                          }
                        />
                      </PaginationItem>
                    </PaginationContent>
                  </Pagination>
                </div>
              )}
            </>
          )}

          {/* Empty State */}
          {!isLoading && selectedRegion && products.content.length === 0 && !error && (
            <Card>
              <CardContent className="text-center py-12">
                <ShoppingBag className="mx-auto h-16 w-16 text-gray-400 mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">No products found</h3>
                <p className="text-gray-500 mb-6 max-w-sm mx-auto">
                  {selectedCategory
                    ? "No products found in this category for your region. Try selecting a different category."
                    : "No products are currently available in your region. Check back later for fresh produce!"}
                </p>
                {selectedCategory && (
                  <Button variant="outline" onClick={clearFilters}>
                    View All Categories
                  </Button>
                )}
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  )
}
